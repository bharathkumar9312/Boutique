import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { safeServerFetch } from '@/lib/api';
import { ProductCard } from '@/components/storefront/ProductCard';
import type { Collection, Product } from '@/types';
import type { PaginationMeta } from '@boutique/shared';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const colRes = await safeServerFetch<{ data: Collection }>(`/collections/${slug}`);
  const col = colRes?.data;
  if (!col) return { title: 'Collection' };

  return {
    title: col.seoTitle || col.name,
    description: col.seoDescription || col.description || `Explore ${col.name} collection.`,
    alternates: { canonical: `/collections/${col.slug}` },
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [colRes, productsRes] = await Promise.all([
    safeServerFetch<{ data: Collection }>(`/collections/${slug}`),
    safeServerFetch<{ data: Product[]; meta: PaginationMeta }>(`/products?collection=${slug}&limit=24`, 0),
  ]);

  if (!colRes?.data) {
    notFound();
  }

  const collection = colRes.data;
  const products = productsRes?.data ?? [];

  return (
    <div className="container-boutique py-12">
      <div className="border-b border-sand pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Collection</p>
        <h1 className="mt-1 font-serif text-4xl font-medium text-espresso">{collection.name}</h1>
        {collection.description && (
          <p className="mt-2 max-w-2xl text-sm text-stone">{collection.description}</p>
        )}
      </div>

      {products.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-8 border border-sand bg-white p-12 text-center text-sm text-stone">
          No products in this collection yet.
        </div>
      )}
    </div>
  );
}
