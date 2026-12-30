import { z } from 'zod';

export const faqBodySchema = z.object({
  target: z.enum(['FAQ_PAGE', 'ABOUT_PAGE']).default('FAQ_PAGE'),
  section: z.string().trim().min(1).max(120).default('Orders & Delivery'),
  question: z.string().trim().min(3).max(500),
  answer: z.string().trim().min(3).max(4000),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export type FaqBodyInput = z.infer<typeof faqBodySchema>;
