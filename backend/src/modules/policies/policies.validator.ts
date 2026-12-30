import { z } from 'zod';

export const upsertPolicySchema = z.object({
  title: z.string().trim().min(2).max(150),
  content: z.string().trim().min(20),
  isPublished: z.boolean().optional(),
});
