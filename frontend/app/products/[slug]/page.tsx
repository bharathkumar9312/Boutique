import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { safeServerFetch } from '@/lib/api';
import { ProductDetailClient } from '@/components/storefront/ProductDetailClient';
import { ProductCard } from '@/components/storefront/ProductCard';
import { FaqAccordion, type FaqItem } from '@/components/storefront/FaqAccordion';
import type { Product, WebsiteSettings } from '@/types';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await safeServerFetch<{ data: { product: Product } }>(`/products/${slug}`, 15);
  const product = res?.data?.product;
  if (!product) return { title: 'Product' };

  const primary = product.images?.[0];
  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.description.slice(0, 155),
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      url: `/products/${product.slug}`,
      title: product.seoTitle || product.name,
      description: product.seoDescription || product.description.slice(0, 155),
      images: primary
        ? [{ url: primary.url, alt: primary.altText || product.name }]
        : [{ url: '/og-banner.jpg', alt: product.name }],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [res, settingsRes] = await Promise.all([
    safeServerFetch<{ data: { product: Product; related: Product[] } }>(`/products/${slug}`, 15),
    safeServerFetch<{ data: WebsiteSettings }>('/settings'),
  ]);

  if (!res?.data?.product) {
    notFound();
  }

  const { product, related } = res.data;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const effectivePrice =
    product.offerPrice != null && Number(product.offerPrice) < Number(product.price)
      ? Number(product.offerPrice)
      : Number(product.price);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          ...(product.category
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: product.category.name,
                  item: `${siteUrl}/categories/${product.category.slug}`,
                },
              ]
            : []),
          {
            '@type': 'ListItem',
            position: product.category ? 3 : 2,
            name: product.name,
            item: `${siteUrl}/products/${product.slug}`,
          },
        ],
      },
      {
        '@type': 'Product',
        name: product.name,
        sku: product.sku,
        description: product.description,
        image: product.images.map((i) => i.url),
        offers: {
          '@type': 'Offer',
          url: `${siteUrl}/products/${product.slug}`,
          priceCurrency: 'INR',
          price: effectivePrice,
          availability:
            totalStock > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
        },
      },
    ],
  };

  const productFaqs: FaqItem[] = [
    {
      question: 'How do I pick the right size and fit?',
      answer:
        'Select from the available sizes shown above. For a relaxed everyday fit, choose your usual size; if you prefer custom measurements or minor alterations, tap "For customisation" above to message us directly on WhatsApp.',
    },
    {
      question: 'What is the fabric and material quality?',
      answer:
        'Our garments are crafted from carefully sourced breathable cottons, handloom silks, and soft artisan blends designed for all-day comfort and graceful drape. Please refer to the product description above for piece-specific weave details.',
    },
    {
      question: 'How should I wash and care for this piece?',
      answer:
        'Dry clean is recommended for silk, zari, and embroidered pieces to preserve sheen and colour. For cotton and everyday kurtis, gently hand-wash separately in cold water with mild detergent and dry in shade.',
    },
    {
      question: 'Can I request customisation or blouse stitching?',
      answer:
        'Yes! Custom length, sleeve styling, or matching blouse stitching can be arranged on request. Use the WhatsApp customisation button above before or right after placing your order.',
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <div className="container-boutique py-10">
        {product.category && (
          <div className="mb-8">
            <Link
              href={`/categories/${product.category.slug}`}
              className="text-xs font-medium uppercase tracking-[0.2em] text-gold-dark hover:text-espresso"
            >
              {product.category.name}
            </Link>
          </div>
        )}

        <ProductDetailClient
          product={product}
          whatsappNumber={settingsRes?.data?.whatsappNumber || '919345733128'}
        />

        <section className="mt-16 border-t border-sand pt-12">
          <div className="max-w-3xl">
            <h2 className="font-serif text-2xl font-medium text-espresso sm:text-3xl">
              Size, Fabric &amp; Care FAQs
            </h2>
            <div className="mt-6">
              <FaqAccordion items={productFaqs} defaultOpenIndex={0} />
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-20 border-t border-sand pt-12">
            <h2 className="font-serif text-3xl font-medium text-espresso">
              Related Products
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
