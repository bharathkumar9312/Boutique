import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';
import { slugify } from '@/utils/codes';

export async function listPublicCollections() {
  return prisma.collection.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      _count: { select: { products: true } },
    },
  });
}

export async function listAdminCollections() {
  return prisma.collection.findMany({
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      products: {
        include: {
          product: {
            select: { id: true, name: true, sku: true, slug: true, isActive: true },
          },
        },
      },
    },
  });
}

export async function getCollectionBySlug(slug: string) {
  const collection = await prisma.collection.findUnique({
    where: { slug },
  });
  if (!collection || !collection.isActive) {
    throw new AppError('Collection not found', 404);
  }
  return collection;
}

export async function createCollection(data: {
  name: string;
  slug?: string;
  description?: string;
  bannerUrl?: string;
  bannerPublicId?: string;
  displayOrder?: number;
  isActive?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  productIds?: string[];
}) {
  const slug = data.slug ? slugify(data.slug) : slugify(data.name);
  const existing = await prisma.collection.findUnique({ where: { slug } });
  if (existing) {
    throw new AppError('A collection with this slug already exists', 409);
  }

  const { productIds, ...rest } = data;
  return prisma.collection.create({
    data: {
      ...rest,
      bannerUrl: rest.bannerUrl || null,
      slug,
      ...(productIds?.length
        ? {
            products: {
              create: productIds.map((productId, idx) => ({ productId, sortOrder: idx })),
            },
          }
        : {}),
    },
    include: { products: true },
  });
}

export async function updateCollection(id: string, data: Record<string, unknown>) {
  const existing = await prisma.collection.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Collection not found', 404);
  }

  const { productIds, ...rest } = data as { productIds?: string[]; [k: string]: unknown };
  const nextSlug = typeof rest.slug === 'string' && rest.slug ? slugify(rest.slug) : undefined;

  return prisma.$transaction(async (tx) => {
    if (Array.isArray(productIds)) {
      await tx.collectionProduct.deleteMany({ where: { collectionId: id } });
      if (productIds.length > 0) {
        await tx.collectionProduct.createMany({
          data: productIds.map((productId, idx) => ({ collectionId: id, productId, sortOrder: idx })),
        });
      }
    }

    return tx.collection.update({
      where: { id },
      data: {
        ...(rest as any),
        ...(nextSlug ? { slug: nextSlug } : {}),
      },
      include: { products: true },
    });
  });
}

export async function addProductsToCollection(collectionId: string, productIds: string[]) {
  const collection = await prisma.collection.findUnique({ where: { id: collectionId } });
  if (!collection) {
    throw new AppError('Collection not found', 404);
  }

  await prisma.collectionProduct.createMany({
    data: productIds.map((productId) => ({ collectionId, productId })),
    skipDuplicates: true,
  });

  return prisma.collection.findUnique({
    where: { id: collectionId },
    include: { products: { include: { product: true } } },
  });
}

export async function removeProductFromCollection(collectionId: string, productId: string) {
  await prisma.collectionProduct.deleteMany({
    where: { collectionId, productId },
  });
  return { removed: true };
}
