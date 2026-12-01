import path from 'node:path';
import multer from 'multer';
import { Router } from 'express';
import { FEEDBACK_ATTACHMENTS_DIR, prisma } from '../utilities/prisma.js';
import { safeFileName, sanitizePlainText } from '../utilities/sanitize.js';
import { publicSubmissionLimiter } from '../middleware/authMiddleware.js';
import { enquirySchema, reviewFeedbackSchema, waitlistSchema } from '../validation/schemas.js';
import { createInAppNotification, getExternalMessagingStatus } from '../services/notificationService.js';

export const communityRouter = Router();

const attachmentUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, FEEDBACK_ATTACHMENTS_DIR),
    filename: (_req, file, cb) => cb(null, safeFileName(file.originalname)),
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, PNG, or WebP images up to 3 MB are allowed.'));
  },
});

communityRouter.get('/reviews', async (req, res) => {
  const productId = typeof req.query.productId === 'string' ? req.query.productId : undefined;
  const reviews = await prisma.review.findMany({
    where: {
      moderationStatus: 'approved',
      consentPublic: true,
      ...(productId ? { productId } : {}),
    },
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ reviews });
});

communityRouter.post(
  '/feedback',
  publicSubmissionLimiter,
  attachmentUpload.single('attachment'),
  async (req, res) => {
    const parsed = reviewFeedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid feedback submission.' });
      return;
    }

    if (parsed.data.honeypot) {
      res.status(400).json({ error: 'Spam validation failed.' });
      return;
    }

    const data = parsed.data;
    const displayName = data.isAnonymous
      ? 'Anonymous Visitor'
      : sanitizePlainText(data.authorName || req.currentUser?.fullName || 'Community Member');

    let isVerifiedPurchase = false;
    if (req.currentUser && data.productId) {
      const delivered = await prisma.order.findFirst({
        where: {
          userId: req.currentUser.id,
          status: 'delivered',
          items: { some: { productId: data.productId } },
        },
      });
      isVerifiedPurchase = Boolean(delivered);
    }

    const feedback = await prisma.feedback.create({
      data: {
        userId: req.currentUser?.id ?? null,
        productId: data.productId || null,
        authorName: displayName,
        email: data.email ? sanitizePlainText(data.email).toLowerCase() : req.currentUser?.email ?? null,
        rating: data.rating ?? null,
        category: sanitizePlainText(data.category),
        message: sanitizePlainText(data.message),
        isPublicConsent: data.isPublicConsent,
        isAnonymous: data.isAnonymous,
        status: 'received',
        ...(req.file
          ? {
              attachments: {
                create: {
                  fileName: req.file.originalname,
                  mimeType: req.file.mimetype,
                  sizeBytes: req.file.size,
                  storagePath: `/storage/feedback-attachments/${path.basename(req.file.path)}`,
                },
              },
            }
          : {}),
      },
      include: { attachments: true },
    });

    if (data.isPublicConsent && data.rating) {
      await prisma.review.create({
        data: {
          userId: req.currentUser?.id ?? null,
          productId: data.productId || null,
          authorName: displayName,
          rating: data.rating,
          category: sanitizePlainText(data.category),
          comment: sanitizePlainText(data.message),
          consentPublic: true,
          isVerifiedPurchase,
          moderationStatus: 'pending',
        },
      });
    }

    res.status(201).json({
      feedback,
      message: data.isPublicConsent
        ? 'Thank you! Your feedback has been saved to SQLite and queued for moderation before public display.'
        : 'Thank you! Your private feedback has been saved locally for the VitaFit team.',
    });
  }
);

communityRouter.post('/enquiries', publicSubmissionLimiter, async (req, res) => {
  const parsed = enquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid enquiry fields.' });
    return;
  }
  if (parsed.data.honeypot) {
    res.status(400).json({ error: 'Spam validation failed.' });
    return;
  }

  const d = parsed.data;
  const enquiry = await prisma.enquiry.create({
    data: {
      enquiryType: d.enquiryType,
      name: sanitizePlainText(d.name),
      email: sanitizePlainText(d.email).toLowerCase(),
      phone: d.phone ? sanitizePlainText(d.phone) : null,
      organization: d.organization ? sanitizePlainText(d.organization) : null,
      city: d.city ? sanitizePlainText(d.city) : null,
      message: sanitizePlainText(d.message),
    },
  });

  res.status(201).json({
    enquiry,
    dispatchStatus: getExternalMessagingStatus(),
  });
});

communityRouter.post('/waitlist', publicSubmissionLimiter, async (req, res) => {
  const parsed = waitlistSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email is required.' });
    return;
  }

  const email = sanitizePlainText(parsed.data.email).toLowerCase();
  const productId = parsed.data.productId || null;

  const existing = await prisma.waitlist.findFirst({
    where: { email, productId },
  });

  const entry =
    existing ??
    (await prisma.waitlist.create({
      data: {
        email,
        fullName: parsed.data.fullName ? sanitizePlainText(parsed.data.fullName) : null,
        productId,
        city: parsed.data.city ? sanitizePlainText(parsed.data.city) : null,
        interestType: sanitizePlainText(parsed.data.interestType),
      },
    }));

  if (req.currentUser) {
    await createInAppNotification({
      userId: req.currentUser.id,
      title: 'Waitlist Registration Recorded',
      body: `Registered ${email} locally for product launch updates.`,
      category: 'waitlist',
    });
  }

  res.status(201).json({
    entry,
    dispatchStatus: getExternalMessagingStatus(),
  });
});
