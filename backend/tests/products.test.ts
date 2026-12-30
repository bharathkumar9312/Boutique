import { createProductSchema } from '@/modules/products/products.validator';
import { formatProductCode, slugify } from '@/utils/codes';

const validUuid = '11111111-1111-4111-8111-111111111111';

describe('Product Validation & Utilities', () => {
  it('formats sequential product codes like BQ-1001', () => {
    expect(formatProductCode(1)).toBe('BQ-1001');
    expect(formatProductCode(42)).toBe('BQ-1042');
  });

  it('generates clean SEO URL slugs', () => {
    expect(slugify('Black Cotton Kurti (Festive Edit)')).toBe('black-cotton-kurti-festive-edit');
  });

  it('enforces 1 to 3 product images', () => {
    const zeroImages = createProductSchema.safeParse({
      name: 'Silk Saree',
      description: 'Pure handloom silk saree with zari border.',
      price: 4500,
      categoryId: validUuid,
      images: [],
      variants: [{ size: 'Free Size', color: 'Crimson', stock: 10 }],
    });
    expect(zeroImages.success).toBe(false);

    const fourImages = createProductSchema.safeParse({
      name: 'Silk Saree',
      description: 'Pure handloom silk saree with zari border.',
      price: 4500,
      categoryId: validUuid,
      images: [
        { url: 'https://res.cloudinary.com/demo/image/upload/1.jpg', altText: 'Front view' },
        { url: 'https://res.cloudinary.com/demo/image/upload/2.jpg', altText: 'Side view' },
        { url: 'https://res.cloudinary.com/demo/image/upload/3.jpg', altText: 'Detail view' },
        { url: 'https://res.cloudinary.com/demo/image/upload/4.jpg', altText: 'Extra view' },
      ],
      variants: [{ size: 'Free Size', color: 'Crimson', stock: 10 }],
    });
    expect(fourImages.success).toBe(false);
  });

  it('rejects offerPrice greater than or equal to regular price', () => {
    const invalidOffer = createProductSchema.safeParse({
      name: 'Chanderi Kurti',
      description: 'Handcrafted Chanderi kurti with subtle embroidery.',
      price: 2000,
      offerPrice: 2200,
      categoryId: validUuid,
      images: [{ url: 'https://res.cloudinary.com/demo/image/upload/1.jpg', altText: 'Front' }],
      variants: [{ size: 'M', color: 'Ivory', stock: 5 }],
    });
    expect(invalidOffer.success).toBe(false);
  });

  it('accepts valid product with 1-3 images and variant stock', () => {
    const valid = createProductSchema.safeParse({
      name: 'Chanderi Kurti',
      description: 'Handcrafted Chanderi kurti with subtle embroidery.',
      price: 2500,
      offerPrice: 1999,
      categoryId: validUuid,
      images: [{ url: 'https://res.cloudinary.com/demo/image/upload/1.jpg', altText: 'Front' }],
      variants: [
        { size: 'M', color: 'Ivory', stock: 10 },
        { size: 'L', color: 'Ivory', stock: 5 },
      ],
    });
    expect(valid.success).toBe(true);
  });
});
