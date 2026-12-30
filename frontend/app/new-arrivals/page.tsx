import type { Metadata } from 'next';
import Link from 'next/link';
import { safeServerFetch } from '@/lib/api';
import { ProductCard } from '@/components/storefront/ProductCard';
import { buttonClassName } from '@/components/ui/Button';
import type { Product } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'New Arrivals',
  description: 'Explore our latest handcrafted sarees, kurtis, dresses, and new boutique arrivals.',
  alternates: { canonical: '/new-arrivals' },
};

export default async function NewArrivalsPage() {
  const res = await safeServerFetch<{ data: Product[] }>('/products?newArrival=true&limit=24', 0);
  const products = res?.data ?? [];

  return (
    <div className="container-boutique py-12">
      <div className="border-b border-sand pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Just In</p>
        <h1 className="mt-1 font-serif text-4xl font-medium text-espresso">
          New Arrivals
        </h1>
        <p className="mt-2 text-sm text-stone">
          Freshly curated pieces added to our boutique collection.
        </p>
      </div>

      {products.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-xl border border-sand bg-white p-12 text-center">
          <p className="text-sm text-stone">
            No products are marked as New Arrivals yet.
          </p>
          <Link
            href="/shop"
            className={buttonClassName({ variant: 'primary', size: 'md', className: 'mt-5' })}
          >
            Browse All Products
          </Link>
        </div>
      )}
    </div>
  );
}
