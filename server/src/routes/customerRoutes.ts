import { Router } from 'express';
import { prisma } from '../utilities/prisma.js';
import { sanitizePlainText } from '../utilities/sanitize.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { addressSchema } from '../validation/schemas.js';

export const customerRouter = Router();
customerRouter.use(requireAuth);

customerRouter.get('/addresses', async (req, res) => {
  const addresses = await prisma.address.findMany({
    where: { userId: req.currentUser!.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
  res.json({ addresses });
});

customerRouter.post('/addresses', async (req, res) => {
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid address.' });
    return;
  }

  const userId = req.currentUser!.id;
  const data = parsed.data;

  if (data.isDefault) {
    await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
  }

  if (data.id) {
    const existing = await prisma.address.findFirst({ where: { id: data.id, userId } });
    if (!existing) {
      res.status(404).json({ error: 'Address not found.' });
      return;
    }
    await prisma.address.update({
      where: { id: data.id },
      data: {
        label: sanitizePlainText(data.label),
        recipientName: sanitizePlainText(data.recipientName),
        phone: sanitizePlainText(data.phone),
        line1: sanitizePlainText(data.line1),
        line2: data.line2 ? sanitizePlainText(data.line2) : null,
        city: sanitizePlainText(data.city),
        state: sanitizePlainText(data.state),
        postalCode: data.postalCode ? sanitizePlainText(data.postalCode) : null,
        country: sanitizePlainText(data.country),
        isDefault: data.isDefault,
      },
    });
  } else {
    await prisma.address.create({
      data: {
        userId,
        label: sanitizePlainText(data.label),
        recipientName: sanitizePlainText(data.recipientName),
        phone: sanitizePlainText(data.phone),
        line1: sanitizePlainText(data.line1),
        line2: data.line2 ? sanitizePlainText(data.line2) : null,
        city: sanitizePlainText(data.city),
        state: sanitizePlainText(data.state),
        postalCode: data.postalCode ? sanitizePlainText(data.postalCode) : null,
        country: sanitizePlainText(data.country),
        isDefault: data.isDefault,
      },
    });
  }

  const addresses = await prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] });
  res.json({ addresses });
});

customerRouter.delete('/addresses/:id', async (req, res) => {
  await prisma.address.deleteMany({
    where: { id: req.params.id, userId: req.currentUser!.id },
  });
  const addresses = await prisma.address.findMany({
    where: { userId: req.currentUser!.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
  res.json({ addresses });
});

customerRouter.get('/wishlist', async (req, res) => {
  const items = await prisma.wishlist.findMany({
    where: { userId: req.currentUser!.id },
    include: {
      product: {
        include: { images: { orderBy: { sortOrder: 'asc' } }, variants: { orderBy: { sortOrder: 'asc' } } },
      },
    },
  });
  res.json({ wishlist: items });
});

customerRouter.post('/wishlist/toggle', async (req, res) => {
  const productId = String(req.body.productId || '');
  if (!productId) {
    res.status(400).json({ error: 'productId is required.' });
    return;
  }

  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId: req.currentUser!.id, productId } },
  });
  if (existing) {
    await prisma.wishlist.delete({ where: { id: existing.id } });
  } else {
    await prisma.wishlist.create({ data: { userId: req.currentUser!.id, productId } });
  }

  const items = await prisma.wishlist.findMany({ where: { userId: req.currentUser!.id } });
  res.json({ productIds: items.map((w) => w.productId) });
});

customerRouter.get('/orders', async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.currentUser!.id },
    include: { items: true, payments: true, shipment: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ orders });
});

customerRouter.get('/orders/:orderNumber', async (req, res) => {
  const order = await prisma.order.findFirst({
    where: { orderNumber: req.params.orderNumber, userId: req.currentUser!.id },
    include: { items: true, payments: true, shipment: true },
  });
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  res.json({ order });
});

customerRouter.post('/orders/:id/request-action', async (req, res) => {
  const action = req.body.action === 'cancelled' ? 'cancelled' : 'refund_requested';
  const reason = sanitizePlainText(String(req.body.reason || 'Customer request'));

  const order = await prisma.order.findFirst({
    where: { id: req.params.id, userId: req.currentUser!.id },
    include: { shipment: true },
  });
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const timeline = order.shipment ? JSON.parse(order.shipment.timelineJson) : [];
  timeline.push({
    status: action,
    note: `Customer requested ${action === 'cancelled' ? 'cancellation' : 'refund'}: ${reason}`,
    timestamp: new Date().toISOString(),
    isSimulated: true,
  });

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: action,
      shipment: {
        update: {
          status: action,
          timelineJson: JSON.stringify(timeline),
        },
      },
    },
    include: { items: true, payments: true, shipment: true },
  });

  res.json({ order: updated });
});

customerRouter.get('/feedback', async (req, res) => {
  const feedback = await prisma.feedback.findMany({
    where: { userId: req.currentUser!.id },
    include: { product: { select: { name: true, slug: true } }, attachments: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ feedback });
});

customerRouter.get('/notifications', async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.currentUser!.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ notifications });
});

customerRouter.post('/notifications/:id/read', async (req, res) => {
  await prisma.notification.updateMany({
    where: { id: req.params.id, userId: req.currentUser!.id },
    data: { isRead: true },
  });
  res.json({ ok: true });
});
