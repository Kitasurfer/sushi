import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../utils/prisma';
import { publishOrderEvent, calculateDeliveryFee } from '../utils/orders';
import { validateDeliveryAddress } from '../utils/delivery';
import { generateOrderNumber } from '../utils/helpers';
import { emailService } from '../services/email.service';
import { smsService } from '../services/sms.service';

export const orderRoutes: FastifyPluginAsync = async (server) => {
  // Create order
  server.post('/', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['orders'],
      summary: 'Create a new order',
      body: {
        type: 'object',
        properties: {
          items: {
            type: 'array',
            minItems: 1,
            items: {
              type: 'object',
              properties: {
                menuItemId: { type: 'string' },
                quantity: { type: 'number', minimum: 1 },
                modifications: {
                  type: 'array',
                  items: { type: 'string' }
                },
              },
              required: ['menuItemId', 'quantity'],
            },
          },
          type: {
            type: 'string',
            enum: ['DELIVERY', 'PICKUP', 'DINE_IN']
          },
          addressId: { type: 'string' },
          deliveryAddress: {
            type: 'object',
            properties: {
              street: { type: 'string' },
              houseNumber: { type: 'string' },
              postalCode: { type: 'string' },
              city: { type: 'string' },
            },
            required: ['street', 'houseNumber', 'postalCode', 'city'],
          },
          paymentMethod: {
            type: 'string',
            enum: ['CASH', 'CARD', 'PAYPAL', 'KLARNA', 'SEPA', 'CRYPTO']
          },
          notes: { type: 'string' },
          scheduledTime: { type: 'string', format: 'date-time' },
        },
        required: ['items', 'type', 'paymentMethod'],
      },
    },
  }, async (request, reply) => {
    const { id: customerId } = request.user as any;
    const data = request.body as any;

    // Validate items exist and are available
    const menuItems = await prisma.menuItem.findMany({
      where: {
        id: { in: data.items.map((item: any) => item.menuItemId) },
        isAvailable: true,
      },
    });

    if (menuItems.length !== data.items.length) {      return reply.status(400).send({
        error: 'Some items are not available or do not exist',
      });
    }

    // Validate delivery address if needed
    if (data.type === 'DELIVERY') {
      if (!data.addressId && !data.deliveryAddress) {
        return reply.status(400).send({
          error: 'Delivery address is required for delivery orders',
        });
      }

      if (data.deliveryAddress && !validateDeliveryAddress(data.deliveryAddress)) {
        return reply.status(400).send({
          error: 'Invalid delivery address',
        });
      }
    }

    // Calculate order total
    const orderItems = data.items.map((item: any) => {
      const menuItem = menuItems.find(mi => mi.id === item.menuItemId)!;
      return {
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: Number(menuItem.price),
        modifications: item.modifications || [],
      };
    });

    const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = data.type === 'DELIVERY' ? calculateDeliveryFee(data.deliveryAddress || null) : 0;
    const total = subtotal + deliveryFee;

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerId,
        type: data.type,
        status: 'PENDING',
        subtotal: subtotal,
        deliveryFee: deliveryFee,
        total: total,
        paymentMethod: data.paymentMethod,
        paymentStatus: 'PENDING',
        notes: data.notes,
        scheduledTime: data.scheduledTime ? new Date(data.scheduledTime) : null,
        items: {
          create: orderItems.map(item => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            price: item.price,
            modifications: item.modifications,
          })),
        },
        statusHistory: {
          create: {
            status: 'PENDING',
            note: 'Order created',
          },
        },
      },
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
        customer: true,
      },
    });

    // Create delivery record if needed
    if (data.type === 'DELIVERY') {
      await prisma.delivery.create({
        data: {
          orderId: order.id,
          address: data.addressId ? {
            connect: { id: data.addressId }
          } : {
            create: {
              customerId,
              ...data.deliveryAddress,
            }
          },
          status: 'PENDING',
          estimatedTime: new Date(Date.now() + 45 * 60 * 1000), // 45 minutes
        },
      });
    }

    // Send notifications
    try {
      await emailService.sendOrderConfirmation(order);
      await smsService.sendOrderConfirmation(order.customer.phone, order);
    } catch (error) {
      server.log.warn('Failed to send order notifications', error);
    }

    // Publish order event for real-time updates
    publishOrderEvent('order.created', order);

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      total: Number(order.total),
      estimatedTime: data.type === 'DELIVERY' ? 45 : data.type === 'PICKUP' ? 20 : 15,
    };
  });

  // Get customer orders
  server.get('/', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['orders'],
      summary: 'Get customer orders',
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          limit: { type: 'number', default: 20 },
          offset: { type: 'number', default: 0 },
        },
      },
    },
  }, async (request, reply) => {
    const { id: customerId } = request.user as any;
    const { status, limit, offset } = request.query as any;

    const where: any = { customerId };
    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              menuItem: {
                select: {
                  nameDE: true,
                  thumbnailImage: true,
                },
              },
            },
          },
          delivery: {
            select: {
              status: true,
              estimatedTime: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.order.count({ where }),
    ]);

    return {
      orders: orders.map(order => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        type: order.type,
        total: Number(order.total),
        createdAt: order.createdAt,
        items: order.items.map(item => ({
          name: item.menuItem.nameDE,
          quantity: item.quantity,
          image: item.menuItem.thumbnailImage,
        })),
        delivery: order.delivery,
      })),
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  });

  // Get single order
  server.get('/:orderId', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['orders'],
      summary: 'Get order details',
      params: {
        type: 'object',
        properties: {
          orderId: { type: 'string' },
        },
        required: ['orderId'],
      },
    },
  }, async (request, reply) => {
    const { orderId } = request.params as any;
    const { id: customerId } = request.user as any;

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        customerId, // Ensure customer can only see their own orders
      },
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
        delivery: {
          include: {
            address: true,
            courier: {
              select: {
                name: true,
                phone: true,
              },
            },
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!order) {
      return reply.status(404).send({
        error: 'Order not found',
      });
    }

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      type: order.type,
      subtotal: Number(order.subtotal),
      deliveryFee: Number(order.deliveryFee),
      total: Number(order.total),
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      notes: order.notes,
      scheduledTime: order.scheduledTime,
      createdAt: order.createdAt,
      items: order.items.map(item => ({
        id: item.id,
        name: item.menuItem.nameDE,
        quantity: item.quantity,
        price: Number(item.price),
        modifications: item.modifications,
        image: item.menuItem.thumbnailImage,
      })),
      delivery: order.delivery,
      statusHistory: order.statusHistory,
    };
  });

  // Cancel order
  server.patch('/:orderId/cancel', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['orders'],
      summary: 'Cancel order',
      params: {
        type: 'object',
        properties: {
          orderId: { type: 'string' },
        },
        required: ['orderId'],
      },
      body: {
        type: 'object',
        properties: {
          reason: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const { orderId } = request.params as any;
    const { id: customerId } = request.user as any;
    const { reason } = request.body as any;

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        customerId,
        status: { in: ['PENDING', 'CONFIRMED'] }, // Only allow cancellation of early-stage orders
      },
    });

    if (!order) {
      return reply.status(404).send({
        error: 'Order not found or cannot be cancelled',
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'CANCELLED',
        statusHistory: {
          create: {
            status: 'CANCELLED',
            note: reason || 'Cancelled by customer',
          },
        },
      },
    });

    // Publish order event
    publishOrderEvent('order.cancelled', updatedOrder);

    return {
      success: true,
      order: updatedOrder,
    };
  });

  // Track order
  server.get('/:orderId/track', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['orders'],
      summary: 'Track order in real-time',
      params: {
        type: 'object',
        properties: {
          orderId: { type: 'string' },
        },
        required: ['orderId'],
      },
    },
  }, async (request, reply) => {
    const { orderId } = request.params as any;
    const { id: customerId } = request.user as any;

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        customerId,
      },
      include: {
        delivery: {
          include: {
            courier: {
              select: {
                name: true,
                phone: true,
              },
            },
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!order) {
      return reply.status(404).send({
        error: 'Order not found',
      });
    }

    // Calculate estimated completion time based on status
    let estimatedTime = null;
    const now = new Date();
    
    switch (order.status) {
      case 'PENDING':
        estimatedTime = new Date(now.getTime() + 5 * 60 * 1000); // 5 minutes
        break;
      case 'CONFIRMED':
        estimatedTime = new Date(now.getTime() + 25 * 60 * 1000); // 25 minutes
        break;
      case 'PREPARING':
        estimatedTime = new Date(now.getTime() + 15 * 60 * 1000); // 15 minutes
        break;
      case 'READY':
        estimatedTime = order.type === 'DELIVERY' 
          ? new Date(now.getTime() + 20 * 60 * 1000) // 20 minutes for delivery
          : now; // Ready for pickup
        break;
      case 'OUT_FOR_DELIVERY':
        estimatedTime = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes
        break;
    }

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      type: order.type,
      estimatedTime,
      timeline: order.statusHistory.map(history => ({
        status: history.status,
        note: history.note,
        timestamp: history.createdAt,
      })),
      delivery: order.delivery ? {
        status: order.delivery.status,
        courier: order.delivery.courier,
        estimatedTime: order.delivery.estimatedTime,
      } : null,
    };
  });
};
