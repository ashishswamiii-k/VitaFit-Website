import path from 'node:path';
import multer from 'multer';
import { Router } from 'express';
import { prisma, PRODUCT_IMAGES_DIR } from '../utilities/prisma.js';
import { safeFileName, sanitizePlainText } from '../utilities/sanitize.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { recordAuditLog } from '../services/auditService.js';
import { createInAppNotification } from '../services/notificationService.js';
import { createDatabaseBackup, listDatabaseBackups, restoreDatabaseBackup } from '../services/backupService.js';
import { generateRecoveryCode, hashPassword } from '../authentication/auth.js';

export const adminRouter = Router();
adminRouter.use(requireAdmin);

const productImageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, PRODUCT_IMAGES_DIR),
    filename: (_req, file, cb) => cb(null, safeFileName(file.originalname)),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, PNG, or WebP images up to 5 MB are allowed.'));
  },
});

adminRouter.get('/overview', async (_req, res) => {
  const [
    totalProducts,
    orders,
    customersCount,
    inventories,
    waitlistCount,
    feedbackCount,
    approvedReviews,
    enquiriesCount,
    auditLogs,
  ] = await Promise.all([
    prisma.product.count({ where: { status: { not: 'archived' } } }),
    prisma.order.findMany({ include: { payments: true } }),
    prisma.user.count({ where: { role: { name: 'customer' } } }),
    prisma.inventory.findMany(),
    prisma.waitlist.count(),
    prisma.feedback.count(),
    prisma.review.findMany({ where: { moderationStatus: 'approved' } }),
    prisma.enquiry.count(),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 25 }),
  ]);

  const demoRevenuePaise = orders
    .filter((o) => o.isDemoOrder && o.payments.some((p) => p.status === 'captured'))
    .reduce((sum, o) => sum + o.totalPaise, 0);

  const pendingOrders = orders.filter((o) =>
    ['pending_payment', 'payment_confirmed', 'processing', 'packed'].includes(o.status)
  ).length;

  const totalInventoryUnits = inventories.reduce((sum, i) => sum + i.stockQuantity, 0);
  const averageApprovedRating =
    approvedReviews.length > 0
      ? Number((approvedReviews.reduce((s, r) => s + r.rating, 0) / approvedReviews.length).toFixed(2))
      : 0;

  res.json({
    metrics: {
      totalProducts,
      totalOrders: orders.length,
      demoRevenuePaise,
      pendingOrders,
      customersCount,
      totalInventoryUnits,
      waitlistCount,
      feedbackCount,
      approvedReviewsCount: approvedReviews.length,
      averageApprovedRating,
      enquiriesCount,
    },
    recentAuditLogs: auditLogs,
  });
});

// ---------------- PRODUCTS, VARIANTS, IMAGES & INVENTORY ----------------
adminRouter.post('/products', async (req, res) => {
  const b = req.body;
  const slug = sanitizePlainText(String(b.slug || '')).toLowerCase().replace(/[^a-z0-9-]/g, '-');
  if (!slug || !b.name) {
    res.status(400).json({ error: 'Product name and slug are required.' });
    return;
  }

  const product = await prisma.product.create({
    data: {
      slug,
      name: sanitizePlainText(String(b.name)),
      formulaCode: sanitizePlainText(String(b.formulaCode || 'Custom Formula')),
      subtitle: sanitizePlainText(String(b.subtitle || '')),
      positioning: sanitizePlainText(String(b.positioning || '')),
      traditionalReference: b.traditionalReference ? sanitizePlainText(String(b.traditionalReference)) : null,
      shortDescription: sanitizePlainText(String(b.shortDescription || '')),
      longDescription: sanitizePlainText(String(b.longDescription || '')),
      pouchWeightGrams: Number(b.pouchWeightGrams || 5),
      themeAccent: b.themeAccent === 'ivory' ? 'ivory' : 'forest',
      status: String(b.status || 'development_stage'),
      isDemoRecord: Boolean(b.isDemoRecord),
      safetyNotes: sanitizePlainText(String(b.safetyNotes || 'Safety evaluation pending.')),
      storageNotes: sanitizePlainText(String(b.storageNotes || 'Storage validation pending.')),
    },
  });

  await recordAuditLog({
    actorId: req.currentUser!.id,
    actorEmail: req.currentUser!.email,
    action: 'CREATE_PRODUCT',
    entityType: 'product',
    entityId: product.id,
  });

  res.status(201).json({ product });
});

adminRouter.patch('/products/:id', async (req, res) => {
  const b = req.body;
  const parsedLaunchDate =
    b.launchDate === null || b.launchDate === ''
      ? null
      : b.launchDate !== undefined
        ? new Date(String(b.launchDate))
        : undefined;

  const product = await prisma.product.update({
    where: { id: req.params.id },
    data: {
      ...(b.name !== undefined ? { name: sanitizePlainText(String(b.name)) } : {}),
      ...(b.subtitle !== undefined ? { subtitle: sanitizePlainText(String(b.subtitle)) } : {}),
      ...(b.positioning !== undefined ? { positioning: sanitizePlainText(String(b.positioning)) } : {}),
      ...(b.shortDescription !== undefined ? { shortDescription: sanitizePlainText(String(b.shortDescription)) } : {}),
      ...(b.longDescription !== undefined ? { longDescription: sanitizePlainText(String(b.longDescription)) } : {}),
      ...(b.status !== undefined ? { status: String(b.status) } : {}),
      ...(parsedLaunchDate !== undefined ? { launchDate: parsedLaunchDate } : {}),
      ...(b.safetyNotes !== undefined ? { safetyNotes: sanitizePlainText(String(b.safetyNotes)) } : {}),
      ...(b.storageNotes !== undefined ? { storageNotes: sanitizePlainText(String(b.storageNotes)) } : {}),
    },
  });

  await recordAuditLog({
    actorId: req.currentUser!.id,
    actorEmail: req.currentUser!.email,
    action: 'UPDATE_PRODUCT',
    entityType: 'product',
    entityId: product.id,
    metadata: { status: product.status },
  });

  res.json({ product });
});

adminRouter.post('/products/:id/images', productImageUpload.single('image'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Image file is required.' });
    return;
  }
  const url = `/storage/product-images/${path.basename(req.file.path)}`;
  const image = await prisma.productImage.create({
    data: {
      productId: String(req.params.id),
      url,
      altText: sanitizePlainText(String(req.body.altText || 'Original VitaFit product photograph')),
      caption: req.body.caption ? sanitizePlainText(String(req.body.caption)) : null,
      isOriginalPhoto: req.body.isOriginalPhoto !== 'false',
      isPrimary: req.body.isPrimary === 'true',
    },
  });
  await recordAuditLog({
    actorId: req.currentUser!.id,
    actorEmail: req.currentUser!.email,
    action: 'UPLOAD_PRODUCT_IMAGE',
    entityType: 'product_image',
    entityId: image.id,
  });
  res.status(201).json({ image });
});

adminRouter.delete('/images/:imageId', async (req, res) => {
  await prisma.productImage.delete({ where: { id: req.params.imageId } });
  res.json({ ok: true });
});

adminRouter.post('/products/:id/variants', async (req, res) => {
  const b = req.body;
  const sku = sanitizePlainText(String(b.sku || `VF-${Date.now()}`)).toUpperCase();
  const variant = await prisma.productVariant.create({
    data: {
      productId: String(req.params.id),
      sku,
      label: sanitizePlainText(String(b.label || `${b.pouchCount} Pouches`)),
      pouchCount: Number(b.pouchCount || 10),
      pricePaise: Math.max(0, Math.round(Number(b.pricePaise || 0))),
      isFounderApproved: Boolean(b.isFounderApproved),
      isActive: true,
      inventory: {
        create: {
          stockQuantity: Math.max(0, Math.round(Number(b.stockQuantity || 0))),
          reservedQuantity: 0,
        },
      },
    },
    include: { inventory: true },
  });
  res.status(201).json({ variant });
});

adminRouter.patch('/variants/:variantId', async (req, res) => {
  const b = req.body;
  const variant = await prisma.productVariant.update({
    where: { id: req.params.variantId },
    data: {
      ...(b.label !== undefined ? { label: sanitizePlainText(String(b.label)) } : {}),
      ...(b.pricePaise !== undefined ? { pricePaise: Math.max(0, Math.round(Number(b.pricePaise))) } : {}),
      ...(b.isFounderApproved !== undefined ? { isFounderApproved: Boolean(b.isFounderApproved) } : {}),
      ...(b.isActive !== undefined ? { isActive: Boolean(b.isActive) } : {}),
    },
  });

  if (b.stockQuantity !== undefined) {
    const newStock = Math.max(0, Math.round(Number(b.stockQuantity)));
    const inv = await prisma.inventory.upsert({
      where: { variantId: variant.id },
      update: { stockQuantity: newStock },
      create: { variantId: variant.id, stockQuantity: newStock },
    });
    await prisma.inventoryTransaction.create({
      data: { inventoryId: inv.id, delta: newStock, reason: 'admin_stock_set' },
    });
  }

  await recordAuditLog({
    actorId: req.currentUser!.id,
    actorEmail: req.currentUser!.email,
    action: 'UPDATE_VARIANT',
    entityType: 'product_variant',
    entityId: variant.id,
  });

  const updated = await prisma.productVariant.findUnique({
    where: { id: variant.id },
    include: { inventory: true },
  });
  res.json({ variant: updated });
});

adminRouter.delete('/variants/:variantId', async (req, res) => {
  await prisma.productVariant.update({
    where: { id: req.params.variantId },
    data: { isActive: false },
  });
  res.json({ ok: true });
});

// ---------------- INGREDIENTS ----------------
adminRouter.post('/ingredients', async (req, res) => {
  const b = req.body;
  const slug = sanitizePlainText(String(b.slug || b.traditionalName || ''))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const ingredient = await prisma.ingredient.create({
    data: {
      slug,
      traditionalName: sanitizePlainText(String(b.traditionalName)),
      hindiName: b.hindiName ? sanitizePlainText(String(b.hindiName)) : null,
      commonName: sanitizePlainText(String(b.commonName)),
      botanicalName: b.botanicalName ? sanitizePlainText(String(b.botanicalName)) : null,
      botanicalVerified: Boolean(b.botanicalVerified ?? true),
      category: sanitizePlainText(String(b.category || 'Classical Herb')),
      traditionalApplications: sanitizePlainText(String(b.traditionalApplications || '')),
      preparationNotes: sanitizePlainText(String(b.preparationNotes || '')),
      safetyConsiderations: sanitizePlainText(String(b.safetyConsiderations || '')),
      referenceSources: sanitizePlainText(String(b.referenceSources || '')),
    },
  });
  res.status(201).json({ ingredient });
});

adminRouter.patch('/ingredients/:id', async (req, res) => {
  const b = req.body;
  const ingredient = await prisma.ingredient.update({
    where: { id: req.params.id },
    data: {
      ...(b.traditionalName !== undefined ? { traditionalName: sanitizePlainText(String(b.traditionalName)) } : {}),
      ...(b.commonName !== undefined ? { commonName: sanitizePlainText(String(b.commonName)) } : {}),
      ...(b.botanicalName !== undefined ? { botanicalName: b.botanicalName ? sanitizePlainText(String(b.botanicalName)) : null } : {}),
      ...(b.traditionalApplications !== undefined ? { traditionalApplications: sanitizePlainText(String(b.traditionalApplications)) } : {}),
      ...(b.safetyConsiderations !== undefined ? { safetyConsiderations: sanitizePlainText(String(b.safetyConsiderations)) } : {}),
    },
  });
  res.json({ ingredient });
});

// ---------------- ORDERS & SIMULATED REFUNDS ----------------
adminRouter.get('/orders', async (_req, res) => {
  const orders = await prisma.order.findMany({
    include: { items: true, payments: true, shipment: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ orders });
});

adminRouter.patch('/orders/:id/status', async (req, res) => {
  const status = sanitizePlainText(String(req.body.status || 'processing'));
  const note = sanitizePlainText(String(req.body.note || `Simulated status updated to ${status}`));
  const carrier = req.body.carrier !== undefined ? sanitizePlainText(String(req.body.carrier)) : undefined;
  const trackingNumber =
    req.body.trackingNumber !== undefined ? sanitizePlainText(String(req.body.trackingNumber)) : undefined;

  const order = await prisma.order.findUnique({
    where: { id: req.params.id },
    include: { shipment: true, payments: true, items: true },
  });
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const timeline = order.shipment ? JSON.parse(order.shipment.timelineJson) : [];
  timeline.push({
    status,
    note: `${note} (Simulated local shipment update — no real courier integration)`,
    timestamp: new Date().toISOString(),
    isSimulated: true,
  });

  if (status === 'refunded') {
    for (const p of order.payments) {
      await prisma.payment.update({ where: { id: p.id }, data: { status: 'refunded' } });
    }
    for (const item of order.items) {
      const inv = await prisma.inventory.findUnique({ where: { variantId: item.variantId } });
      if (inv) {
        await prisma.inventory.update({ where: { id: inv.id }, data: { stockQuantity: { increment: item.quantity } } });
      }
    }
  }

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status,
      shipment: {
        update: {
          status,
          ...(carrier !== undefined ? { carrier } : {}),
          ...(trackingNumber !== undefined ? { trackingNumber } : {}),
          ...(status === 'shipped' ? { shippedAt: new Date() } : {}),
          ...(status === 'delivered' ? { deliveredAt: new Date() } : {}),
          timelineJson: JSON.stringify(timeline),
        },
      },
    },
    include: { items: true, payments: true, shipment: true },
  });

  if (order.userId) {
    await createInAppNotification({
      userId: order.userId,
      title: `Order ${order.orderNumber} updated`,
      body: `Status: ${status.replace(/_/g, ' ')} — ${note}`,
      category: 'order',
    });
  }

  await recordAuditLog({
    actorId: req.currentUser!.id,
    actorEmail: req.currentUser!.email,
    action: 'UPDATE_ORDER_STATUS',
    entityType: 'order',
    entityId: order.orderNumber,
    metadata: { status },
  });

  res.json({ order: updated });
});

// ---------------- CUSTOMERS ----------------
adminRouter.get('/customers', async (_req, res) => {
  const users = await prisma.user.findMany({
    include: { role: true, _count: { select: { orders: true, feedbacks: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({
    customers: users.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      phone: u.phone,
      role: u.role.name,
      deletionRequestedAt: u.deletionRequestedAt,
      ordersCount: u._count.orders,
      feedbackCount: u._count.feedbacks,
      createdAt: u.createdAt,
    })),
  });
});

adminRouter.post('/customers/:id/reset-recovery', async (req, res) => {
  const code = generateRecoveryCode();
  await prisma.user.update({
    where: { id: req.params.id },
    data: { recoveryCodeHash: await hashPassword(code) },
  });
  await recordAuditLog({
    actorId: req.currentUser!.id,
    actorEmail: req.currentUser!.email,
    action: 'ADMIN_GENERATE_RECOVERY_CODE',
    entityType: 'user',
    entityId: String(req.params.id),
  });
  res.json({ recoveryCode: code });
});

// ---------------- REVIEWS & FEEDBACK MODERATION ----------------
adminRouter.get('/reviews', async (_req, res) => {
  const reviews = await prisma.review.findMany({
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ reviews });
});

adminRouter.patch('/reviews/:id', async (req, res) => {
  const moderationStatus = req.body.moderationStatus === 'approved' ? 'approved' : 'rejected';
  const adminResponse = req.body.adminResponse !== undefined ? sanitizePlainText(String(req.body.adminResponse)) : undefined;

  const review = await prisma.review.update({
    where: { id: req.params.id },
    data: {
      moderationStatus,
      ...(adminResponse !== undefined ? { adminResponse, respondedAt: new Date() } : {}),
    },
  });

  await recordAuditLog({
    actorId: req.currentUser!.id,
    actorEmail: req.currentUser!.email,
    action: 'MODERATE_REVIEW',
    entityType: 'review',
    entityId: review.id,
    metadata: { moderationStatus },
  });

  res.json({ review });
});

adminRouter.get('/feedback', async (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : '';
  const q = typeof req.query.q === 'string' ? req.query.q.toLowerCase() : '';
  const list = await prisma.feedback.findMany({
    where: category && category !== 'all' ? { category } : undefined,
    include: { product: { select: { name: true } }, attachments: true },
    orderBy: { createdAt: 'desc' },
  });
  const filtered = q
    ? list.filter((f) => f.message.toLowerCase().includes(q) || f.authorName.toLowerCase().includes(q))
    : list;
  res.json({ feedback: filtered });
});

adminRouter.patch('/feedback/:id', async (req, res) => {
  const status = sanitizePlainText(String(req.body.status || 'under_review'));
  const adminReply = req.body.adminReply !== undefined ? sanitizePlainText(String(req.body.adminReply)) : undefined;

  const item = await prisma.feedback.update({
    where: { id: req.params.id },
    data: {
      status,
      ...(adminReply !== undefined ? { adminReply, repliedAt: new Date() } : {}),
    },
  });

  if (item.userId && adminReply) {
    await createInAppNotification({
      userId: item.userId,
      title: 'VitaFit Team Replied to Your Feedback',
      body: adminReply,
      category: 'feedback',
    });
  }

  res.json({ feedback: item });
});

// ---------------- ENQUIRIES & WAITLIST ----------------
adminRouter.get('/enquiries', async (_req, res) => {
  const enquiries = await prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ enquiries });
});

adminRouter.patch('/enquiries/:id', async (req, res) => {
  const enquiry = await prisma.enquiry.update({
    where: { id: req.params.id },
    data: {
      ...(req.body.status ? { status: sanitizePlainText(String(req.body.status)) } : {}),
      ...(req.body.adminNotes !== undefined ? { adminNotes: sanitizePlainText(String(req.body.adminNotes)) } : {}),
    },
  });
  res.json({ enquiry });
});

adminRouter.get('/waitlist', async (_req, res) => {
  const waitlist = await prisma.waitlist.findMany({
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ waitlist });
});

// ---------------- COUPONS ----------------
adminRouter.get('/coupons', async (_req, res) => {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ coupons });
});

adminRouter.post('/coupons', async (req, res) => {
  const b = req.body;
  const code = sanitizePlainText(String(b.code || '')).toUpperCase();
  if (!code) {
    res.status(400).json({ error: 'Coupon code is required.' });
    return;
  }
  const coupon = await prisma.coupon.upsert({
    where: { code },
    update: {
      description: sanitizePlainText(String(b.description || '')),
      discountType: b.discountType === 'fixed_paise' ? 'fixed_paise' : 'percentage',
      discountValue: Math.max(1, Math.round(Number(b.discountValue || 10))),
      minOrderPaise: Math.max(0, Math.round(Number(b.minOrderPaise || 0))),
      maxDiscountPaise: b.maxDiscountPaise ? Math.round(Number(b.maxDiscountPaise)) : null,
      isActive: Boolean(b.isActive ?? true),
    },
    create: {
      code,
      description: sanitizePlainText(String(b.description || '')),
      discountType: b.discountType === 'fixed_paise' ? 'fixed_paise' : 'percentage',
      discountValue: Math.max(1, Math.round(Number(b.discountValue || 10))),
      minOrderPaise: Math.max(0, Math.round(Number(b.minOrderPaise || 0))),
      maxDiscountPaise: b.maxDiscountPaise ? Math.round(Number(b.maxDiscountPaise)) : null,
      isActive: Boolean(b.isActive ?? true),
    },
  });
  res.json({ coupon });
});

adminRouter.delete('/coupons/:id', async (req, res) => {
  await prisma.coupon.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

// ---------------- JOURNAL / BLOG CMS ----------------
adminRouter.get('/journal', async (_req, res) => {
  const posts = await prisma.journalPost.findMany({ orderBy: { updatedAt: 'desc' } });
  res.json({ posts });
});

adminRouter.post('/journal', async (req, res) => {
  const b = req.body;
  const slug = sanitizePlainText(String(b.slug || b.title || ''))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const status = b.status === 'published' ? 'published' : 'draft';
  const post = await prisma.journalPost.upsert({
    where: { slug },
    update: {
      title: sanitizePlainText(String(b.title)),
      excerpt: sanitizePlainText(String(b.excerpt || '')),
      contentMarkdown: String(b.contentMarkdown || ''),
      category: sanitizePlainText(String(b.category || 'Traditional Kadha Culture')),
      isFeatured: Boolean(b.isFeatured),
      status,
      publishedAt: status === 'published' ? new Date() : null,
    },
    create: {
      slug,
      title: sanitizePlainText(String(b.title)),
      excerpt: sanitizePlainText(String(b.excerpt || '')),
      contentMarkdown: String(b.contentMarkdown || ''),
      category: sanitizePlainText(String(b.category || 'Traditional Kadha Culture')),
      isFeatured: Boolean(b.isFeatured),
      status,
      authorId: req.currentUser!.id,
      publishedAt: status === 'published' ? new Date() : null,
    },
  });
  res.json({ post });
});

adminRouter.delete('/journal/:id', async (req, res) => {
  await prisma.journalPost.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

// ---------------- WEBSITE SETTINGS & LAUNCH MODE ----------------
adminRouter.patch('/settings', async (req, res) => {
  const b = req.body;
  const updated = await prisma.websiteSetting.update({
    where: { id: 1 },
    data: {
      ...(b.appMode ? { appMode: String(b.appMode) } : {}),
      ...(b.announcementText !== undefined ? { announcementText: sanitizePlainText(String(b.announcementText)) } : {}),
      ...(b.announcementEnabled !== undefined ? { announcementEnabled: Boolean(b.announcementEnabled) } : {}),
      ...(b.checkoutEnabled !== undefined ? { checkoutEnabled: Boolean(b.checkoutEnabled) } : {}),
      ...(b.taxRateBps !== undefined ? { taxRateBps: Math.max(0, Math.round(Number(b.taxRateBps))) } : {}),
      ...(b.freeShippingPaise !== undefined ? { freeShippingPaise: Math.max(0, Math.round(Number(b.freeShippingPaise))) } : {}),
      ...(b.shippingFeePaise !== undefined ? { shippingFeePaise: Math.max(0, Math.round(Number(b.shippingFeePaise))) } : {}),
      ...(b.brandEmail !== undefined ? { brandEmail: sanitizePlainText(String(b.brandEmail)) } : {}),
      ...(b.brandWhatsapp !== undefined ? { brandWhatsapp: sanitizePlainText(String(b.brandWhatsapp)) } : {}),
      ...(b.heroHeadline !== undefined ? { heroHeadline: sanitizePlainText(String(b.heroHeadline)) } : {}),
      ...(b.heroSubheadline !== undefined ? { heroSubheadline: sanitizePlainText(String(b.heroSubheadline)) } : {}),
      ...(b.faqJson !== undefined ? { faqJson: String(b.faqJson) } : {}),
    },
  });

  await recordAuditLog({
    actorId: req.currentUser!.id,
    actorEmail: req.currentUser!.email,
    action: 'UPDATE_WEBSITE_SETTINGS',
    entityType: 'website_settings',
    entityId: '1',
    metadata: { appMode: updated.appMode, checkoutEnabled: updated.checkoutEnabled },
  });

  res.json({ settings: updated });
});

// ---------------- DATA EXPORTS, IMPORTS & SQLITE BACKUP/RESTORE ----------------
adminRouter.get('/export/:dataset', async (req, res) => {
  const ds = req.params.dataset;
  if (ds === 'products') {
    const data = await prisma.product.findMany({ include: { variants: { include: { inventory: true } } } });
    res.json({ dataset: ds, rows: data });
    return;
  }
  if (ds === 'orders') {
    const data = await prisma.order.findMany({ include: { items: true, payments: true } });
    res.json({ dataset: ds, rows: data });
    return;
  }
  if (ds === 'customers') {
    const data = await prisma.user.findMany({
      select: { id: true, email: true, fullName: true, phone: true, createdAt: true },
    });
    res.json({ dataset: ds, rows: data });
    return;
  }
  if (ds === 'feedback') {
    const data = await prisma.feedback.findMany();
    res.json({ dataset: ds, rows: data });
    return;
  }
  if (ds === 'enquiries') {
    const data = await prisma.enquiry.findMany();
    res.json({ dataset: ds, rows: data });
    return;
  }
  res.status(404).json({ error: 'Unknown export dataset.' });
});

adminRouter.post('/import/products', async (req, res) => {
  const items = Array.isArray(req.body.products) ? req.body.products : [];
  let importedCount = 0;
  for (const item of items) {
    if (!item.slug || !item.name) continue;
    await prisma.product.upsert({
      where: { slug: sanitizePlainText(String(item.slug)) },
      update: {
        name: sanitizePlainText(String(item.name)),
        shortDescription: sanitizePlainText(String(item.shortDescription || '')),
      },
      create: {
        slug: sanitizePlainText(String(item.slug)),
        name: sanitizePlainText(String(item.name)),
        formulaCode: sanitizePlainText(String(item.formulaCode || 'Imported Formula')),
        subtitle: sanitizePlainText(String(item.subtitle || 'Herbal Beverage Concept')),
        positioning: sanitizePlainText(String(item.positioning || '')),
        shortDescription: sanitizePlainText(String(item.shortDescription || '')),
        longDescription: sanitizePlainText(String(item.longDescription || '')),
        status: 'development_stage',
        isDemoRecord: Boolean(item.isDemoRecord),
        safetyNotes: sanitizePlainText(String(item.safetyNotes || 'Pending evaluation.')),
        storageNotes: sanitizePlainText(String(item.storageNotes || 'Pending validation.')),
      },
    });
    importedCount += 1;
  }
  res.json({ importedCount });
});

adminRouter.get('/backups', (_req, res) => {
  res.json({ backups: listDatabaseBackups() });
});

adminRouter.post('/backups', async (req, res) => {
  const backup = await createDatabaseBackup(req.currentUser!.email);
  await recordAuditLog({
    actorId: req.currentUser!.id,
    actorEmail: req.currentUser!.email,
    action: 'CREATE_DB_BACKUP',
    entityType: 'backup',
    entityId: backup.fileName,
  });
  res.status(201).json({ backup, backups: listDatabaseBackups() });
});

adminRouter.post('/backups/restore', async (req, res) => {
  if (req.body.confirmRestore !== true) {
    res.status(400).json({ error: 'Explicit confirmation (confirmRestore: true) is required before restoring database.' });
    return;
  }
  const fileName = String(req.body.fileName || '');
  const result = await restoreDatabaseBackup(fileName, req.currentUser!.email);
  await recordAuditLog({
    actorId: req.currentUser!.id,
    actorEmail: req.currentUser!.email,
    action: 'RESTORE_DB_BACKUP',
    entityType: 'backup',
    entityId: fileName,
    metadata: result,
  });
  res.json({ ok: true, ...result, backups: listDatabaseBackups() });
});
