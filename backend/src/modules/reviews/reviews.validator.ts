import { z } from 'zod';

export const reviewBodySchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  quote: z.string().trim().min(5).max(1500),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  imageUrl: z.string().trim().max(1000).optional().or(z.literal('')),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export type ReviewBodyInput = z.infer<typeof reviewBodySchema>;
