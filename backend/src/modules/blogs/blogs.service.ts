import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';
import type { BlogBodyInput } from './blogs.validator';

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function ensureUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
  let candidate = baseSlug || 'blog-post';
  let counter = 1;
  while (true) {
    const existing = await prisma.blogPost.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${baseSlug}-${counter++}`;
  }
}

export async function listPublicBlogs() {
  return prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
  });
}

export async function getPublicBlogBySlug(slug: string) {
  const post = await prisma.blogPost.findFirst({
    where: { slug, isPublished: true },
  });
  if (!post) throw new AppError('Blog post not found', 404);
  return post;
}

export async function listAllBlogsAdmin() {
  return prisma.blogPost.findMany({
    orderBy: [{ createdAt: 'desc' }],
  });
}

export async function createBlog(input: BlogBodyInput) {
  const rawSlug = input.slug ? toSlug(input.slug) : toSlug(input.title);
  const slug = await ensureUniqueSlug(rawSlug);
  return prisma.blogPost.create({
    data: {
      title: input.title,
      slug,
      excerpt: input.excerpt || null,
      content: input.content,
      coverImageUrl: input.coverImageUrl || null,
      authorName: input.authorName,
      seoTitle: input.seoTitle || null,
      seoDescription: input.seoDescription || null,
      isPublished: input.isPublished,
    },
  });
}

export async function updateBlog(id: string, input: BlogBodyInput) {
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) throw new AppError('Blog post not found', 404);
  const rawSlug = input.slug ? toSlug(input.slug) : toSlug(input.title);
  const slug = await ensureUniqueSlug(rawSlug, id);
  return prisma.blogPost.update({
    where: { id },
    data: {
      title: input.title,
      slug,
      excerpt: input.excerpt || null,
      content: input.content,
      coverImageUrl: input.coverImageUrl || null,
      authorName: input.authorName,
      seoTitle: input.seoTitle || null,
      seoDescription: input.seoDescription || null,
      isPublished: input.isPublished,
    },
  });
}

export async function deleteBlog(id: string) {
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) throw new AppError('Blog post not found', 404);
  await prisma.blogPost.delete({ where: { id } });
  return { deleted: true };
}
