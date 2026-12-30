import Link from 'next/link';
import { safeServerFetch } from '@/lib/api';
import { TrackOrderClient } from '@/components/storefront/TrackOrderClient';
import { ProductCard } from '@/components/storefront/ProductCard';
import type { Product } from '@/types';

export default async function TrackOrderPage() {
  const trendingRes = await safeServerFetch<{ data: Product[] }>('/products/trending?limit=4', 60);
  const trendingProducts = trendingRes?.data ?? [];

  return (
    <div>
      <TrackOrderClient />

      {trendingProducts.length > 0 && (
        <section className="container-boutique border-t border-sand py-12">
          <div className="flex items-end justify-between border-b border-sand pb-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Most Loved</p>
              <h2 className="mt-1 font-serif text-3xl font-medium text-espresso">
                Top Trending Products
              </h2>
            </div>
            <Link
              href="/shop?sort=best_selling"
              className="text-xs font-medium uppercase tracking-widest text-espresso hover:text-gold"
            >
              View All
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {trendingProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
