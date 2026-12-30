import { z } from 'zod';
import { ORDER_STATUSES } from '@boutique/shared';

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  notes: z.string().trim().max(500).optional(),
  internalNotes: z.string().trim().max(1000).optional(),
});
