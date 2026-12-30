import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';
import { hashPassword } from '@/utils/crypto';
import type { RoleName } from '@prisma/client';

export async function listAdminUsers() {
  const users = await prisma.user.findMany({
    where: {
      role: { name: { in: ['ADMIN', 'SUPER_ADMIN', 'STAFF'] } },
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      role: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return users.map((u) => ({
    ...u,
    role: u.role.name,
  }));
}

export async function createAdminUser(input: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  role: Extract<RoleName, 'ADMIN' | 'STAFF' | 'SUPER_ADMIN'>;
}) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError('User with this email already exists', 409);
  }

  const role = await prisma.role.upsert({
    where: { name: input.role },
    update: {},
    create: { name: input.role },
  });

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      email: input.email,
      phone: input.phone ?? null,
      passwordHash,
      roleId: role.id,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      role: { select: { name: true } },
    },
  });

  return { ...user, role: user.role.name };
}

export async function toggleAdminUserStatus(userId: string, isActive: boolean, actorId: string) {
  if (userId === actorId && !isActive) {
    throw new AppError('You cannot deactivate your own account', 400);
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { isActive },
    select: {
      id: true,
      fullName: true,
      email: true,
      isActive: true,
      role: { select: { name: true } },
    },
  });

  if (!isActive) {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  return { ...updated, role: updated.role.name };
}
