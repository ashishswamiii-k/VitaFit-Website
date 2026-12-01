import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email().max(150),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(120),
  phone: z.string().max(25).optional(),
});

export const loginSchema = z.object({
  email: z.string().email().max(150),
  password: z.string().min(1).max(128),
});

export const recoverPasswordSchema = z.object({
  email: z.string().email().max(150),
  recoveryCode: z.string().min(4).max(40),
  newPassword: z.string().min(8).max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export const addressSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1).max(40).default('Home'),
  recipientName: z.string().min(2).max(120),
  phone: z.string().min(6).max(25),
  line1: z.string().min(3).max(200),
  line2: z.string().max(200).optional(),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  postalCode: z.string().max(20).optional(),
  country: z.string().max(60).default('India'),
  isDefault: z.boolean().default(false),
});

export const cartItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

export const checkoutSchema = z.object({
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email().max(150),
  customerPhone: z.string().min(6).max(25),
  shippingAddress: addressSchema.omit({ id: true, isDefault: true }),
  billingAddress: addressSchema.omit({ id: true, isDefault: true }).optional(),
  items: z.array(cartItemSchema).min(1).max(20),
  couponCode: z.string().max(40).optional(),
  paymentMethod: z.enum(['simulated_upi', 'simulated_card', 'simulated_cod']),
  notes: z.string().max(400).optional(),
  idempotencyKey: z.string().min(8).max(100),
});

export const simulatePaymentSchema = z.object({
  orderId: z.string().min(1),
  outcome: z.enum(['success', 'failure', 'cancelled']),
  failureReason: z.string().max(200).optional(),
});

export const reviewFeedbackSchema = z.object({
  productId: z.string().optional(),
  authorName: z.string().max(100).optional(),
  email: z.string().email().max(150).optional().or(z.literal('')),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  category: z.string().min(2).max(80),
  message: z.string().min(5).max(2000),
  isPublicConsent: z.coerce.boolean().default(false),
  isAnonymous: z.coerce.boolean().default(false),
  honeypot: z.string().optional(),
});

export const enquirySchema = z.object({
  enquiryType: z.enum([
    'general',
    'support',
    'bulk',
    'retailer',
    'distributor',
    'partnership',
    'investor_mentor',
  ]),
  name: z.string().min(2).max(120),
  email: z.string().email().max(150),
  phone: z.string().max(25).optional(),
  organization: z.string().max(150).optional(),
  city: z.string().max(100).optional(),
  message: z.string().min(10).max(2500),
  honeypot: z.string().optional(),
});

export const waitlistSchema = z.object({
  email: z.string().email().max(150),
  fullName: z.string().max(120).optional(),
  productId: z.string().optional(),
  city: z.string().max(100).optional(),
  interestType: z.string().max(60).default('launch_notify'),
});
