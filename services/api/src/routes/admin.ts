import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../utils/prisma';
import { cache } from '../utils/redis';
import { hasPermission, AdminRole } from '../utils/auth';
import { getDateRange } from '../utils/helpers';

export const adminRoutes: FastifyPluginAsync = async (server) => {
  // Admin authentication middleware
  server.addHook('preHandler', async (request, reply) => {
    // Simple admin check - in production use proper admin auth
    const adminToken = request.headers['x-admin-token'];
    
    if (!adminToken || adminToken !== process.env.ADMIN_TOKEN) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    // Set admin role (simplified)
    request.adminRole = AdminRole.MANAGER;
  });

  // Dashboard stats
  server.get('/dashboard', {
    schema: {
      tags: ['admin'],
      summary: 'Get dashboard statistics',
    },
  }, async (request, reply) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      todayOrders,
      todayRevenue,
      activeOrders,
      totalCustomers,
      popularItems,
    ] = await Promise.all([
      // Today's orders count
      prisma.order.count({
        where: {
          createdAt: { gte: today },
        },
      }),
      
      // Today's revenue
      prisma.order.aggregate({
        where: {
          createdAt: { gte: today },
          status: { not: 'CANCELLED' },
        },
        _sum: { total: true },
      }),
      
      // Active orders
      prisma.order.count({
        where: {
          status: {
            in: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY'],
          },
        },
      }),
      
      // Total customers
      prisma.customer.count(),
      
      // Popular items today
      prisma.orderItem.groupBy({
        by: ['menuItemId'],
        where: {
          order: {
            createdAt: { gte: today },
          },
        },
        _sum: { quantity: true },
        orderBy: {
          _sum: {
            quantity: 'desc',
          },
        },
        take: 5,
      }),
    ]);

    // Get menu item details for popular items
    const popularItemDetails = await prisma.menuItem.findMany({
      where: {
        id: { in: popularItems.map(item => item.menuItemId) },
      },
    });

    const popularItemsMap = new Map(
      popularItemDetails.map(item => [item.id, item])
    );

    return {
      overview: {
        todayOrders,
        todayRevenue: Number(todayRevenue._sum.total || 0),
        activeOrders,
        totalCustomers,
      },
      popularItems: popularItems.map(item => ({
        id: item.menuItemId,
        name: popularItemsMap.get(item.menuItemId)?.nameDE || 'Unknown',
        quantity: item._sum.quantity || 0,
      })),
      recentActivity: [], // Could add recent order activity
    };
  });

  // Get all orders (with filters)
  server.get('/orders', {
    schema: {
      tags: ['admin'],
      summary: 'Get all orders for admin',
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          date: { type: 'string' },
          limit: { type: 'number', default: 50 },
          offset: { type: 'number', default: 0 },
        },
      },
    },
  }, async (request, reply) => {
    const { status, date, limit, offset } = request.query as any;

    const where: any = {};
    
    if (status) {
      where.status = status;
    }
    
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      
      where.createdAt = {
        gte: startDate,
        lte: endDate,
      };
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: {
            select: {
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          items: {
            include: {
              menuItem: {
                select: {
                  nameDE: true,
                },
              },
            },
          },
          delivery: {
            select: {
              status: true,
              courier: {
                select: {
                  name: true,
                },
              },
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
        customer: {
          name: `${order.customer.firstName} ${order.customer.lastName}`,
          phone: order.customer.phone,
        },
        items: order.items.map(item => ({
          name: item.menuItem.nameDE,
          quantity: item.quantity,
        })),
        total: Number(order.total),
        status: order.status,
        type: order.type,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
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

  // Update order status
  server.patch('/orders/:orderId/status', {
    schema: {
      tags: ['admin'],
      summary: 'Update order status',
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
          status: { 
            type: 'string',
            enum: ['CONFIRMED', 'PREPARING', 'READY', 'CANCELLED']
          },
          note: { type: 'string' },
        },
        required: ['status'],
      },
    },
  }, async (request, reply) => {
    const { orderId } = request.params as any;
    const { status, note } = request.body as any;

    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        statusHistory: {
          create: {
            status,
            note: note || `Status updated by admin`,
          },
        },
      },
    });

    // Invalidate cache
    await cache.invalidatePattern(`order:*`);

    return {
      success: true,
      order,
    };
  });

  // Menu management
  server.get('/menu', {
    schema: {
      tags: ['admin'],
      summary: 'Get all menu items for admin',
    },
  }, async (request, reply) => {
    const items = await prisma.menuItem.findMany({
      orderBy: [
        { category: 'asc' },
        { nameDE: 'asc' },
      ],
    });

    return items;
  });

  // Update menu item availability
  server.patch('/menu/:itemId/availability', {
    schema: {
      tags: ['admin'],
      summary: 'Toggle menu item availability',
      params: {
        type: 'object',
        properties: {
          itemId: { type: 'string' },
        },
        required: ['itemId'],
      },
      body: {
        type: 'object',
        properties: {
          isAvailable: { type: 'boolean' },
        },
        required: ['isAvailable'],
      },
    },
  }, async (request, reply) => {
    const { itemId } = request.params as any;
    const { isAvailable } = request.body as any;

    const item = await prisma.menuItem.update({
      where: { id: itemId },
      data: { isAvailable },
    });

    // Invalidate menu cache
    await cache.invalidatePattern('menu:*');

    return {
      success: true,
      item,
    };
  });

  // Analytics
  server.get('/analytics/revenue', {
    schema: {
      tags: ['admin'],
      summary: 'Get revenue analytics',
      querystring: {
        type: 'object',
        properties: {
          days: { type: 'number', default: 30 },
        },
      },
    },
  }, async (request, reply) => {
    const { days } = request.query as any;
    const { start, end } = getDateRange(days);

    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: new Date(start),
          lte: new Date(end),
        },
        status: { not: 'CANCELLED' },
      },
      select: {
        total: true,
        createdAt: true,
      },
    });

    // Group by date
    const revenueByDate = orders.reduce((acc, order) => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = 0;
      }
      acc[date] += Number(order.total);
      return acc;
    }, {} as Record<string, number>);

    // Fill missing dates with 0
    const dates = [];
    const current = new Date(start);
    const endDate = new Date(end);
    
    while (current <= endDate) {
      const dateStr = current.toISOString().split('T')[0];
      dates.push({
        date: dateStr,
        revenue: revenueByDate[dateStr] || 0,
      });
      current.setDate(current.getDate() + 1);
    }

    return {
      period: { start, end },
      totalRevenue: orders.reduce((sum, order) => sum + Number(order.total), 0),
      dailyRevenue: dates,
      averageOrderValue: orders.length > 0
        ? orders.reduce((sum, order) => sum + Number(order.total), 0) / orders.length
        : 0,
    };
  });

  // Customer analytics
  server.get('/analytics/customers', {
    schema: {
      tags: ['admin'],
      summary: 'Get customer analytics',
    },
  }, async (request, reply) => {
    const [
      totalCustomers,
      newCustomersThisMonth,
      loyaltyDistribution,
      topCustomers,
    ] = await Promise.all([
      prisma.customer.count(),
      
      prisma.customer.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
      
      prisma.customer.groupBy({
        by: ['loyaltyTier'],
        _count: true,
      }),
      
      prisma.customer.findMany({
        select: {
          id: true,
          firstName: true,
          lastName: true,
          loyaltyPoints: true,
          _count: {
            select: { orders: true },
          },
        },
        orderBy: {
          orders: {
            _count: 'desc',
          },
        },
        take: 10,
      }),
    ]);

    return {
      totalCustomers,
      newCustomersThisMonth,
      loyaltyDistribution: loyaltyDistribution.map(tier => ({
        tier: tier.loyaltyTier,
        count: tier._count,
      })),
      topCustomers: topCustomers.map(customer => ({
        id: customer.id,
        name: `${customer.firstName} ${customer.lastName}`,
        loyaltyPoints: customer.loyaltyPoints,
        totalOrders: customer._count.orders,
      })),
    };
  });
};

// Add admin role to FastifyRequest
declare module 'fastify' {
  interface FastifyRequest {
    adminRole?: AdminRole;
  }
}