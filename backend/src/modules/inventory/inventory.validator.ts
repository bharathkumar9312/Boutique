import { z } from 'zod';

export const adjustInventorySchema = z.object({
  variantId: z.string().uuid(),
  quantityDelta: z.coerce.number().int().refine((n) => n !== 0, 'Quantity delta cannot be zero'),
  reason: z.string().trim().min(3, 'Adjustment reason is required').max(300),
});
