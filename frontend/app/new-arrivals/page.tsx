import type { Metadata } from 'next';
import Link from 'next/link';
import { safeServerFetch } from '@/lib/api';
import { ProductCard } from '@/components/storefront/ProductCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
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
      <div className="pb-4">
        <SectionHeading
          eyebrow="Just In"
          title="New"
          accent="Arrivals"
          subtitle="Freshly curated pieces added to our boutique collection."
        />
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
