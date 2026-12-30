import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';
import { slugify } from '@/utils/codes';

export async function listPublicCategories() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    include: {
      _count: {
        select: { products: { where: { isActive: true, isArchived: false } } },
      },
    },
  });
}

export async function listAdminCategories() {
  return prisma.category.findMany({
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      _count: {
        select: { products: true },
      },
    },
  });
}

export async function getCategoryBySlug(slug: string) {
  const category = await prisma.category.findUnique({
    where: { slug },
  });
  if (!category || !category.isActive) {
    throw new AppError('Category not found', 404);
  }
  return category;
}

export async function createCategory(data: {
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  imagePublicId?: string;
  bannerImageUrl?: string;
  seoTitle?: string;
  seoDescription?: string;
  isActive?: boolean;
  displayOrder?: number;
}) {
  const slug = data.slug ? slugify(data.slug) : slugify(data.name);
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) {
    throw new AppError('A category with this slug already exists', 409);
  }

  return prisma.category.create({
    data: {
      ...data,
      imageUrl: data.imageUrl || null,
      bannerImageUrl: data.bannerImageUrl || null,
      slug,
    },
  });
}

export async function updateCategory(id: string, data: Record<string, unknown>) {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Category not found', 404);
  }

  const nextSlug = typeof data.slug === 'string' && data.slug ? slugify(data.slug) : undefined;
  const payload: Record<string, unknown> = { ...(data as any) };
  if ('imageUrl' in payload) payload.imageUrl = payload.imageUrl || null;
  if ('bannerImageUrl' in payload) payload.bannerImageUrl = payload.bannerImageUrl || null;
  return prisma.category.update({
    where: { id },
    data: {
      ...(payload as any),
      ...(nextSlug ? { slug: nextSlug } : {}),
    },
  });
}

export async function deleteCategory(id: string, reassignToCategoryId?: string) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  const activeProductsCount = await prisma.product.count({
    where: { categoryId: id, isArchived: false },
  });

  if (activeProductsCount > 0) {
    if (!reassignToCategoryId) {
      throw new AppError(
        `Cannot delete category with ${activeProductsCount} active product(s). Reassign products first.`,
        400
      );
    }
    if (reassignToCategoryId === id) {
      throw new AppError('Target reassignment category must be different', 400);
    }

    await prisma.$transaction([
      prisma.product.updateMany({
        where: { categoryId: id },
        data: { categoryId: reassignToCategoryId },
      }),
      prisma.category.delete({ where: { id } }),
    ]);
    return { deleted: true, reassigned: activeProductsCount };
  }

  await prisma.category.delete({ where: { id } });
  return { deleted: true, reassigned: 0 };
}
