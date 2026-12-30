import { Prisma } from '@prisma/client';
import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';
import { buildPaginationMeta, parsePagination } from '@/utils/pagination';
import {
  PAID_PAYMENT_STATUSES,
  VALID_ORDER_TRANSITIONS,
  type OrderStatus,
} from '@boutique/shared';

export async function listCustomerOrders(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query.page, query.limit || 10);
  const where: Prisma.OrderWhereInput = { userId };

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(page, limit, total) };
}

export async function getCustomerOrder(userId: string, orderNumber: string) {
  const order = await prisma.order.findFirst({
    where: { userId, orderNumber },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      payments: {
        select: {
          id: true,
          provider: true,
          status: true,
          amount: true,
          currency: true,
          createdAt: true,
        },
      },
    },
  });

  if (!order) {
    throw new AppError('Order not found', 404);
  }
  return order;
}

export async function listAdminOrders(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query.page, query.limit || 20);
  const where: Prisma.OrderWhereInput = {};

  if (query.status) {
    where.orderStatus = query.status as any;
  }
  if (query.paymentStatus) {
    where.paymentStatus = query.paymentStatus as any;
  }
  if (query.fromDate || query.toDate) {
    const from = query.fromDate ? new Date(`${String(query.fromDate)}T00:00:00.000Z`) : undefined;
    const to = query.toDate ? new Date(`${String(query.toDate)}T23:59:59.999Z`) : undefined;
    where.createdAt = {
      ...(from ? { gte: from } : {}),
      ...(to ? { lte: to } : {}),
    };
  }
  if (query.search) {
    const q = String(query.search).trim();
    where.OR = [
      { orderNumber: { contains: q, mode: 'insensitive' } },
      { trackingCode: { contains: q, mode: 'insensitive' } },
      { customerName: { contains: q, mode: 'insensitive' } },
      { customerPhone: { contains: q, mode: 'insensitive' } },
      { customerEmail: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
        payments: {
          select: {
            id: true,
            provider: true,
            status: true,
            razorpayOrderId: true,
            razorpayPaymentId: true,
          },
        },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(page, limit, total) };
}

export async function getAdminOrderById(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      statusHistory: {
        orderBy: { createdAt: 'asc' },
        include: { updatedBy: { select: { id: true, fullName: true, email: true } } },
      },
      payments: true,
      user: { select: { id: true, fullName: true, email: true, phone: true } },
    },
  });
  if (!order) {
    throw new AppError('Order not found', 404);
  }
  return order;
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  actorId: string,
  notes?: string,
  internalNotes?: string
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  const currentStatus = order.orderStatus as OrderStatus;
  if (currentStatus === newStatus) {
    if (internalNotes !== undefined) {
      return prisma.order.update({
        where: { id: orderId },
        data: { internalNotes },
        include: { items: true, statusHistory: { orderBy: { createdAt: 'asc' } } },
      });
    }
    throw new AppError(`Order is already in ${newStatus} status`, 400);
  }

  const allowedNext = VALID_ORDER_TRANSITIONS[currentStatus] || [];
  if (!allowedNext.includes(newStatus)) {
    throw new AppError(
      `Invalid status transition from ${currentStatus} to ${newStatus}`,
      400
    );
  }

  return prisma.$transaction(async (tx) => {
    // Release stock when a paid order is cancelled or returned
    const shouldRestock =
      (newStatus === 'CANCELLED' || newStatus === 'RETURNED') &&
      PAID_PAYMENT_STATUSES.includes(order.paymentStatus as any);

    if (shouldRestock) {
      for (const item of order.items) {
        const variant = await tx.productVariant.findUnique({ where: { id: item.variantId } });
        if (variant) {
          const updatedVariant = await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
          await tx.inventoryMovement.create({
            data: {
              variantId: item.variantId,
              type: newStatus === 'CANCELLED' ? 'ORDER_CANCEL_RELEASE' : 'RETURN_RESTOCK',
              quantityDelta: item.quantity,
              previousStock: variant.stock,
              newStock: updatedVariant.stock,
              reason: `Order ${order.orderNumber} ${newStatus.toLowerCase()}`,
              referenceId: order.id,
              performedById: actorId,
            },
          });
        }
        await tx.product.updateMany({
          where: { id: item.productId, soldCount: { gte: item.quantity } },
          data: { soldCount: { decrement: item.quantity } },
        });
      }
    }

    const updatedOrder = await tx.order.update({
      where: { id: orderId },
      data: {
        orderStatus: newStatus,
        ...(internalNotes !== undefined ? { internalNotes } : {}),
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        previousStatus: currentStatus,
        newStatus,
        updatedById: actorId,
        notes: notes ?? null,
      },
    });

    return updatedOrder;
  });
}
