import type { MetadataRoute } from 'next';
import { safeServerFetch } from '@/lib/api';
import type { Category, Collection, Product } from '@/types';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || 'https://boutique-puce-three.vercel.app'
  ).replace(/\/$/, '');

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/shop',
    '/new-arrivals',
    '/categories',
    '/collections',
    '/gallery',
    '/blog',
    '/faq',
    '/about',
    '/contact',
    '/policies/privacy-policy',
    '/policies/terms-and-conditions',
    '/policies/shipping-policy',
    '/policies/return-and-refund-policy',
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: 'weekly',
    priority: path === '' ? 1 : 0.7,
  }));

  const [catRes, colRes, prodRes] = await Promise.all([
    safeServerFetch<{ data: Category[] }>('/categories'),
    safeServerFetch<{ data: Collection[] }>('/collections'),
    safeServerFetch<{ data: Product[] }>('/products?limit=50'),
  ]);

  const catRoutes: MetadataRoute.Sitemap = (catRes?.data ?? []).map((c) => ({
    url: `${siteUrl}/categories/${c.slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const colRoutes: MetadataRoute.Sitemap = (colRes?.data ?? []).map((c) => ({
    url: `${siteUrl}/collections/${c.slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const prodRoutes: MetadataRoute.Sitemap = (prodRes?.data ?? []).map((p) => ({
    url: `${siteUrl}/products/${p.slug}`,
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  return [...staticRoutes, ...catRoutes, ...colRoutes, ...prodRoutes];
}
