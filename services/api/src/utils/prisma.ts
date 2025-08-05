import { PrismaClient } from '@prisma/client';
import { logger } from './logger';

const prismaClientSingleton = () => {
  return new PrismaClient({
    log: [
      {
        emit: 'event',
        level: 'query',
      },
      {
        emit: 'event',
        level: 'error',
      },
      {
        emit: 'event',
        level: 'info',
      },
      {
        emit: 'event',
        level: 'warn',
      },
    ],
  });
};

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientSingleton | undefined;
};

export const prisma = globalForPrisma.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Log Prisma events
prisma.$on('query' as any, (e: any) => {
  logger.debug({
    query: e.query,
    params: e.params,
    duration: e.duration,
  });
});

prisma.$on('error' as any, (e: any) => {
  logger.error(e);
});

// Middleware for soft deletes
prisma.$use(async (params, next) => {
  // Soft delete handling could be implemented here
  return next(params);
});
