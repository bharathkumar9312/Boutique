import Link from 'next/link';
import { safeServerFetch } from '@/lib/api';
import { TrackOrderClient } from '@/components/storefront/TrackOrderClient';
import { ProductCard } from '@/components/storefront/ProductCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Product } from '@/types';

export default async function TrackOrderPage() {
  const trendingRes = await safeServerFetch<{ data: Product[] }>('/products/trending?limit=4', 60);
  const trendingProducts = trendingRes?.data ?? [];

  return (
    <div>
      <TrackOrderClient />

      {trendingProducts.length > 0 && (
        <section className="container-boutique border-t border-sand py-12">
          <SectionHeading
            eyebrow="Most Loved"
            title="Top Trending"
            accent="Products"
            actionHref="/shop?sort=best_selling"
            actionLabel="View All"
          />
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
