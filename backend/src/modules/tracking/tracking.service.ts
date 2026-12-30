import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';

export async function trackCustomerOrder(userId: string, trackingCode: string) {
  const order = await prisma.order.findUnique({
    where: { trackingCode: trackingCode.trim().toUpperCase() },
    include: {
      items: {
        select: {
          id: true,
          productName: true,
          size: true,
          color: true,
          quantity: true,
          unitPrice: true,
          lineTotal: true,
          imageUrl: true,
        },
      },
      statusHistory: {
        orderBy: { createdAt: 'asc' },
        select: {
          previousStatus: true,
          newStatus: true,
          notes: true,
          createdAt: true,
        },
      },
    },
  });

  if (!order) {
    throw new AppError('No order found with this tracking code', 404);
  }

  if (order.userId !== userId) {
    throw new AppError('You do not have permission to view this order', 403);
  }

  return {
    orderNumber: order.orderNumber,
    trackingCode: order.trackingCode,
    orderDate: order.createdAt,
    lastUpdatedAt: order.updatedAt,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    totalAmount: order.totalAmount,
    shippingAddress: order.shippingAddress,
    items: order.items,
    statusTimeline: order.statusHistory,
  };
}
