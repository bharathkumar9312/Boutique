import { Prisma } from '@prisma/client';
import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';
import { formatProductCode, slugify } from '@/utils/codes';
import { buildPaginationMeta, parsePagination } from '@/utils/pagination';
import { TRENDING_MIN_SOLD_UNITS } from '@boutique/shared';

async function generateNextProductCode(
  tx: Prisma.TransactionClient,
  categoryId: string
): Promise<string> {
  const category = await tx.category.findUnique({
    where: { id: categoryId },
    select: { name: true },
  });
  const categoryName = category?.name || 'PR';
  const count = await tx.product.count({ where: { categoryId } });
  let seq = count + 1;
  while (true) {
    const candidate = formatProductCode(categoryName, seq);
    const exists = await tx.product.findUnique({ where: { sku: candidate }, select: { id: true } });
    if (!exists) return candidate;
    seq += 1;
  }
}

export async function listStorefrontProducts(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query.page, query.limit);

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    isArchived: false,
    category: { isActive: true },
  };

  if (query.category) {
    where.category = { slug: String(query.category), isActive: true };
  }

  if (query.collection) {
    where.collections = {
      some: {
        collection: { slug: String(query.collection), isActive: true },
      },
    };
  }

  if (query.featured === 'true') {
    where.isFeatured = true;
  }

  if (query.newArrival === 'true') {
    where.isNewArrival = true;
  }

  if (query.search) {
    const q = String(query.search).trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { sku: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (query.minPrice || query.maxPrice) {
    const priceFilter: Prisma.DecimalFilter = {};
    if (query.minPrice) priceFilter.gte = Number(query.minPrice);
    if (query.maxPrice) priceFilter.lte = Number(query.maxPrice);
    where.price = priceFilter;
  }

  const variantFilter: Prisma.ProductVariantWhereInput = { isActive: true };
  let hasVariantFilter = false;
  if (query.size) {
    variantFilter.size = String(query.size);
    hasVariantFilter = true;
  }
  if (query.color) {
    variantFilter.color = { equals: String(query.color), mode: 'insensitive' };
    hasVariantFilter = true;
  }
  if (query.inStock === 'true') {
    variantFilter.stock = { gt: 0 };
    hasVariantFilter = true;
  }
  if (hasVariantFilter) {
    where.variants = { some: variantFilter };
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
  switch (query.sort) {
    case 'price_asc':
      orderBy = { price: 'asc' };
      break;
    case 'price_desc':
      orderBy = { price: 'desc' };
      break;
    case 'best_selling':
      orderBy = { soldCount: 'desc' };
      break;
    default:
      orderBy = { createdAt: 'desc' };
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        variants: { where: { isActive: true }, orderBy: [{ size: 'asc' }, { color: 'asc' }] },
        collections: { include: { collection: { select: { id: true, name: true, slug: true } } } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function getTrendingProducts(limit = 8) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      isArchived: false,
      soldCount: { gte: TRENDING_MIN_SOLD_UNITS },
    },
    orderBy: { soldCount: 'desc' },
    take: limit,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
      variants: { where: { isActive: true } },
    },
  });
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
      variants: { where: { isActive: true }, orderBy: [{ size: 'asc' }, { color: 'asc' }] },
      collections: { include: { collection: true } },
    },
  });

  if (!product || !product.isActive || product.isArchived) {
    throw new AppError('Product not found', 404);
  }

  const related = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      isActive: true,
      isArchived: false,
    },
    take: 4,
    orderBy: { createdAt: 'desc' },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
      variants: { where: { isActive: true } },
    },
  });

  return { product, related };
}

export async function listAdminProducts(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query.page, query.limit || 20);
  const where: Prisma.ProductWhereInput = {};

  if (query.includeArchived !== 'true') {
    where.isArchived = false;
  }
  if (query.categoryId) {
    where.categoryId = String(query.categoryId);
  }
  if (query.collectionId) {
    where.collections = { some: { collectionId: String(query.collectionId) } };
  }
  if (query.inStock === 'true') {
    where.variants = { some: { stock: { gt: 0 } } };
  } else if (query.inStock === 'false') {
    where.variants = { every: { stock: 0 } };
  }
  if (query.search) {
    const q = String(query.search).trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { sku: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [items, total, totalProducts, visibleProducts] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        variants: true,
        collections: { include: { collection: { select: { id: true, name: true, slug: true } } } },
      },
    }),
    prisma.product.count({ where }),
    prisma.product.count({ where: { isArchived: false } }),
    prisma.product.count({ where: { isArchived: false, isActive: true } }),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, limit, total),
    summary: { totalProducts, visibleProducts },
  };
}

export async function getAdminProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
      variants: true,
      collections: true,
    },
  });
  if (!product) throw new AppError('Product not found', 404);
  return product;
}

export async function createProduct(
  data: {
    name: string;
    slug?: string;
    sku?: string;
    description: string;
    price: number;
    offerPrice?: number | null;
    categoryId: string;
    collectionIds?: string[];
    isActive?: boolean;
    isFeatured?: boolean;
    isNewArrival?: boolean;
    setCount?: string | null;
    lowStockThreshold?: number;
    seoTitle?: string;
    seoDescription?: string;
    images: Array<{ url: string; publicId?: string; altText: string; isPrimary?: boolean; sortOrder?: number }>;
    variants: Array<{ size: string; color: string; colorHex?: string; variantSku?: string; stock: number; isActive?: boolean }>;
  },
  actorId?: string
) {
  const baseSlug = data.slug ? slugify(data.slug) : slugify(data.name);

  return prisma.$transaction(
    async (tx) => {
      const sku = data.sku?.trim() || (await generateNextProductCode(tx, data.categoryId));
    const existingSlug = await tx.product.findUnique({ where: { slug: baseSlug }, select: { id: true } });
    const slug = existingSlug ? `${baseSlug}-${sku.toLowerCase()}` : baseSlug;

    const product = await tx.product.create({
      data: {
        name: data.name,
        slug,
        sku,
        description: data.description,
        price: data.price,
        offerPrice: data.offerPrice ?? null,
        categoryId: data.categoryId,
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
        isNewArrival: data.isNewArrival ?? false,
        setCount: data.setCount || null,
        lowStockThreshold: data.lowStockThreshold ?? 5,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        images: {
          create: data.images.map((img, idx) => ({
            url: img.url,
            publicId: img.publicId,
            altText: img.altText,
            isPrimary: idx === 0 ? true : Boolean(img.isPrimary && idx === 0),
            sortOrder: img.sortOrder ?? idx,
          })),
        },
        variants: {
          create: data.variants.map((v) => ({
            size: v.size,
            color: v.color,
            colorHex: v.colorHex,
            variantSku: v.variantSku || null,
            stock: v.stock,
            isActive: v.isActive ?? true,
          })),
        },
        ...(data.collectionIds?.length
          ? {
              collections: {
                create: data.collectionIds.map((collectionId) => ({ collectionId })),
              },
            }
          : {}),
      },
      include: {
        images: true,
        variants: true,
        collections: true,
        category: true,
      },
    });

    for (const variant of product.variants) {
      if (variant.stock > 0) {
        await tx.inventoryMovement.create({
          data: {
            variantId: variant.id,
            type: 'INITIAL_STOCK',
            quantityDelta: variant.stock,
            previousStock: 0,
            newStock: variant.stock,
            reason: 'Initial product creation',
            performedById: actorId ?? null,
          },
        });
      }
    }

    return product;
  });
}

export async function updateProduct(id: string, data: Record<string, any>) {
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { variants: true },
  });
  if (!existing) throw new AppError('Product not found', 404);

  const { images, variants, collectionIds, categoryId, ...rest } = data;
  if (typeof rest.slug === 'string' && rest.slug) {
    rest.slug = slugify(rest.slug);
  }
  if (categoryId) {
    rest.category = { connect: { id: categoryId } };
  }

  return prisma.$transaction(
    async (tx) => {
      if (Array.isArray(images)) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: images.map((img: any, idx: number) => ({
            productId: id,
            url: img.url,
            publicId: img.publicId ?? null,
            altText: img.altText,
            isPrimary: idx === 0,
            sortOrder: img.sortOrder ?? idx,
          })),
        });
      }

      if (Array.isArray(collectionIds)) {
        await tx.collectionProduct.deleteMany({ where: { productId: id } });
        if (collectionIds.length > 0) {
          await tx.collectionProduct.createMany({
            data: collectionIds.map((collectionId: string) => ({ productId: id, collectionId })),
          });
        }
      }

      if (Array.isArray(variants)) {
        const incomingIds = variants.filter((v: any) => v.id).map((v: any) => v.id);
        await tx.productVariant.updateMany({
          where: { productId: id, id: { notIn: incomingIds } },
          data: { isActive: false },
        });

        await Promise.all(
          variants.map((v: any) =>
            v.id
              ? tx.productVariant.update({
                  where: { id: v.id },
                  data: {
                    size: v.size,
                    color: v.color,
                    colorHex: v.colorHex ?? null,
                    variantSku: v.variantSku || null,
                    stock: v.stock,
                    isActive: v.isActive ?? true,
                  },
                })
              : tx.productVariant.upsert({
                  where: {
                    productId_size_color: {
                      productId: id,
                      size: v.size,
                      color: v.color,
                    },
                  },
                  update: {
                    colorHex: v.colorHex ?? null,
                    variantSku: v.variantSku || null,
                    stock: v.stock,
                    isActive: v.isActive ?? true,
                  },
                  create: {
                    productId: id,
                    size: v.size,
                    color: v.color,
                    colorHex: v.colorHex ?? null,
                    variantSku: v.variantSku || null,
                    stock: v.stock,
                    isActive: v.isActive ?? true,
                  },
                })
          )
        );
      }

      return tx.product.update({
        where: { id },
        data: rest,
        include: {
          category: true,
          images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
          variants: { where: { isActive: true } },
          collections: { include: { collection: true } },
        },
      });
    },
    { maxWait: 10000, timeout: 20000 }
  );
}

export async function archiveProduct(id: string) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Product not found', 404);

  return prisma.product.update({
    where: { id },
    data: { isArchived: true, isActive: false },
  });
}
