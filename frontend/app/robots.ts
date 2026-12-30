import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/shop', '/categories/', '/collections/', '/products/', '/policies/'],
        disallow: ['/admin/', '/api/', '/cart', '/checkout', '/account/', '/login', '/register'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
