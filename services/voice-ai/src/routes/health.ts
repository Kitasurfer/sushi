import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

export async function healthRouter(fastify: FastifyInstance) {
  // Health check endpoint
  fastify.get('/health', async (request: FastifyRequest, reply: FastifyReply) => {
    return reply.send({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'voice-ai',
      version: '1.0.0',
      uptime: process.uptime()
    });
  });

  // Readiness check
  fastify.get('/ready', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // Check if all services are ready
      const servicesReady = {
        openai: !!process.env.OPENAI_API_KEY,
        redis: true, // Could add actual Redis connectivity check
      };

      const allReady = Object.values(servicesReady).every(Boolean);

      if (allReady) {
        return reply.send({
          status: 'ready',
          services: servicesReady,
          timestamp: new Date().toISOString()
        });
      } else {
        return reply.status(503).send({
          status: 'not ready',
          services: servicesReady,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      return reply.status(503).send({
        status: 'not ready',
        error: 'Service check failed',
        timestamp: new Date().toISOString()
      });
    }
  });

  // Liveness check
  fastify.get('/live', async (request: FastifyRequest, reply: FastifyReply) => {
    return reply.send({
      status: 'alive',
      timestamp: new Date().toISOString(),
      pid: process.pid,
      memory: process.memoryUsage(),
      uptime: process.uptime()
    });
  });
}
