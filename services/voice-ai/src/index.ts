import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import { voiceRouter } from './routes/voice';
import { healthRouter } from './routes/health';
import { logger } from './utils/logger';
import { initializeServices } from './services';

const server = Fastify({
  logger: logger,
});

async function start() {
  try {
    // Register plugins
    await server.register(cors, {
      origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    });
    
    await server.register(websocket);
    
    // Initialize services
    await initializeServices();
    
    // Register routes
    await server.register(healthRouter, { prefix: '/health' });
    await server.register(voiceRouter, { prefix: '/voice' });
    
    // Start server
    const port = parseInt(process.env.PORT || '3003');
    await server.listen({ port, host: '0.0.0.0' });
    
    logger.info(`Voice AI service running on port ${port}`);
  } catch (err) {
    logger.error(err);
    process.exit(1);
  }
}

start();
