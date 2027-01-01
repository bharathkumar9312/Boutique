import { prisma } from '@/config/prisma';
import { env } from '@/config/env';
import { AppError } from '@/utils/AppError';
import { generateRandomToken, hashPassword, hashToken, verifyPassword } from '@/utils/crypto';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '@/utils/jwt';
import { sendPasswordResetEmail } from '@/utils/mailer';
import type { AuthUser, UserRole } from '@boutique/shared';

function getRefreshExpiryDate(): Date {
  const days = parseInt(env.JWT_REFRESH_EXPIRES_IN, 10) || 7;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function issueTokensForUser(user: {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: { name: UserRole };
}) {
  const jti = generateRandomToken(16);
  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role.name,
  });
  const refreshToken = signRefreshToken({
    sub: user.id,
    jti,
  });

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: getRefreshExpiryDate(),
    },
  });

  const authUser: AuthUser = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role.name,
  };

  return { accessToken, refreshToken, user: authUser };
}

export async function registerCustomer(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const customerRole = await prisma.role.upsert({
    where: { name: 'CUSTOMER' },
    update: {},
    create: { name: 'CUSTOMER', description: 'Storefront customer account' },
  });

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      passwordHash,
      roleId: customerRole.id,
    },
    include: { role: true },
  });

  return issueTokensForUser(user);
}

export async function loginCustomer(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { role: true },
  });

  if (!user || !user.isActive) {
    throw new AppError('Please check login email or password', 401);
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError('Please check login email or password', 401);
  }

  if (user.role.name !== 'CUSTOMER') {
    throw new AppError('Please check login email or password', 401);
  }

  return issueTokensForUser(user);
}

export async function loginAdmin(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { role: true },
  });

  if (!user || !user.isActive) {
    throw new AppError('Invalid credentials', 401);
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(user.role.name)) {
    throw new AppError('Admin access denied', 403);
  }

  return issueTokensForUser(user);
}

export async function rotateRefreshToken(rawRefreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const tokenHash = hashToken(rawRefreshToken);
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: { include: { role: true } } },
  });

  if (!stored || stored.revokedAt || stored.expiresAt < new Date() || !stored.user.isActive) {
    if (stored && stored.revokedAt) {
      // Possible token reuse detected: revoke all user tokens
      await prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    throw new AppError('Refresh token is invalid or revoked', 401);
  }

  const jti = generateRandomToken(16);
  const newAccessToken = signAccessToken({
    sub: stored.user.id,
    email: stored.user.email,
    role: stored.user.role.name,
  });
  const newRefreshToken = signRefreshToken({
    sub: stored.user.id,
    jti,
  });
  const newTokenHash = hashToken(newRefreshToken);

  await prisma.$transaction([
    prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date(), replacedBy: newTokenHash },
    }),
    prisma.refreshToken.create({
      data: {
        userId: stored.user.id,
        tokenHash: newTokenHash,
        expiresAt: getRefreshExpiryDate(),
      },
    }),
  ]);

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user: {
      id: stored.user.id,
      fullName: stored.user.fullName,
      email: stored.user.email,
      phone: stored.user.phone,
      role: stored.user.role.name,
    } satisfies AuthUser,
  };
}

export async function logoutSession(rawRefreshToken?: string) {
  if (!rawRefreshToken) return;
  const tokenHash = hashToken(rawRefreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    return { sent: true };
  }

  const rawToken = generateRandomToken(32);
  const expiresAt = new Date(Date.now() + env.PASSWORD_RESET_EXPIRES_MINUTES * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(rawToken),
      expiresAt,
    },
  });

  const siteSettings = await prisma.websiteSetting.findFirst();
  const smtpUser = siteSettings?.smtpUser || env.SMTP_USER;
  const smtpAppPassword = siteSettings?.smtpAppPassword || env.SMTP_APP_PASSWORD;

  if (smtpUser && smtpAppPassword) {
    const resetUrl = `${env.APP_URL.replace(/\/$/, '')}/forgot-password?token=${encodeURIComponent(rawToken)}`;
    try {
      await sendPasswordResetEmail({
        smtpUser,
        smtpAppPassword,
        toEmail: user.email,
        brandName: siteSettings?.brandName || 'Your Shop Name',
        logoUrl: siteSettings?.logoUrl,
        resetUrl,
      });
      return { sent: true, emailSent: true };
    } catch (err) {
      console.error('Password reset email failed:', err);
      throw new AppError(
        'Unable to send reset email right now. Please verify your Shop Email Settings.',
        502
      );
    }
  }

  return {
    sent: true,
    emailSent: false,
    ...(env.NODE_ENV !== 'production' ? { devResetToken: rawToken } : {}),
  };
}

export async function resetPassword(rawToken: string, newPassword: string) {
  const tokenHash = hashToken(rawToken);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new AppError('Password reset token is invalid or expired', 400);
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.refreshToken.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  return { reset: true };
}

export async function getCurrentUser(userId: string): Promise<AuthUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { role: true },
  });
  if (!user || !user.isActive) {
    throw new AppError('User not found', 404);
  }
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role.name,
  };
}
