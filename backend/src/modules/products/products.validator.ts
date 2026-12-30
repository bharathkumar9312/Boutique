import { z } from 'zod';
import { MAX_PRODUCT_IMAGES, MIN_PRODUCT_IMAGES } from '@boutique/shared';

export const productImageInputSchema = z.object({
  url: z.string().url('Valid image URL is required'),
  publicId: z.string().optional(),
  altText: z.string().trim().min(2, 'Alt text is required').max(200),
  isPrimary: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(10).optional(),
});

export const productVariantInputSchema = z.object({
  id: z.string().uuid().optional(),
  size: z.string().trim().min(1).max(30),
  color: z.string().trim().min(1).max(40),
  colorHex: z.string().trim().max(20).optional(),
  variantSku: z.string().trim().max(60).optional(),
  stock: z.coerce.number().int().min(0),
  isActive: z.boolean().optional(),
});

export const createProductSchema = z
  .object({
    name: z.string().trim().min(2).max(180),
    slug: z.string().trim().min(2).max(200).optional(),
    sku: z.string().trim().max(50).optional(),
    description: z.string().trim().min(10).max(5000),
    price: z.coerce.number().positive(),
    offerPrice: z.coerce.number().positive().nullable().optional(),
    categoryId: z.string().uuid(),
    collectionIds: z.array(z.string().uuid()).optional(),
    isActive: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    isNewArrival: z.boolean().optional(),
    setCount: z.string().trim().max(40).nullable().optional(),
    lowStockThreshold: z.coerce.number().int().min(0).max(500).optional(),
    seoTitle: z.string().trim().max(120).optional(),
    seoDescription: z.string().trim().max(320).optional(),
    images: z
      .array(productImageInputSchema)
      .min(MIN_PRODUCT_IMAGES, `At least ${MIN_PRODUCT_IMAGES} image is required`)
      .max(MAX_PRODUCT_IMAGES, `Maximum ${MAX_PRODUCT_IMAGES} images allowed`),
    variants: z.array(productVariantInputSchema).min(1, 'At least one variant is required'),
  })
  .refine(
    (data) => {
      if (data.offerPrice != null && data.offerPrice >= data.price) {
        return false;
      }
      return true;
    },
    { message: 'Offer price must be less than regular price', path: ['offerPrice'] }
  );

export const updateProductSchema = z
  .object({
    name: z.string().trim().min(2).max(180).optional(),
    slug: z.string().trim().min(2).max(200).optional(),
    sku: z.string().trim().max(50).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    price: z.coerce.number().positive().optional(),
    offerPrice: z.coerce.number().positive().nullable().optional(),
    categoryId: z.string().uuid().optional(),
    collectionIds: z.array(z.string().uuid()).optional(),
    isActive: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    isNewArrival: z.boolean().optional(),
    isArchived: z.boolean().optional(),
    setCount: z.string().trim().max(40).nullable().optional(),
    lowStockThreshold: z.coerce.number().int().min(0).max(500).optional(),
    seoTitle: z.string().trim().max(120).optional(),
    seoDescription: z.string().trim().max(320).optional(),
    images: z
      .array(productImageInputSchema)
      .min(MIN_PRODUCT_IMAGES)
      .max(MAX_PRODUCT_IMAGES)
      .optional(),
    variants: z.array(productVariantInputSchema).min(1).optional(),
  })
  .refine(
    (data) => {
      if (data.offerPrice != null && data.price != null && data.offerPrice >= data.price) {
        return false;
      }
      return true;
    },
    { message: 'Offer price must be less than regular price', path: ['offerPrice'] }
  );
