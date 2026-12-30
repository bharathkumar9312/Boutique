import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';
import type { ReviewBodyInput } from './reviews.validator';

export async function listPublicReviews() {
  return prisma.googleReview.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
}

export async function listAllReviewsAdmin() {
  return prisma.googleReview.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
}

export async function createReview(input: ReviewBodyInput) {
  return prisma.googleReview.create({
    data: {
      customerName: input.customerName,
      quote: input.quote,
      rating: input.rating,
      imageUrl: input.imageUrl || null,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    },
  });
}

export async function updateReview(id: string, input: ReviewBodyInput) {
  const existing = await prisma.googleReview.findUnique({ where: { id } });
  if (!existing) throw new AppError('Review not found', 404);
  return prisma.googleReview.update({
    where: { id },
    data: {
      customerName: input.customerName,
      quote: input.quote,
      rating: input.rating,
      imageUrl: input.imageUrl || null,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    },
  });
}

export async function deleteReview(id: string) {
  const existing = await prisma.googleReview.findUnique({ where: { id } });
  if (!existing) throw new AppError('Review not found', 404);
  await prisma.googleReview.delete({ where: { id } });
  return { deleted: true };
}
