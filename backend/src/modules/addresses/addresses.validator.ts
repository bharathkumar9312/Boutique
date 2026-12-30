import { z } from 'zod';

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional(),
  recipientName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, 'Valid phone number is required'),
  houseNumber: z.string().trim().min(1).max(100),
  street: z.string().trim().min(2).max(150),
  area: z.string().trim().min(2).max(150),
  city: z.string().trim().min(2).max(100),
  district: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pinCode: z.string().trim().regex(/^[0-9]{6}$/, 'Valid 6-digit PIN code is required'),
  deliveryInstructions: z.string().trim().max(300).optional(),
  isDefault: z.boolean().optional(),
});

export const updateAddressSchema = addressSchema.partial();
