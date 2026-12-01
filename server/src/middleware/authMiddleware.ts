import type { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { getUserFromSessionToken } from '../authentication/auth.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: string;
  preferredLanguage: string;
  preferredTheme: string;
  marketingOptIn: boolean;
  orderUpdatesOptIn: boolean;
  deletionRequestedAt: Date | null;
}

declare module 'express-serve-static-core' {
  interface Request {
    currentUser?: AuthenticatedUser | null;
    sessionToken?: string;
  }
}

export function extractTokenFromRequest(req: Request): string {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    for (const part of cookieHeader.split(';')) {
      const [k, ...rest] = part.trim().split('=');
      if (k === 'vitafit_session') {
        return decodeURIComponent(rest.join('='));
      }
    }
  }
  return '';
}

export async function attachUser(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = extractTokenFromRequest(req);
    req.sessionToken = token;
    if (!token) {
      req.currentUser = null;
      return next();
    }
    const user = await getUserFromSessionToken(token);
    if (!user) {
      req.currentUser = null;
      return next();
    }
    req.currentUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role.name,
      preferredLanguage: user.preferredLanguage,
      preferredTheme: user.preferredTheme,
      marketingOptIn: user.marketingOptIn,
      orderUpdatesOptIn: user.orderUpdatesOptIn,
      deletionRequestedAt: user.deletionRequestedAt,
    };
    next();
  } catch (err) {
    next(err);
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.currentUser) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.currentUser) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.currentUser.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden: Administrator privileges required.' });
    return;
  }
  next();
}

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please pause and try again.' },
});

export const publicSubmissionLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests submitted. Please wait before trying again.' },
});
