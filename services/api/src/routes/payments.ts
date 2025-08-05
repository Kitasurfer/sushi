import { FastifyPluginAsync } from 'fastify';
import Stripe from 'stripe';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { orderQueue } from '../utils/orders';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});

export const paymentRoutes: FastifyPluginAsync = async (server) => {
  // Create payment intent
  server.post('/create-intent', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['payments'],
      summary: 'Create payment intent for order',
      body: {
        type: 'object',
        properties: {
          orderId: { type: 'string' },
          paymentMethod: {
            type: 'string',
            enum: ['CARD', 'SEPA', 'PAYPAL', 'KLARNA']
          },
        },
        required: ['orderId', 'paymentMethod'],
      },
    },
  }, async (request, reply) => {
    const { id: customerId } = request.user as any;
    const { orderId, paymentMethod } = request.body as any;

    // Get order
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        customerId,
        paymentStatus: 'PENDING',
      },
      include: {
        customer: true,
      },
    });

    if (!order) {
      return reply.status(404).send({
        error: 'Order not found or already paid',
      });
    }

    try {
      let paymentIntent;
      const amount = Math.round(Number(order.total) * 100); // Convert to cents

      switch (paymentMethod) {
        case 'CARD':
          paymentIntent = await stripe.paymentIntents.create({
            amount,
            currency: 'eur',
            customer: order.customer.stripeCustomerId || undefined,
            metadata: {
              orderId: order.id,
              orderNumber: order.orderNumber,
              customerId,
            },
            automatic_payment_methods: {
              enabled: true,
            },
          });
          break;

        case 'SEPA':
          paymentIntent = await stripe.paymentIntents.create({
            amount,
            currency: 'eur',
            payment_method_types: ['sepa_debit'],
            customer: order.customer.stripeCustomerId || undefined,
            metadata: {
              orderId: order.id,
              orderNumber: order.orderNumber,
              customerId,
            },
          });
          break;

        case 'PAYPAL':
          // For PayPal, we'll create a setup for future implementation
          paymentIntent = await stripe.paymentIntents.create({
            amount,
            currency: 'eur',
            payment_method_types: ['card'], // Fallback to card for now
            customer: order.customer.stripeCustomerId || undefined,
            metadata: {
              orderId: order.id,
              orderNumber: order.orderNumber,
              customerId,
              preferredMethod: 'paypal',
            },
          });
          break;

        case 'KLARNA':
          paymentIntent = await stripe.paymentIntents.create({
            amount,
            currency: 'eur',
            payment_method_types: ['klarna'],
            customer: order.customer.stripeCustomerId || undefined,
            metadata: {
              orderId: order.id,
              orderNumber: order.orderNumber,
              customerId,
            },
          });
          break;

        default:
          return reply.status(400).send({
            error: 'Unsupported payment method',
          });
      }

      // Store payment intent in database
      await prisma.payment.create({
        data: {
          orderId: order.id,
          stripePaymentIntentId: paymentIntent.id,
          amount: Number(order.total),
          currency: 'EUR',
          method: paymentMethod,
          status: 'PENDING',
        },
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      };
    } catch (error) {
      logger.error('Payment intent creation failed:', error);
      return reply.status(500).send({
        error: 'Failed to create payment intent',
      });
    }
  });

  // Confirm payment
  server.post('/confirm', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['payments'],
      summary: 'Confirm payment completion',
      body: {
        type: 'object',
        properties: {
          paymentIntentId: { type: 'string' },
        },
        required: ['paymentIntentId'],
      },
    },
  }, async (request, reply) => {
    const { paymentIntentId } = request.body as any;
    const { id: customerId } = request.user as any;

    try {
      // Get payment intent from Stripe
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

      if (paymentIntent.metadata.customerId !== customerId) {
        return reply.status(403).send({
          error: 'Unauthorized',
        });
      }

      // Update payment and order status
      const payment = await prisma.payment.findFirst({
        where: {
          stripePaymentIntentId: paymentIntentId,
        },
        include: {
          order: true,
        },
      });

      if (!payment) {
        return reply.status(404).send({
          error: 'Payment not found',
        });
      }

      if (paymentIntent.status === 'succeeded') {
        // Update payment status
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'COMPLETED',
            stripeChargeId: paymentIntent.latest_charge as string,
            completedAt: new Date(),
          },
        });

        // Update order status
        await prisma.order.update({
          where: { id: payment.orderId },
          data: {
            paymentStatus: 'COMPLETED',
            status: 'CONFIRMED',
            statusHistory: {
              create: {
                status: 'CONFIRMED',
                note: 'Payment confirmed',
              },
            },
          },
        });

        // Add order to processing queue
        await orderQueue.add('process-order', {
          orderId: payment.orderId,
        });

        return {
          success: true,
          status: 'completed',
          orderId: payment.orderId,
        };
      } else {
        // Payment failed or requires action
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: paymentIntent.status === 'requires_action' ? 'PENDING' : 'FAILED',
          },
        });

        return {
          success: false,
          status: paymentIntent.status,
          requiresAction: paymentIntent.status === 'requires_action',
        };
      }
    } catch (error) {
      logger.error('Payment confirmation failed:', error);
      return reply.status(500).send({
        error: 'Failed to confirm payment',
      });
    }
  });

  // Get payment methods
  server.get('/methods', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['payments'],
      summary: 'Get saved payment methods',
    },
  }, async (request, reply) => {
    const { id: customerId } = request.user as any;

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      select: { stripeCustomerId: true },
    });

    if (!customer?.stripeCustomerId) {
      return { paymentMethods: [] };
    }

    try {
      const paymentMethods = await stripe.paymentMethods.list({
        customer: customer.stripeCustomerId,
        type: 'card',
      });

      return {
        paymentMethods: paymentMethods.data.map(pm => ({
          id: pm.id,
          type: pm.type,
          card: pm.card ? {
            brand: pm.card.brand,
            last4: pm.card.last4,
            expMonth: pm.card.exp_month,
            expYear: pm.card.exp_year,
          } : null,
        })),
      };
    } catch (error) {
      logger.error('Failed to fetch payment methods:', error);
      return { paymentMethods: [] };
    }
  });

  // Save payment method
  server.post('/methods', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['payments'],
      summary: 'Save payment method',
      body: {
        type: 'object',
        properties: {
          paymentMethodId: { type: 'string' },
        },
        required: ['paymentMethodId'],
      },
    },
  }, async (request, reply) => {
    const { paymentMethodId } = request.body as any;
    const { id: customerId } = request.user as any;

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      return reply.status(404).send({
        error: 'Customer not found',
      });
    }

    try {
      // Create Stripe customer if doesn't exist
      let stripeCustomerId = customer.stripeCustomerId;
      if (!stripeCustomerId) {
        const stripeCustomer = await stripe.customers.create({
          email: customer.email,
          name: `${customer.firstName} ${customer.lastName}`,
          metadata: {
            customerId: customer.id,
          },
        });
        
        stripeCustomerId = stripeCustomer.id;
        
        await prisma.customer.update({
          where: { id: customerId },
          data: { stripeCustomerId },
        });
      }

      // Attach payment method to customer
      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: stripeCustomerId,
      });

      return {
        success: true,
        message: 'Payment method saved',
      };
    } catch (error) {
      logger.error('Failed to save payment method:', error);
      return reply.status(500).send({
        error: 'Failed to save payment method',
      });
    }
  });

  // Delete payment method
  server.delete('/methods/:paymentMethodId', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['payments'],
      summary: 'Delete saved payment method',
      params: {
        type: 'object',
        properties: {
          paymentMethodId: { type: 'string' },
        },
        required: ['paymentMethodId'],
      },
    },
  }, async (request, reply) => {
    const { paymentMethodId } = request.params as any;

    try {
      await stripe.paymentMethods.detach(paymentMethodId);

      return {
        success: true,
        message: 'Payment method deleted',
      };
    } catch (error) {
      logger.error('Failed to delete payment method:', error);
      return reply.status(500).send({
        error: 'Failed to delete payment method',
      });
    }
  });

  // Webhook for Stripe events
  server.post('/webhook', {
    schema: {
      tags: ['payments'],
      summary: 'Stripe webhook handler',
    },
  }, async (request, reply) => {
    const sig = request.headers['stripe-signature'] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      return reply.status(500).send({
        error: 'Webhook secret not configured',
      });
    }

    try {
      const event = stripe.webhooks.constructEvent(
        request.body as string,
        sig,
        webhookSecret
      );

      switch (event.type) {
        case 'payment_intent.succeeded':
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          await handlePaymentSuccess(paymentIntent);
          break;

        case 'payment_intent.payment_failed':
          const failedPaymentIntent = event.data.object as Stripe.PaymentIntent;
          await handlePaymentFailure(failedPaymentIntent);
          break;

        default:
          logger.info(`Unhandled event type: ${event.type}`);
      }

      return reply.status(200).send({ received: true });
    } catch (error) {
      logger.error('Webhook error:', error);
      return reply.status(400).send({
        error: 'Webhook signature verification failed',
      });
    }
  });
};

async function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
  const orderId = paymentIntent.metadata.orderId;
  
  if (!orderId) {
    logger.error('No orderId in payment intent metadata');
    return;
  }

  try {
    // Update payment record
    await prisma.payment.updateMany({
      where: {
        stripePaymentIntentId: paymentIntent.id,
      },
      data: {
        status: 'COMPLETED',
        stripeChargeId: paymentIntent.latest_charge as string,
        completedAt: new Date(),
      },
    });

    // Update order
    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: 'COMPLETED',
        status: 'CONFIRMED',
        statusHistory: {
          create: {
            status: 'CONFIRMED',
            note: 'Payment confirmed via webhook',
          },
        },
      },
    });

    // Add to processing queue
    await orderQueue.add('process-order', { orderId });
    
    logger.info(`Payment successful for order ${orderId}`);
  } catch (error) {
    logger.error(`Failed to handle payment success for order ${orderId}:`, error);
  }
}

async function handlePaymentFailure(paymentIntent: Stripe.PaymentIntent) {
  const orderId = paymentIntent.metadata.orderId;
  
  if (!orderId) {
    logger.error('No orderId in payment intent metadata');
    return;
  }

  try {
    // Update payment record
    await prisma.payment.updateMany({
      where: {
        stripePaymentIntentId: paymentIntent.id,
      },
      data: {
        status: 'FAILED',
      },
    });

    // Update order
    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: 'FAILED',
        statusHistory: {
          create: {
            status: 'PAYMENT_FAILED',
            note: 'Payment failed',
          },
        },
      },
    });
    
    logger.info(`Payment failed for order ${orderId}`);
  } catch (error) {
    logger.error(`Failed to handle payment failure for order ${orderId}:`, error);
  }
}
