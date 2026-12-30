import { z } from 'zod';

export const createCollectionSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  bannerUrl: z.string().url().optional().or(z.literal('')),
  bannerPublicId: z.string().optional(),
  displayOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
  seoTitle: z.string().trim().max(120).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  productIds: z.array(z.string().uuid()).optional(),
});

export const updateCollectionSchema = createCollectionSchema.partial();

export const collectionProductsSchema = z.object({
  productIds: z.array(z.string().uuid()).min(1),
});
