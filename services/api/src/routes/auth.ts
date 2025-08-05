import { FastifyPluginAsync } from 'fastify';
import bcrypt from 'bcrypt';
import { prisma } from '../utils/prisma';
import { sessions } from '../utils/redis';
import { generateToken, verifyPassword } from '../utils/auth';

interface RegisterBody {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  language?: 'DE' | 'EN' | 'RU' | 'TR';
  marketingConsent?: boolean;
}

interface LoginBody {
  email: string;
  password: string;
}

export const authRoutes: FastifyPluginAsync = async (server) => {
  // Register
  server.post('/register', {
    schema: {
      body: {
        type: 'object',
        required: ['email', 'password', 'firstName', 'lastName', 'phone'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8 },
          firstName: { type: 'string', minLength: 2 },
          lastName: { type: 'string', minLength: 2 },
          phone: { type: 'string', pattern: '^\\+49[0-9]{10,11}$' },
          language: { type: 'string', enum: ['DE', 'EN', 'RU', 'TR'], default: 'DE' },
          marketingConsent: { type: 'boolean', default: false },
        },
      },
      tags: ['auth'],
      summary: 'Register a new customer',
    },
  }, async (request, reply) => {
    const data = request.body as RegisterBody;

    // Check if user exists
    const existingUser = await prisma.customer.findFirst({
      where: {
        OR: [{ email: data.email }, { phone: data.phone }],
      },
    });

    if (existingUser) {
      return reply.status(409).send({
        error: 'User already exists',
        field: existingUser.email === data.email ? 'email' : 'phone',
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Create user
    const customer = await prisma.customer.create({
      data: {
        email: data.email,
        phone: data.phone,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        language: data.language,
        marketingConsent: data.marketingConsent,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        language: true,
        loyaltyTier: true,
        loyaltyPoints: true,
      },
    });

    // Generate token
    const token = server.jwt.sign({
      id: customer.id,
      email: customer.email,
    });

    // Create session
    await sessions.set(customer.id, {
      customerId: customer.id,
      loginAt: new Date(),
    }, 86400); // 24 hours

    return {
      token,
      customer,
    };
  });

  // Login
  server.post('/login', {
    schema: {
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      tags: ['auth'],
      summary: 'Login with email and password',
    },
  }, async (request, reply) => {
    const { email, password } = request.body as LoginBody;

    // Find user
    const customer = await prisma.customer.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        firstName: true,
        lastName: true,
        language: true,
        loyaltyTier: true,
        loyaltyPoints: true,
      },
    });

    if (!customer || !customer.passwordHash) {
      return reply.status(401).send({
        error: 'Invalid credentials',
      });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, customer.passwordHash);
    if (!validPassword) {
      return reply.status(401).send({
        error: 'Invalid credentials',
      });
    }

    // Generate token
    const token = server.jwt.sign({
      id: customer.id,
      email: customer.email,
    });

    // Create session
    await sessions.set(customer.id, {
      customerId: customer.id,
      loginAt: new Date(),
    }, 86400); // 24 hours

    // Remove password from response
    const { passwordHash, ...customerData } = customer;

    return {
      token,
      customer: customerData,
    };
  });

  // Logout
  server.post('/logout', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['auth'],
      summary: 'Logout current user',
    },
  }, async (request, reply) => {
    const { id } = request.user as any;
    await sessions.destroy(id);
    return { success: true };
  });

  // Get current user
  server.get('/me', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['auth'],
      summary: 'Get current user info',
    },
  }, async (request, reply) => {
    const { id } = request.user as any;

    const customer = await prisma.customer.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        language: true,
        loyaltyTier: true,
        loyaltyPoints: true,
        addresses: true,
        preferences: true,
      },
    });

    if (!customer) {
      return reply.status(404).send({
        error: 'User not found',
      });
    }

    return customer;
  });

  // Refresh token
  server.post('/refresh', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['auth'],
      summary: 'Refresh authentication token',
    },
  }, async (request, reply) => {
    const { id, email } = request.user as any;

    const token = server.jwt.sign({
      id,
      email,
    });

    return { token };
  });
};

// Authentication decorator
declare module 'fastify' {
  interface FastifyInstance {
    authenticate: any;
  }
}

// Add authenticate decorator
export function addAuthDecorator(server: any) {
  server.decorate('authenticate', async function (request: any, reply: any) {
    try {
      await request.jwtVerify();
      
      // Check session
      const session = await sessions.get(request.user.id);
      if (!session) {
        reply.status(401).send({ error: 'Session expired' });
      }
    } catch (err) {
      reply.status(401).send({ error: 'Unauthorized' });
    }
  });
}
