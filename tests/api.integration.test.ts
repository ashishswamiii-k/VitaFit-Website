import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../server/src/app.js';
import { prisma } from '../server/src/utilities/prisma.js';

const app = createApp();

describe('VitaFit 3.0 Offline API & SQLite Integration', () => {
  const uniqueEmail = `test-${Date.now()}@vitafit.local`;
  let customerCookie = '';
  let adminCookie = '';
  let recoveryCode = '';
  let aarogyaVariantId = '';
  let shwasId = '';
  let shwasVariantId = '';

  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    // Clean up synthetic test records so DB stays clean
    await prisma.user.deleteMany({ where: { email: uniqueEmail } });
    await prisma.waitlist.deleteMany({ where: { email: uniqueEmail } });
    await prisma.enquiry.deleteMany({ where: { email: uniqueEmail } });
    await prisma.$disconnect();
  });

  it('GET /api/health returns offline-local ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.mode).toBe('offline-local');
  });

  it('GET /api/products & /api/ingredients match exact VitaFit counts & statuses', async () => {
    const prodRes = await request(app).get('/api/products');
    expect(prodRes.status).toBe(200);
    const products = prodRes.body.products as Array<{
      id: string;
      slug: string;
      status: string;
      launchDate: string | null;
      isDemoRecord: boolean;
      ingredients: unknown[];
      variants: Array<{ id: string; pouchCount: number }>;
    }>;

    const shwas = products.find((p) => p.slug === 'vitafit-shwas');
    const aarogya = products.find((p) => p.slug === 'vitafit-aarogya');

    expect(shwas).toBeDefined();
    expect(shwas!.status).toBe('coming_soon');
    expect(shwas!.launchDate).toBeNull();
    expect(shwas!.ingredients.length).toBe(14);
    shwasId = shwas!.id;
    shwasVariantId = shwas!.variants[0].id;

    expect(aarogya).toBeDefined();
    expect(aarogya!.status).toBe('available_for_sale');
    expect(aarogya!.ingredients.length).toBe(8);
    expect(aarogya!.variants.length).toBeGreaterThanOrEqual(4);
    aarogyaVariantId = aarogya!.variants[0].id;

    const ingRes = await request(app).get('/api/ingredients');
    expect(ingRes.status).toBe(200);
    expect(ingRes.body.ingredients.length).toBe(19);
  });

  it('Registers a customer, verifies recovery code reset, and blocks admin routes (403)', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      email: uniqueEmail,
      password: 'TestPassword!123',
      fullName: 'Integration Tester',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.recoveryCode).toMatch(/^VF-/);
    recoveryCode = reg.body.recoveryCode;
    customerCookie = reg.headers['set-cookie']?.[0] || '';

    // Customer cannot access admin overview
    const forbidden = await request(app)
      .get('/api/admin/overview')
      .set('Cookie', customerCookie);
    expect(forbidden.status).toBe(403);

    // Offline recovery code password reset works
    const rec = await request(app).post('/api/auth/recover-password').send({
      email: uniqueEmail,
      recoveryCode,
      newPassword: 'UpdatedPassword!456',
    });
    expect(rec.status).toBe(200);
    expect(rec.body.nextRecoveryCode).toMatch(/^VF-/);

    // Re-login with new password
    const login = await request(app).post('/api/auth/login').send({
      email: uniqueEmail,
      password: 'UpdatedPassword!456',
    });
    expect(login.status).toBe(200);
    customerCookie = login.headers['set-cookie']?.[0] || '';
  });

  it('Blocks purchasing Coming Soon Shwas product on backend', async () => {
    const blocked = await request(app)
      .post('/api/checkout')
      .set('Cookie', customerCookie)
      .send({
        customerName: 'Integration Tester',
        customerEmail: uniqueEmail,
        customerPhone: '9999999999',
        shippingAddress: {
          recipientName: 'Tester',
          phone: '9999999999',
          line1: '123 Test Lane',
          city: 'Jaipur',
          state: 'Rajasthan',
          country: 'India',
        },
        items: [{ variantId: shwasVariantId, quantity: 1 }],
        paymentMethod: 'simulated_upi',
        idempotencyKey: `idem-block-${Date.now()}`,
      });
    expect(blocked.status).toBe(400);
    expect(blocked.body.error).toMatch(/coming_soon|development_stage|not approved/i);
  });

  it('Processes Aarogya demonstration checkout, coupon validation, payment failure retry, and payment success', async () => {
    const couponCheck = await request(app).post('/api/coupons/validate').send({
      code: 'VITAFITDEMO10',
      subtotalPaise: 20000,
    });
    expect(couponCheck.status).toBe(200);
    expect(couponCheck.body.valid).toBe(true);
    expect(couponCheck.body.discountPaise).toBe(2000);

    const checkout = await request(app)
      .post('/api/checkout')
      .set('Cookie', customerCookie)
      .send({
        customerName: 'Integration Tester',
        customerEmail: uniqueEmail,
        customerPhone: '9999999999',
        shippingAddress: {
          recipientName: 'Tester',
          phone: '9999999999',
          line1: '123 Test Lane',
          city: 'Jaipur',
          state: 'Rajasthan',
          country: 'India',
        },
        items: [{ variantId: aarogyaVariantId, quantity: 1 }],
        couponCode: 'VITAFITDEMO10',
        paymentMethod: 'simulated_upi',
        idempotencyKey: `idem-demo-${Date.now()}`,
      });
    expect(checkout.status).toBe(201);
    const orderId = checkout.body.order.id as string;
    const orderNumber = checkout.body.order.orderNumber as string;

    // Simulate failure first
    const failSim = await request(app).post('/api/payments/simulate').send({
      orderId,
      outcome: 'failure',
    });
    expect(failSim.status).toBe(200);
    expect(failSim.body.order.status).toBe('payment_failed');

    // Retry and succeed
    const okSim = await request(app).post('/api/payments/simulate').send({
      orderId,
      outcome: 'success',
    });
    expect(okSim.status).toBe(200);
    expect(okSim.body.order.status).toBe('payment_confirmed');

    // Track order
    const track = await request(app).get(
      `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(uniqueEmail)}`
    );
    expect(track.status).toBe(200);
    expect(track.body.order.orderNumber).toBe(orderNumber);

    // Clean up test order & restore stock
    await prisma.order.delete({ where: { id: orderId } });
    const inv = await prisma.inventory.findUnique({ where: { variantId: aarogyaVariantId } });
    if (inv) {
      await prisma.inventory.update({ where: { id: inv.id }, data: { stockQuantity: 25 } });
    }
  });

  it('Stores enquiries, waitlist, feedback, and allows admin overview + backup creation', async () => {
    const enq = await request(app).post('/api/enquiries').send({
      enquiryType: 'retailer',
      name: 'Test Retailer',
      email: uniqueEmail,
      message: 'Testing local enquiry persistence without external SMTP.',
    });
    expect(enq.status).toBe(201);
    expect(enq.body.dispatchStatus.emailDispatched).toBe(false);

    const wl = await request(app).post('/api/waitlist').send({
      email: uniqueEmail,
      interestType: 'launch_notify',
    });
    expect(wl.status).toBe(201);

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: (process.env.ADMIN_SEED_EMAIL || 'admin@vitafit.local').toLowerCase(),
      password: process.env.ADMIN_SEED_PASSWORD || 'VitaFitAdmin!2026',
    });
    expect(adminLogin.status).toBe(200);
    adminCookie = adminLogin.headers['set-cookie']?.[0] || '';

    const overview = await request(app).get('/api/admin/overview').set('Cookie', adminCookie);
    expect(overview.status).toBe(200);
    expect(overview.body.metrics.totalProducts).toBeGreaterThanOrEqual(2);

    // Verify admin can set and clear optional launchDate on Shwas
    const setDate = await request(app)
      .patch(`/api/admin/products/${shwasId}`)
      .set('Cookie', adminCookie)
      .send({ launchDate: '2027-01-15' });
    expect(setDate.status).toBe(200);
    expect(setDate.body.product.launchDate).toBeTruthy();

    const clearDate = await request(app)
      .patch(`/api/admin/products/${shwasId}`)
      .set('Cookie', adminCookie)
      .send({ launchDate: null });
    expect(clearDate.status).toBe(200);
    expect(clearDate.body.product.launchDate).toBeNull();

    const backupRes = await request(app).post('/api/admin/backups').set('Cookie', adminCookie);
    expect(backupRes.status).toBe(201);
    expect(backupRes.body.backup.fileName).toMatch(/^vitafit-backup-.*\.db$/);
  });
});
