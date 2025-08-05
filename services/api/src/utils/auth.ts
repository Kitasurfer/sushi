import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { logger } from './logger';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(payload: any): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    logger.error('Token verification failed:', error);
    throw new Error('Invalid token');
  }
}

export function generateRefreshToken(): string {
  return jwt.sign(
    { type: 'refresh', random: Math.random() },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

export function extractBearerToken(
  authHeader: string | undefined
): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

// Permission levels for admin roles
export enum AdminRole {
  SUPER_ADMIN = 'super_admin',
  MANAGER = 'manager',
  KITCHEN = 'kitchen',
  DELIVERY = 'delivery',
}

export const permissions = {
  [AdminRole.SUPER_ADMIN]: ['*'], // All permissions
  [AdminRole.MANAGER]: [
    'menu:read',
    'menu:write',
    'order:read',
    'order:write',
    'customer:read',
    'analytics:read',
  ],
  [AdminRole.KITCHEN]: [
    'order:read',
    'order:update_status',
    'menu:read',
  ],
  [AdminRole.DELIVERY]: [
    'order:read',
    'delivery:read',
    'delivery:write',
  ],
};

export function hasPermission(
  role: AdminRole,
  permission: string
): boolean {
  const rolePermissions = permissions[role] || [];
  return rolePermissions.includes('*') || rolePermissions.includes(permission);
}

// Rate limiting for auth endpoints
export const authRateLimits = {
  login: {
    max: 5,
    timeWindow: '15 minutes',
  },
  register: {
    max: 3,
    timeWindow: '1 hour',
  },
  forgotPassword: {
    max: 3,
    timeWindow: '1 hour',
  },
};
