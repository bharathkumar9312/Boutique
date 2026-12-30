import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { safeServerFetch } from '@/lib/api';
import { ProductCard } from '@/components/storefront/ProductCard';
import { ShopFilters } from '@/components/storefront/ShopFilters';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { buttonClassName } from '@/components/ui/Button';
import type { Category, Collection, Product } from '@/types';
import type { PaginationMeta } from '@boutique/shared';

export const metadata: Metadata = {
  title: 'Collections',
  description: 'Explore our curated boutique collections and browse all products.',
  alternates: { canonical: '/collections' },
};

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === 'string' && v) query.set(k, v);
  }
  if (!query.has('limit')) query.set('limit', '12');

  const [colRes, productsRes, categoriesRes] = await Promise.all([
    safeServerFetch<{ data: Collection[] }>('/collections'),
    safeServerFetch<{ data: Product[]; meta: PaginationMeta }>(`/products?${query.toString()}`, 0),
    safeServerFetch<{ data: Category[] }>('/categories'),
  ]);

  const collections = colRes?.data ?? [];
  const products = productsRes?.data ?? [];
  const meta = productsRes?.meta ?? { page: 1, limit: 12, total: 0, totalPages: 1 };
  const categories = categoriesRes?.data ?? [];

  function pageHref(targetPage: number) {
    const next = new URLSearchParams(query.toString());
    next.set('page', String(targetPage));
    return `/collections?${next.toString()}`;
  }

  return (
    <div className="container-boutique py-12">
      <div className="pb-4">
        <SectionHeading
          eyebrow="Seasonal Edits"
          title="Our"
          accent="Collections"
          subtitle={`Browse our seasonal collections and explore all ${meta.total} available boutique pieces.`}
        />
      </div>

      {collections.length > 0 && (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {collections.map((col) => (
            <Link
              key={col.id}
              href={`/collections/${col.slug}`}
              className="group border border-sand bg-white p-8 transition-colors hover:border-espresso"
            >
              <h2 className="font-serif text-2xl font-medium text-espresso group-hover:text-gold-dark">
                {col.name}
              </h2>
              {col.description && (
                <p className="mt-2 text-sm text-stone">{col.description}</p>
              )}
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-espresso">
                View Collection <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      )}

      {/* All Products Section */}
      <div className="mt-12 grid gap-8 lg:grid-cols-4">
        <aside className="lg:col-span-1">
          <ShopFilters categories={categories} basePath="/collections" />
        </aside>

        <div className="lg:col-span-3">
          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="border border-sand bg-white p-12 text-center">
              <p className="font-serif text-2xl text-espresso">No products found</p>
              <p className="mt-2 text-sm text-stone">
                Products added in the Admin Dashboard will appear here automatically.
              </p>
            </div>
          )}

          {meta.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              {meta.page > 1 && (
                <Link
                  href={pageHref(meta.page - 1)}
                  className={buttonClassName({ variant: 'outline', size: 'sm' })}
                >
                  Previous
                </Link>
              )}
              <span className="px-4 text-xs text-stone">
                Page {meta.page} of {meta.totalPages}
              </span>
              {meta.page < meta.totalPages && (
                <Link
                  href={pageHref(meta.page + 1)}
                  className={buttonClassName({ variant: 'outline', size: 'sm' })}
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
