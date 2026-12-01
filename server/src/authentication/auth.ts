import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../utilities/prisma.js';

const SESSION_TTL_DAYS = 7;

export function hashSessionToken(rawToken: string): string {
  const secret = process.env.SESSION_SECRET || 'vitafit-local-dev-session-secret-change-me';
  return crypto.createHmac('sha256', secret).update(rawToken).digest('hex');
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateRecoveryCode(): string {
  const part1 = crypto.randomBytes(2).toString('hex').toUpperCase();
  const part2 = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `VF-${part1}-${part2}`;
}

export async function createUserSession(userId: string, userAgent?: string): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      userAgent: userAgent?.slice(0, 200),
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

export async function getUserFromSessionToken(rawToken: string) {
  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: { include: { role: true } } },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  return session.user;
}

export async function revokeSessionToken(rawToken: string): Promise<void> {
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken);
  await prisma.session.deleteMany({ where: { tokenHash } });
}
