import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';
import { buildPaginationMeta, parsePagination } from '@/utils/pagination';

export async function getInventoryOverview(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query.page, query.limit || 25);

  const variants = await prisma.productVariant.findMany({
    where: {
      isActive: true,
      product: { isArchived: false },
      ...(query.search
        ? {
            OR: [
              { variantSku: { contains: String(query.search), mode: 'insensitive' } },
              { product: { name: { contains: String(query.search), mode: 'insensitive' } } },
              { product: { sku: { contains: String(query.search), mode: 'insensitive' } } },
            ],
          }
        : {}),
    },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
          lowStockThreshold: true,
          category: { select: { name: true } },
        },
      },
    },
    orderBy: [{ stock: 'asc' }, { updatedAt: 'desc' }],
  });

  const totalAvailableUnits = variants.reduce((sum, v) => sum + v.stock, 0);
  const lowStockItems = variants.filter((v) => v.stock > 0 && v.stock <= v.product.lowStockThreshold);
  const outOfStockItems = variants.filter((v) => v.stock === 0);

  let filtered = variants;
  if (query.filter === 'low_stock') {
    filtered = lowStockItems;
  } else if (query.filter === 'out_of_stock') {
    filtered = outOfStockItems;
  }

  const paged = filtered.slice(skip, skip + limit);
  const totalProducts = await prisma.product.count({ where: { isArchived: false } });

  return {
    summary: {
      totalProducts,
      totalVariants: variants.length,
      totalAvailableUnits,
      lowStockCount: lowStockItems.length,
      outOfStockCount: outOfStockItems.length,
    },
    items: paged,
    meta: buildPaginationMeta(page, limit, filtered.length),
  };
}

export async function adjustVariantStock(
  variantId: string,
  quantityDelta: number,
  reason: string,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const variant = await tx.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) {
      throw new AppError('Product variant not found', 404);
    }

    const newStock = variant.stock + quantityDelta;
    if (newStock < 0) {
      throw new AppError(`Cannot reduce stock below 0 (current stock: ${variant.stock})`, 400);
    }

    const updated = await tx.productVariant.update({
      where: { id: variantId },
      data: { stock: newStock },
    });

    await tx.inventoryMovement.create({
      data: {
        variantId,
        type: 'ADMIN_ADJUSTMENT',
        quantityDelta,
        previousStock: variant.stock,
        newStock,
        reason,
        performedById: actorId,
      },
    });

    return updated;
  });
}

export async function listInventoryMovements(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query.page, query.limit || 25);
  const where = query.variantId ? { variantId: String(query.variantId) } : {};

  const [items, total] = await Promise.all([
    prisma.inventoryMovement.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        variant: {
          include: {
            product: { select: { name: true, sku: true } },
          },
        },
        performedBy: { select: { fullName: true, email: true } },
      },
    }),
    prisma.inventoryMovement.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(page, limit, total) };
}
