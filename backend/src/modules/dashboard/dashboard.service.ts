import { prisma } from '@/config/prisma';
import { PAID_PAYMENT_STATUSES } from '@boutique/shared';

export async function getDashboardOverview() {
  const [
    totalOrders,
    revenueAgg,
    statusCounts,
    totalCustomers,
    totalProducts,
    variants,
    recentOrders,
    recentCustomers,
    bestSellingProducts,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({
      where: { paymentStatus: { in: [...PAID_PAYMENT_STATUSES] } },
      _sum: { totalAmount: true },
    }),
    prisma.order.groupBy({
      by: ['orderStatus'],
      _count: { _all: true },
    }),
    prisma.user.count({ where: { role: { name: 'CUSTOMER' } } }),
    prisma.product.count({ where: { isArchived: false } }),
    prisma.productVariant.findMany({
      where: { isActive: true, product: { isArchived: false } },
      select: {
        stock: true,
        product: { select: { lowStockThreshold: true } },
      },
    }),
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        orderNumber: true,
        trackingCode: true,
        customerName: true,
        totalAmount: true,
        orderStatus: true,
        paymentStatus: true,
        createdAt: true,
      },
    }),
    prisma.user.findMany({
      where: { role: { name: 'CUSTOMER' } },
      take: 6,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        createdAt: true,
      },
    }),
    prisma.product.findMany({
      where: { isArchived: false, soldCount: { gt: 0 } },
      take: 5,
      orderBy: { soldCount: 'desc' },
      select: {
        id: true,
        name: true,
        sku: true,
        slug: true,
        price: true,
        offerPrice: true,
        soldCount: true,
      },
    }),
  ]);

  const statusMap: Record<string, number> = {};
  for (const row of statusCounts) {
    statusMap[row.orderStatus] = row._count._all;
  }

  const lowStockProducts = variants.filter(
    (v) => v.stock <= v.product.lowStockThreshold
  ).length;

  // Compute last 7 days revenue trend from paid orders
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const recentPaidOrders = await prisma.order.findMany({
    where: {
      createdAt: { gte: sevenDaysAgo },
      paymentStatus: { in: [...PAID_PAYMENT_STATUSES] },
    },
    select: { createdAt: true, totalAmount: true },
  });

  const revenueByDate: Record<string, number> = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo);
    d.setDate(sevenDaysAgo.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    revenueByDate[key] = 0;
  }

  for (const ord of recentPaidOrders) {
    const key = ord.createdAt.toISOString().slice(0, 10);
    if (revenueByDate[key] !== undefined) {
      revenueByDate[key] += Number(ord.totalAmount);
    }
  }

  const revenueTrend = Object.entries(revenueByDate).map(([date, revenue]) => ({
    date,
    revenue: Number(revenue.toFixed(2)),
  }));

  return {
    metrics: {
      totalOrders,
      totalRevenue: Number(revenueAgg._sum.totalAmount ?? 0),
      pendingOrders: statusMap.PENDING ?? 0,
      confirmedOrders: statusMap.CONFIRMED ?? 0,
      preparingOrders: statusMap.PREPARING ?? 0,
      shippedOrders: statusMap.SHIPPED ?? 0,
      outForDeliveryOrders: statusMap.OUT_FOR_DELIVERY ?? 0,
      deliveredOrders: statusMap.DELIVERED ?? 0,
      cancelledOrders: statusMap.CANCELLED ?? 0,
      totalCustomers,
      totalProducts,
      lowStockProducts,
    },
    statusBreakdown: statusMap,
    revenueTrend,
    recentOrders,
    recentCustomers,
    bestSellingProducts,
  };
}
