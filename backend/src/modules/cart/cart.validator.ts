import { z } from 'zod';

export const addToCartSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
});

export const updateCartItemSchema = z.object({
  variantId: z.string().uuid().optional(),
  quantity: z.coerce.number().int().min(1).max(20).optional(),
});
