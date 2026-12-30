import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';

export async function listUserAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
}

export async function createAddress(userId: string, data: Record<string, unknown> & { isDefault?: boolean }) {
  return prisma.$transaction(async (tx) => {
    if (data.isDefault) {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        ...(data as any),
        userId,
      },
    });
  });
}

export async function updateAddress(
  userId: string,
  addressId: string,
  data: Record<string, unknown> & { isDefault?: boolean }
) {
  const existing = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!existing) {
    throw new AppError('Address not found', 404);
  }

  return prisma.$transaction(async (tx) => {
    if (data.isDefault) {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }
    return tx.address.update({
      where: { id: addressId },
      data: data as any,
    });
  });
}

export async function deleteAddress(userId: string, addressId: string) {
  const existing = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!existing) {
    throw new AppError('Address not found', 404);
  }
  await prisma.address.delete({ where: { id: addressId } });
  return { deleted: true };
}
