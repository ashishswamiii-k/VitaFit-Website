import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { FEEDBACK_ATTACHMENTS_DIR, PRODUCT_IMAGES_DIR, prisma } from './utilities/prisma.js';
import { attachUser } from './middleware/authMiddleware.js';
import { authRouter } from './routes/authRoutes.js';
import { catalogRouter } from './routes/catalogRoutes.js';
import { customerRouter } from './routes/customerRoutes.js';
import { commerceRouter } from './routes/commerceRoutes.js';
import { communityRouter } from './routes/communityRoutes.js';
import { adminRouter } from './routes/adminRoutes.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Local static storage serving for uploaded product & feedback images
  app.use('/storage/product-images', express.static(PRODUCT_IMAGES_DIR));
  app.use('/storage/feedback-attachments', express.static(FEEDBACK_ATTACHMENTS_DIR));

  app.use(attachUser);

  app.get('/api/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: 'ok', mode: 'offline-local', timestamp: new Date().toISOString() });
    } catch (err) {
      res.status(500).json({ status: 'error', error: String(err) });
    }
  });

  app.use('/api/auth', authRouter);
  app.use('/api', catalogRouter);
  app.use('/api/customer', customerRouter);
  app.use('/api', commerceRouter);
  app.use('/api', communityRouter);
  app.use('/api/admin', adminRouter);

  // Global error handler
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    void _next;
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    res.status(500).json({ error: message });
  });

  // Ensure path import kept clean if extended
  void path;

  return app;
}
