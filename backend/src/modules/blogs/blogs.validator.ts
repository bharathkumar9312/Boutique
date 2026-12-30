import { z } from 'zod';

export const blogBodySchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().max(220).optional().or(z.literal('')),
  excerpt: z.string().trim().max(500).optional().or(z.literal('')),
  content: z.string().trim().min(10).max(30000),
  coverImageUrl: z.string().trim().max(1000).optional().or(z.literal('')),
  authorName: z.string().trim().min(2).max(100).default('Bharathkumar'),
  seoTitle: z.string().trim().max(200).optional().or(z.literal('')),
  seoDescription: z.string().trim().max(400).optional().or(z.literal('')),
  isPublished: z.boolean().default(true),
});

export type BlogBodyInput = z.infer<typeof blogBodySchema>;
