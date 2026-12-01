import crypto from 'node:crypto';
import { Router } from 'express';
import { prisma } from '../utilities/prisma.js';
import { sanitizePlainText } from '../utilities/sanitize.js';
import { checkoutSchema, simulatePaymentSchema } from '../validation/schemas.js';
import { activePaymentProvider } from '../services/paymentSimulator.js';
import { createInAppNotification } from '../services/notificationService.js';

export const commerceRouter = Router();

async function evaluateCoupon(codeRaw: string | undefined, subtotalPaise: number) {
  if (!codeRaw) return { discountPaise: 0, coupon: null, reason: null };
  const code = sanitizePlainText(codeRaw).toUpperCase();
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) {
    return { discountPaise: 0, coupon: null, reason: 'Coupon not found or inactive.' };
  }
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
    return { discountPaise: 0, coupon: null, reason: 'Coupon has expired.' };
  }
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    return { discountPaise: 0, coupon: null, reason: 'Coupon usage limit reached.' };
  }
  if (subtotalPaise < coupon.minOrderPaise) {
    return { discountPaise: 0, coupon: null, reason: 'Minimum order amount not met for this coupon.' };
  }

  let discountPaise =
    coupon.discountType === 'percentage'
      ? Math.round((subtotalPaise * coupon.discountValue) / 100)
      : coupon.discountValue;
  if (coupon.maxDiscountPaise) discountPaise = Math.min(discountPaise, coupon.maxDiscountPaise);
  discountPaise = Math.min(discountPaise, subtotalPaise);

  return { discountPaise, coupon, reason: null };
}

commerceRouter.post('/coupons/validate', async (req, res) => {
  const code = String(req.body.code || '');
  const subtotalPaise = Number(req.body.subtotalPaise || 0);
  if (!Number.isFinite(subtotalPaise) || subtotalPaise < 0) {
    res.status(400).json({ valid: false, reason: 'Invalid subtotal.' });
    return;
  }
  const result = await evaluateCoupon(code, subtotalPaise);
  if (!result.coupon) {
    res.json({ valid: false, discountPaise: 0, reason: result.reason });
    return;
  }
  res.json({
    valid: true,
    discountPaise: result.discountPaise,
    coupon: {
      code: result.coupon.code,
      description: result.coupon.description,
      discountType: result.coupon.discountType,
      discountValue: result.coupon.discountValue,
    },
  });
});

commerceRouter.get('/cart', async (req, res) => {
  const guestToken = typeof req.query.guestToken === 'string' ? req.query.guestToken : '';
  const where = req.currentUser ? { userId: req.currentUser.id } : guestToken ? { guestToken } : null;
  if (!where) {
    res.json({ items: [] });
    return;
  }
  const cart = await prisma.cart.findFirst({
    where,
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: { include: { images: { orderBy: { sortOrder: 'asc' } } } },
              inventory: true,
            },
          },
        },
      },
    },
  });
  res.json({ cart });
});

commerceRouter.put('/cart', async (req, res) => {
  const guestToken = typeof req.body.guestToken === 'string' ? req.body.guestToken : '';
  const items: Array<{ variantId: string; quantity: number }> = Array.isArray(req.body.items) ? req.body.items : [];

  let cart = req.currentUser
    ? await prisma.cart.findFirst({ where: { userId: req.currentUser.id } })
    : guestToken
      ? await prisma.cart.findFirst({ where: { guestToken } })
      : null;

  if (!cart) {
    cart = await prisma.cart.create({
      data: {
        userId: req.currentUser?.id ?? null,
        guestToken: req.currentUser ? null : guestToken || crypto.randomUUID(),
      },
    });
  }

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  for (const item of items) {
    if (!item.variantId || item.quantity < 1 || item.quantity > 20) continue;
    const exists = await prisma.productVariant.findUnique({ where: { id: item.variantId } });
    if (exists) {
      await prisma.cartItem.create({
        data: { cartId: cart.id, variantId: item.variantId, quantity: Math.floor(item.quantity) },
      });
    }
  }

  const updated = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      items: {
        include: {
          variant: { include: { product: true, inventory: true } },
        },
      },
    },
  });
  res.json({ cart: updated });
});

commerceRouter.post('/checkout', async (req, res) => {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid checkout payload.' });
    return;
  }

  const data = parsed.data;
  const settings = await prisma.websiteSetting.findUnique({ where: { id: 1 } });

  if (!settings || !settings.checkoutEnabled || settings.appMode === 'pre_launch') {
    res.status(403).json({
      error: 'Checkout is disabled in Pre-Launch Mode. Register on the waitlist instead.',
    });
    return;
  }

  const existingOrder = await prisma.order.findUnique({
    where: { idempotencyKey: data.idempotencyKey },
    include: { items: true, payments: true, shipment: true },
  });
  if (existingOrder) {
    res.json({ order: existingOrder, deduplicated: true });
    return;
  }

  try {
    const createdOrder = await prisma.$transaction(async (tx) => {
      let subtotalPaise = 0;
      const lineItems: Array<{
        productId: string;
        variantId: string;
        productName: string;
        variantLabel: string;
        unitPricePaise: number;
        quantity: number;
        lineTotalPaise: number;
        inventoryId: string;
      }> = [];

      for (const item of data.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          include: { product: true, inventory: true },
        });
        if (!variant || !variant.isActive) {
          throw new Error('Selected product variant is unavailable.');
        }
        if (variant.product.status !== 'available_for_sale') {
          throw new Error(
            `${variant.product.name} is in "${variant.product.status}" status and cannot be purchased.`
          );
        }
        if (!variant.isFounderApproved || variant.pricePaise <= 0) {
          throw new Error(`Variant ${variant.label} is not approved for sale.`);
        }
        if (settings.appMode === 'local_demonstration' && !variant.product.isDemoRecord) {
          throw new Error(
            `Actual formulation "${variant.product.name}" cannot be purchased in Demonstration Mode. Use clearly labeled Demonstration Records for offline cart testing.`
          );
        }
        const available = (variant.inventory?.stockQuantity ?? 0) - (variant.inventory?.reservedQuantity ?? 0);
        if (!variant.inventory || available < item.quantity) {
          throw new Error(`Insufficient stock for ${variant.product.name} (${variant.label}).`);
        }

        const lineTotalPaise = variant.pricePaise * item.quantity;
        subtotalPaise += lineTotalPaise;
        lineItems.push({
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          variantLabel: variant.label,
          unitPricePaise: variant.pricePaise,
          quantity: item.quantity,
          lineTotalPaise,
          inventoryId: variant.inventory.id,
        });
      }

      const couponEval = await evaluateCoupon(data.couponCode, subtotalPaise);
      if (data.couponCode && !couponEval.coupon) {
        throw new Error(couponEval.reason || 'Invalid coupon code.');
      }

      const discountPaise = couponEval.discountPaise;
      const netPaise = Math.max(0, subtotalPaise - discountPaise);
      const shippingPaise = netPaise >= settings.freeShippingPaise ? 0 : settings.shippingFeePaise;
      const taxPaise = Math.round((netPaise * settings.taxRateBps) / 10000);
      const totalPaise = netPaise + shippingPaise + taxPaise;

      // Reserve/deduct inventory atomically
      for (const li of lineItems) {
        await tx.inventory.update({
          where: { id: li.inventoryId },
          data: { stockQuantity: { decrement: li.quantity } },
        });
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: li.inventoryId,
            delta: -li.quantity,
            reason: 'checkout_order',
          },
        });
      }

      if (couponEval.coupon) {
        await tx.coupon.update({
          where: { id: couponEval.coupon.id },
          data: { usageCount: { increment: 1 } },
        });
      }

      const orderNumber = `VF-SIM-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const isCod = data.paymentMethod === 'simulated_cod';
      const initialStatus = isCod ? 'processing' : 'pending_payment';
      const nowIso = new Date().toISOString();

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: req.currentUser?.id ?? null,
          customerEmail: sanitizePlainText(data.customerEmail).toLowerCase(),
          customerName: sanitizePlainText(data.customerName),
          customerPhone: sanitizePlainText(data.customerPhone),
          shippingAddress: JSON.stringify(data.shippingAddress),
          billingAddress: JSON.stringify(data.billingAddress ?? data.shippingAddress),
          subtotalPaise,
          discountPaise,
          shippingPaise,
          taxPaise,
          totalPaise,
          couponCode: couponEval.coupon?.code ?? null,
          paymentMethod: data.paymentMethod,
          isDemoOrder: true,
          status: initialStatus,
          notes: data.notes ? sanitizePlainText(data.notes) : null,
          idempotencyKey: data.idempotencyKey,
          items: {
            create: lineItems.map(({ inventoryId: _inv, ...rest }) => rest),
          },
          shipment: {
            create: {
              isSimulated: true,
              status: initialStatus,
              timelineJson: JSON.stringify([
                {
                  status: initialStatus,
                  note: isCod
                    ? 'SIMULATED COD ORDER CREATED — NO REAL PAYMENT.'
                    : 'Order created awaiting local payment simulator step.',
                  timestamp: nowIso,
                  isSimulated: true,
                },
              ]),
            },
          },
        },
        include: { items: true, shipment: true },
      });

      const intent = await activePaymentProvider.createPaymentIntent({
        orderId: order.id,
        orderNumber: order.orderNumber,
        amountPaise: order.totalPaise,
        method: data.paymentMethod,
      });

      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          provider: intent.provider,
          providerRef: intent.providerRef,
          method: data.paymentMethod,
          amountPaise: order.totalPaise,
          status: isCod ? 'captured' : 'created',
          isDemo: true,
        },
      });

      if (req.currentUser) {
        const cart = await tx.cart.findFirst({ where: { userId: req.currentUser.id } });
        if (cart) await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      }

      return { ...order, payments: [payment] };
    });

    if (req.currentUser) {
      await createInAppNotification({
        userId: req.currentUser.id,
        title: `Demonstration Order Created (${createdOrder.orderNumber})`,
        body: 'DEMONSTRATION — NO REAL PAYMENT. Complete or inspect status in My Orders.',
        category: 'order',
      });
    }

    res.status(201).json({ order: createdOrder });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Checkout failed.' });
  }
});

commerceRouter.post('/payments/simulate', async (req, res) => {
  const parsed = simulatePaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid payment simulation payload.' });
    return;
  }

  const order = await prisma.order.findUnique({
    where: { id: parsed.data.orderId },
    include: { payments: true, shipment: true, items: true },
  });
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const latestPayment = order.payments[0];
  if (!latestPayment) {
    res.status(400).json({ error: 'Payment record not found.' });
    return;
  }

  const timeline = order.shipment ? JSON.parse(order.shipment.timelineJson) : [];
  const nowIso = new Date().toISOString();

  let nextOrderStatus = order.status;
  let nextPaymentStatus = latestPayment.status;
  let note = '';

  if (parsed.data.outcome === 'success') {
    nextOrderStatus = 'payment_confirmed';
    nextPaymentStatus = 'captured';
    note = 'DEMONSTRATION — NO REAL PAYMENT: Simulated payment succeeded.';
  } else if (parsed.data.outcome === 'failure') {
    nextOrderStatus = 'payment_failed';
    nextPaymentStatus = 'failed';
    note = `DEMONSTRATION — NO REAL PAYMENT: Simulated failure (${parsed.data.failureReason || 'Bank timeout simulation'}).`;
  } else {
    nextOrderStatus = 'cancelled';
    nextPaymentStatus = 'cancelled';
    note = 'DEMONSTRATION — NO REAL PAYMENT: Payment cancelled by user.';
    // Restore stock on cancellation
    for (const item of order.items) {
      const inv = await prisma.inventory.findUnique({ where: { variantId: item.variantId } });
      if (inv) {
        await prisma.inventory.update({
          where: { id: inv.id },
          data: { stockQuantity: { increment: item.quantity } },
        });
      }
    }
  }

  timeline.push({ status: nextOrderStatus, note, timestamp: nowIso, isSimulated: true });

  await prisma.payment.update({
    where: { id: latestPayment.id },
    data: {
      status: nextPaymentStatus,
      failureReason: parsed.data.outcome === 'failure' ? parsed.data.failureReason || 'Simulated failure' : null,
    },
  });

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: nextOrderStatus,
      shipment: {
        update: {
          status: nextOrderStatus,
          timelineJson: JSON.stringify(timeline),
        },
      },
    },
    include: { items: true, payments: true, shipment: true },
  });

  if (order.userId) {
    await createInAppNotification({
      userId: order.userId,
      title: `Order ${order.orderNumber}: ${nextOrderStatus.replace(/_/g, ' ')}`,
      body: note,
      category: 'order',
    });
  }

  res.json({ order: updated });
});

commerceRouter.get('/orders/track', async (req, res) => {
  const orderNumber = sanitizePlainText(String(req.query.orderNumber || '')).toUpperCase();
  const email = sanitizePlainText(String(req.query.email || '')).toLowerCase();
  if (!orderNumber || !email) {
    res.status(400).json({ error: 'Both orderNumber and email are required.' });
    return;
  }

  const order = await prisma.order.findFirst({
    where: { orderNumber, customerEmail: email },
    include: { items: true, shipment: true, payments: true },
  });
  if (!order) {
    res.status(404).json({ error: 'No matching demonstration order found.' });
    return;
  }

  res.json({ order });
});
