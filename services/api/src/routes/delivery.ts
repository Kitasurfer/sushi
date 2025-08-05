import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../utils/prisma';
import { redis } from '../utils/redis';
import { trackDelivery, RESTAURANT_LOCATION } from '../utils/delivery';
import { logger } from '../utils/logger';

export const deliveryRoutes: FastifyPluginAsync = async (server) => {
  // Get delivery zones
  server.get('/zones', {
    schema: {
      tags: ['delivery'],
      summary: 'Get delivery zones and fees',
    },
  }, async (request, reply) => {
    return {
      zones: [
        {
          name: 'Nürtingen Zentrum',
          postalCodes: ['72622', '72629'],
          fee: 2.50,
          minOrder: 15.00,
          estimatedTime: '25-35 Min',
        },
        {
          name: 'Erweiterte Zone',
          postalCodes: [
            '72631', '72636', '72639',
            '72644', '72649', '72654',
          ],
          fee: 3.50,
          minOrder: 20.00,
          estimatedTime: '35-50 Min',
        },
        {
          name: 'Außerhalb',
          postalCodes: ['other'],
          fee: 4.95,
          minOrder: 25.00,
          estimatedTime: '45-60 Min',
          note: 'Lieferung nur bei größeren Bestellungen',
        },
      ],
      restaurant: RESTAURANT_LOCATION,
    };
  });

  // Check delivery availability
  server.post('/check', {
    schema: {
      tags: ['delivery'],
      summary: 'Check delivery availability for address',
      body: {
        type: 'object',
        properties: {
          postalCode: { type: 'string', pattern: '^[0-9]{5}$' },
          street: { type: 'string' },
          houseNumber: { type: 'string' },
          city: { type: 'string' },
        },
        required: ['postalCode', 'street', 'houseNumber', 'city'],
      },
    },
  }, async (request, reply) => {
    const { postalCode, street, houseNumber, city } = request.body as any;

    // Simple zone check based on postal code
    const zones = [
      {
        name: 'Nürtingen Zentrum',
        postalCodes: ['72622', '72629'],
        fee: 2.50,
        minOrder: 15.00,
        estimatedTime: 25,
        available: true,
      },
      {
        name: 'Erweiterte Zone',
        postalCodes: ['72631', '72636', '72639', '72644', '72649', '72654'],
        fee: 3.50,
        minOrder: 20.00,
        estimatedTime: 40,
        available: true,
      },
    ];

    const zone = zones.find(z => z.postalCodes.includes(postalCode));

    if (!zone) {
      return {
        available: false,
        reason: 'Außerhalb des Liefergebiets',
        suggestion: 'Abholung möglich',
      };
    }

    // Check if delivery is currently active (simplified)
    const now = new Date();
    const hour = now.getHours();
    const isDeliveryTime = hour >= 11 && hour <= 22; // 11:00 - 22:00

    if (!isDeliveryTime) {
      return {
        available: false,
        reason: 'Lieferung außerhalb der Öffnungszeiten',
        nextAvailable: '11:00',
      };
    }

    return {
      available: true,
      zone: zone.name,
      fee: zone.fee,
      minOrder: zone.minOrder,
      estimatedTime: zone.estimatedTime,
    };
  });

  // Get delivery details
  server.get('/:deliveryId', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['delivery'],
      summary: 'Get delivery details',
      params: {
        type: 'object',
        properties: {
          deliveryId: { type: 'string' },
        },
        required: ['deliveryId'],
      },
    },
  }, async (request, reply) => {
    const { deliveryId } = request.params as any;
    const { id: customerId } = request.user as any;

    const delivery = await prisma.delivery.findFirst({
      where: {
        id: deliveryId,
        order: {
          customerId, // Ensure customer can only see their own deliveries
        },
      },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            total: true,
          },
        },
        address: true,
        courier: {
          select: {
            name: true,
            phone: true,
            vehicle: true,
            currentLocation: true,
          },
        },
      },
    });

    if (!delivery) {
      return reply.status(404).send({
        error: 'Delivery not found',
      });
    }

    // Get real-time tracking data if available
    let trackingData = null;
    if (delivery.courier && delivery.status === 'IN_PROGRESS') {
      trackingData = await trackDelivery(delivery.id);
    }

    return {
      id: delivery.id,
      status: delivery.status,
      estimatedTime: delivery.estimatedTime,
      assignedAt: delivery.assignedAt,
      pickedUpAt: delivery.pickedUpAt,
      deliveredAt: delivery.deliveredAt,
      order: delivery.order,
      address: delivery.address,
      courier: delivery.courier,
      tracking: trackingData,
    };
  });

  // Real-time tracking endpoint
  server.get('/:deliveryId/track', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['delivery'],
      summary: 'Get real-time delivery tracking',
      params: {
        type: 'object',
        properties: {
          deliveryId: { type: 'string' },
        },
        required: ['deliveryId'],
      },
    },
  }, async (request, reply) => {
    const { deliveryId } = request.params as any;
    const { id: customerId } = request.user as any;

    const delivery = await prisma.delivery.findFirst({
      where: {
        id: deliveryId,
        order: {
          customerId,
        },
      },
      include: {
        courier: {
          select: {
            id: true,
            name: true,
            vehicle: true,
          },
        },
      },
    });

    if (!delivery) {
      return reply.status(404).send({
        error: 'Delivery not found',
      });
    }

    // Get courier location from Redis
    let courierLocation = null;
    if (delivery.courierId && delivery.status === 'IN_PROGRESS') {
      const locationData = await redis.get(`courier:${delivery.courierId}:location`);
      if (locationData) {
        courierLocation = JSON.parse(locationData);
      }
    }

    return {
      deliveryId: delivery.id,
      status: delivery.status,
      estimatedTime: delivery.estimatedTime,
      courier: delivery.courier,
      location: courierLocation,
      restaurant: RESTAURANT_LOCATION,
    };
  });
};
