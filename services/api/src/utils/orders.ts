import Bull from 'bull';
import { redis } from './redis';
import { prisma } from './prisma';
import { logger } from './logger';

// Order queue for processing
export const orderQueue = new Bull('order-processing', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
  },
});

// Process orders
orderQueue.process(async (job) => {
  const { orderId, action } = job.data;
  logger.info(`Processing order ${orderId} - ${action}`);

  switch (action) {
    case 'confirm':
      await confirmOrder(orderId);
      break;
    case 'prepare':
      await startPreparation(orderId);
      break;
    case 'ready':
      await markAsReady(orderId);
      break;
    case 'deliver':
      await startDelivery(orderId);
      break;
    default:
      logger.error(`Unknown action: ${action}`);
  }
});

async function confirmOrder(orderId: string) {
  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'CONFIRMED',
      statusHistory: {
        create: {
          status: 'CONFIRMED',
          note: 'Order confirmed by restaurant',
        },
      },
    },
  });

  // Send confirmation notification
  await sendOrderNotification(orderId, 'confirmed');
}

async function startPreparation(orderId: string) {
  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'PREPARING',
      statusHistory: {
        create: {
          status: 'PREPARING',
          note: 'Kitchen started preparation',
        },
      },
    },
  });
}

async function markAsReady(orderId: string) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'READY',
      statusHistory: {
        create: {
          status: 'READY',
          note: 'Order ready for pickup/delivery',
        },
      },
    },
    include: {
      delivery: true,
    },
  });

  // Assign courier if delivery
  if (order.type === 'DELIVERY' && order.delivery) {
    await assignCourier(order.delivery.id);
  }

  // Send ready notification
  await sendOrderNotification(orderId, 'ready');
}

async function startDelivery(orderId: string) {
  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'OUT_FOR_DELIVERY',
      statusHistory: {
        create: {
          status: 'OUT_FOR_DELIVERY',
          note: 'Order out for delivery',
        },
      },
    },
  });

  // Send delivery started notification
  await sendOrderNotification(orderId, 'delivering');
}

async function assignCourier(deliveryId: string) {
  // Find available courier
  const availableCourier = await prisma.courier.findFirst({
    where: { status: 'AVAILABLE' },
    orderBy: { name: 'asc' }, // Simple assignment, could be optimized
  });

  if (availableCourier) {
    await prisma.delivery.update({
      where: { id: deliveryId },
      data: {
        courierId: availableCourier.id,
        status: 'ASSIGNED',
      },
    });

    await prisma.courier.update({
      where: { id: availableCourier.id },
      data: { status: 'BUSY' },
    });
  }
}

async function sendOrderNotification(orderId: string, type: string) {
  // Implementation for sending notifications
  // Could be email, SMS, push notification, etc.
  logger.info(`Sending ${type} notification for order ${orderId}`);
}

export async function publishOrderEvent(event: string, data: any) {
  // Publish to Redis for real-time updates
  await redis.publish(`order:${event}`, JSON.stringify(data));
  
  // Log event
  logger.info(`Published event: ${event}`, data);
}

export async function calculateDeliveryFee(
  subtotal: number,
  addressId: string
): Promise<number> {
  // Free delivery for orders over 30€
  if (subtotal >= 30) return 0;

  // Get address to calculate distance
  const address = await prisma.address.findUnique({
    where: { id: addressId },
  });

  if (!address) return 2.5; // Default fee

  // Simple zone-based calculation
  // In production, use actual distance calculation
  const postalCode = parseInt(address.postalCode);
  
  // Nürtingen postal codes
  if (postalCode >= 72622 && postalCode <= 72629) {
    return 2.5; // Local delivery
  } else if (postalCode >= 72600 && postalCode <= 72699) {
    return 4.5; // Extended area
  } else {
    return 6.5; // Far delivery
  }
}

export function generateOrderNumber(): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  
  return `${year}${month}${day}-${random}`;
}
