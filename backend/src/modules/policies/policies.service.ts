import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';

export async function listPolicies() {
  return prisma.policy.findMany({
    orderBy: { title: 'asc' },
  });
}

export async function getPolicyBySlug(slug: string) {
  const policy = await prisma.policy.findUnique({ where: { slug } });
  if (!policy || !policy.isPublished) {
    throw new AppError('Policy page not found', 404);
  }
  return policy;
}

export async function upsertPolicy(
  slug: string,
  data: { title: string; content: string; isPublished?: boolean }
) {
  return prisma.policy.upsert({
    where: { slug },
    update: data,
    create: { slug, ...data },
  });
}
