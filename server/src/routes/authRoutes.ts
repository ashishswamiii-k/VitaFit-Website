import { Router } from 'express';
import { prisma } from '../utilities/prisma.js';
import { sanitizePlainText } from '../utilities/sanitize.js';
import {
  createUserSession,
  generateRecoveryCode,
  hashPassword,
  revokeSessionToken,
  verifyPassword,
} from '../authentication/auth.js';
import { authRateLimiter, requireAuth } from '../middleware/authMiddleware.js';
import {
  changePasswordSchema,
  loginSchema,
  recoverPasswordSchema,
  registerSchema,
} from '../validation/schemas.js';
import { recordAuditLog } from '../services/auditService.js';

export const authRouter = Router();

function setSessionCookie(res: Parameters<Parameters<typeof authRouter.post>[1]>[1], rawToken: string, expiresAt: Date) {
  res.cookie('vitafit_session', rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false, // localhost HTTP
    expires: expiresAt,
    path: '/',
  });
}

authRouter.post('/register', authRateLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
    return;
  }

  const email = sanitizePlainText(parsed.data.email).toLowerCase();
  const fullName = sanitizePlainText(parsed.data.fullName);
  const phone = parsed.data.phone ? sanitizePlainText(parsed.data.phone) : null;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const customerRole = await prisma.role.upsert({
    where: { name: 'customer' },
    update: {},
    create: { name: 'customer', description: 'Standard customer role' },
  });

  const recoveryCode = generateRecoveryCode();
  const passwordHash = await hashPassword(parsed.data.password);
  const recoveryCodeHash = await hashPassword(recoveryCode);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName,
      phone,
      roleId: customerRole.id,
      recoveryCodeHash,
    },
    include: { role: true },
  });

  const { rawToken, expiresAt } = await createUserSession(user.id, req.headers['user-agent']);
  setSessionCookie(res, rawToken, expiresAt);

  await prisma.notification.create({
    data: {
      userId: user.id,
      title: 'Welcome to VitaFit 3.0 (Offline Local Account)',
      body: `Account created locally. Save your offline recovery code safely: ${recoveryCode}`,
      category: 'system',
    },
  });

  res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role.name,
      preferredLanguage: user.preferredLanguage,
      preferredTheme: user.preferredTheme,
    },
    recoveryCode,
    offlineRecoveryNotice:
      'Save this local recovery code. Because this app runs offline without external email servers, it is used for local password recovery.',
  });
});

authRouter.post('/login', authRateLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email and password are required.' });
    return;
  }

  const email = sanitizePlainText(parsed.data.email).toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });

  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const { rawToken, expiresAt } = await createUserSession(user.id, req.headers['user-agent']);
  setSessionCookie(res, rawToken, expiresAt);

  if (user.role.name === 'admin') {
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: 'ADMIN_LOGIN',
      entityType: 'session',
    });
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role.name,
      preferredLanguage: user.preferredLanguage,
      preferredTheme: user.preferredTheme,
      marketingOptIn: user.marketingOptIn,
      orderUpdatesOptIn: user.orderUpdatesOptIn,
    },
  });
});

authRouter.post('/logout', async (req, res) => {
  if (req.sessionToken) {
    await revokeSessionToken(req.sessionToken);
  }
  res.clearCookie('vitafit_session', { path: '/' });
  res.json({ ok: true });
});

authRouter.get('/me', (req, res) => {
  res.json({ user: req.currentUser ?? null });
});

authRouter.post('/recover-password', authRateLimiter, async (req, res) => {
  const parsed = recoverPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid recovery input.' });
    return;
  }

  const email = sanitizePlainText(parsed.data.email).toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.recoveryCodeHash) {
    res.status(400).json({ error: 'Account or local recovery code not found.' });
    return;
  }

  const matches = await verifyPassword(parsed.data.recoveryCode.trim(), user.recoveryCodeHash);
  if (!matches) {
    res.status(401).json({ error: 'Invalid local recovery code.' });
    return;
  }

  const nextRecoveryCode = generateRecoveryCode();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await hashPassword(parsed.data.newPassword),
      recoveryCodeHash: await hashPassword(nextRecoveryCode),
    },
  });
  await prisma.session.deleteMany({ where: { userId: user.id } });

  res.json({
    ok: true,
    nextRecoveryCode,
    message: 'Password updated locally. Save your newly rotated recovery code.',
  });
});

authRouter.post('/change-password', requireAuth, async (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid password input.' });
    return;
  }

  const user = await prisma.user.findUnique({ where: { id: req.currentUser!.id } });
  if (!user || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });

  res.json({ ok: true });
});

authRouter.patch('/profile', requireAuth, async (req, res) => {
  const fullName = typeof req.body.fullName === 'string' ? sanitizePlainText(req.body.fullName) : undefined;
  const phone = typeof req.body.phone === 'string' ? sanitizePlainText(req.body.phone) : undefined;
  const preferredLanguage = req.body.preferredLanguage === 'hi' ? 'hi' : req.body.preferredLanguage === 'en' ? 'en' : undefined;
  const preferredTheme =
    req.body.preferredTheme === 'forest-dark' ? 'forest-dark' : req.body.preferredTheme === 'botanical' ? 'botanical' : undefined;
  const marketingOptIn = typeof req.body.marketingOptIn === 'boolean' ? req.body.marketingOptIn : undefined;
  const orderUpdatesOptIn = typeof req.body.orderUpdatesOptIn === 'boolean' ? req.body.orderUpdatesOptIn : undefined;

  const updated = await prisma.user.update({
    where: { id: req.currentUser!.id },
    data: {
      ...(fullName ? { fullName } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(preferredLanguage ? { preferredLanguage } : {}),
      ...(preferredTheme ? { preferredTheme } : {}),
      ...(marketingOptIn !== undefined ? { marketingOptIn } : {}),
      ...(orderUpdatesOptIn !== undefined ? { orderUpdatesOptIn } : {}),
    },
    include: { role: true },
  });

  res.json({
    user: {
      id: updated.id,
      email: updated.email,
      fullName: updated.fullName,
      phone: updated.phone,
      role: updated.role.name,
      preferredLanguage: updated.preferredLanguage,
      preferredTheme: updated.preferredTheme,
      marketingOptIn: updated.marketingOptIn,
      orderUpdatesOptIn: updated.orderUpdatesOptIn,
      deletionRequestedAt: updated.deletionRequestedAt,
    },
  });
});

authRouter.post('/request-deletion', requireAuth, async (req, res) => {
  const updated = await prisma.user.update({
    where: { id: req.currentUser!.id },
    data: { deletionRequestedAt: new Date() },
  });
  res.json({ ok: true, deletionRequestedAt: updated.deletionRequestedAt });
});
