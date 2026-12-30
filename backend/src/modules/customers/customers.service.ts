import { Prisma } from '@prisma/client';
import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';
import { buildPaginationMeta, parsePagination } from '@/utils/pagination';
import { PAID_PAYMENT_STATUSES } from '@boutique/shared';

export async function listCustomers(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query.page, query.limit || 20);
  const where: Prisma.UserWhereInput = {
    role: { name: 'CUSTOMER' },
  };

  if (query.search) {
    const q = String(query.search).trim();
    where.OR = [
      { fullName: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        orders: {
          where: { paymentStatus: { in: [...PAID_PAYMENT_STATUSES] } },
          select: { totalAmount: true },
        },
        _count: { select: { orders: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const items = users.map((u) => ({
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    phone: u.phone,
    isActive: u.isActive,
    createdAt: u.createdAt,
    orderCount: u._count.orders,
    totalVerifiedSpend: u.orders.reduce((acc, o) => acc + Number(o.totalAmount), 0),
  }));

  return { items, meta: buildPaginationMeta(page, limit, total) };
}

export async function getCustomerDetails(customerId: string) {
  const customer = await prisma.user.findUnique({
    where: { id: customerId },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      addresses: true,
      orders: {
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      },
    },
  });

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  const totalVerifiedSpend = customer.orders
    .filter((o) => PAID_PAYMENT_STATUSES.includes(o.paymentStatus as any))
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);

  return { ...customer, totalVerifiedSpend };
}
