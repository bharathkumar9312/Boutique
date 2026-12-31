import { z } from 'zod';

const shippingAddressSnapshotSchema = z.object({
  recipientName: z.string().trim().min(2),
  phone: z.string().trim().min(10).max(15),
  houseNumber: z.string().trim().min(1),
  street: z.string().trim().min(2),
  area: z.string().trim().min(2),
  city: z.string().trim().min(2),
  district: z.string().trim().min(2),
  state: z.string().trim().min(2),
  pinCode: z.string().trim().regex(/^[0-9]{6}$/),
  deliveryInstructions: z.string().trim().optional(),
});

const directItemSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(20),
});

export const initCheckoutPaymentSchema = z.object({
  provider: z.enum(['DEMO', 'RAZORPAY']).optional(),
  directItem: directItemSchema.optional(),
});

export const demoCompletePaymentSchema = z.object({
  paymentId: z.string().uuid(),
  outcome: z.enum(['SUCCESS', 'FAILED']),
  customerName: z.string().trim().min(2),
  customerEmail: z.string().trim().email(),
  customerPhone: z.string().trim().min(10).max(15),
  addressId: z.string().uuid().optional(),
  shippingAddress: shippingAddressSnapshotSchema.optional(),
  directItem: directItemSchema.optional(),
});

export const razorpayVerifySchema = z.object({
  paymentId: z.string().uuid(),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  customerName: z.string().trim().min(2),
  customerEmail: z.string().trim().email(),
  customerPhone: z.string().trim().min(10).max(15),
  addressId: z.string().uuid().optional(),
  shippingAddress: shippingAddressSnapshotSchema.optional(),
  directItem: directItemSchema.optional(),
});
