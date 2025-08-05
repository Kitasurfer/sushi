import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { logger } from './utils/logger';
import { prisma } from './utils/prisma';
import { redis } from './utils/redis';
import { authMiddleware, adminOnlyMiddleware } from './middleware/auth';

// Import routes
import { authRoutes } from './routes/auth';
import { menuRoutes } from './routes/menu';
import { orderRoutes } from './routes/orders';
import { customerRoutes } from './routes/customers';
import { paymentRoutes } from './routes/payments';
import { deliveryRoutes } from './routes/delivery';
import { adminRoutes } from './routes/admin';

const server = Fastify({
  logger: logger,
});

async function start() {
  try {
    // Register plugins
    await server.register(cors, {
      origin: (origin, cb) => {
        const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
          'http://localhost:3000',
          'http://localhost:3001',
        ];
        if (!origin || allowedOrigins.includes(origin)) {
          cb(null, true);
        } else {
          cb(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    });

    await server.register(jwt, {
      secret: process.env.JWT_SECRET || 'supersecret',
    });

    // Register auth middleware
    server.decorate('authenticate', authMiddleware);
    server.decorate('adminOnly', adminOnlyMiddleware);

    await server.register(rateLimit, {
      max: 100,
      timeWindow: '1 minute',
    });

    // Swagger documentation
    await server.register(swagger, {
      swagger: {
        info: {
          title: 'Sushi Restaurant API',
          description: 'API for Sushi Meister Platform',
          version: '1.0.0',
        },
        externalDocs: {
          url: 'https://github.com/sushi-meister/api-docs',
          description: 'Find more info here',
        },
        schemes: ['http', 'https'],
        consumes: ['application/json'],
        produces: ['application/json'],
        tags: [
          { name: 'auth', description: 'Authentication endpoints' },
          { name: 'menu', description: 'Menu management' },
          { name: 'orders', description: 'Order processing' },
          { name: 'customers', description: 'Customer management' },
          { name: 'payments', description: 'Payment processing' },
          { name: 'delivery', description: 'Delivery tracking' },
          { name: 'admin', description: 'Admin operations' },
        ],
      },
    });

    await server.register(swaggerUi, {
      routePrefix: '/documentation',
      uiConfig: {
        docExpansion: 'list',
        deepLinking: false,
      },
    });

    // Health check
    server.get('/health', async (request, reply) => {
      const dbHealthy = await prisma.$queryRaw`SELECT 1`
        .then(() => true)
        .catch(() => false);
      
      const redisHealthy = await redis.ping()
        .then(() => true)
        .catch(() => false);

      const healthy = dbHealthy && redisHealthy;
      
      return {
        status: healthy ? 'ok' : 'error',
        timestamp: new Date().toISOString(),
        services: {
          database: dbHealthy ? 'up' : 'down',
          redis: redisHealthy ? 'up' : 'down',
        },
      };
    });

    // Register routes
    await server.register(authRoutes, { prefix: '/api/auth' });
    await server.register(menuRoutes, { prefix: '/api/menu' });
    await server.register(orderRoutes, { prefix: '/api/orders' });
    await server.register(customerRoutes, { prefix: '/api/customers' });
    await server.register(paymentRoutes, { prefix: '/api/payments' });
    await server.register(deliveryRoutes, { prefix: '/api/delivery' });
    await server.register(adminRoutes, { prefix: '/api/admin' });

    // Error handler
    server.setErrorHandler((error, request, reply) => {
      logger.error(error);
      
      if (error.validation) {
        return reply.status(400).send({
          error: 'Validation Error',
          message: error.message,
          details: error.validation,
        });
      }

      if (error.statusCode) {
        return reply.status(error.statusCode).send({
          error: error.name,
          message: error.message,
        });
      }

      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Something went wrong',
      });
    });

    // Start server
    const port = parseInt(process.env.PORT || '3000');
    const host = process.env.HOST || '0.0.0.0';
    
    await server.listen({ port, host });
    
    logger.info(`API server running on http://${host}:${port}`);
    logger.info(`Swagger documentation at http://${host}:${port}/documentation`);
  } catch (err) {
    logger.error(err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await server.close();
  await prisma.$disconnect();
  await redis.quit();
  process.exit(0);
});

start();
