import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';
import type { FaqBodyInput } from './faqs.validator';

export async function listPublicFaqs(target?: string) {
  return prisma.faq.findMany({
    where: {
      isPublished: true,
      ...(target ? { target } : {}),
    },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
}

export async function listAllFaqsAdmin() {
  return prisma.faq.findMany({
    orderBy: [{ target: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
}

export async function createFaq(input: FaqBodyInput) {
  return prisma.faq.create({
    data: {
      target: input.target,
      section: input.section,
      question: input.question,
      answer: input.answer,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    },
  });
}

export async function updateFaq(id: string, input: FaqBodyInput) {
  const existing = await prisma.faq.findUnique({ where: { id } });
  if (!existing) throw new AppError('FAQ not found', 404);
  return prisma.faq.update({
    where: { id },
    data: {
      target: input.target,
      section: input.section,
      question: input.question,
      answer: input.answer,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    },
  });
}

export async function deleteFaq(id: string) {
  const existing = await prisma.faq.findUnique({ where: { id } });
  if (!existing) throw new AppError('FAQ not found', 404);
  await prisma.faq.delete({ where: { id } });
  return { deleted: true };
}
