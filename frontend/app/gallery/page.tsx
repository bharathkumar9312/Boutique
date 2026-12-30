import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { safeServerFetch } from '@/lib/api';
import type { Product } from '@/types';

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Explore our curated boutique lookbook and handcrafted fashion gallery.',
};

export default async function GalleryPage() {
  const res = await safeServerFetch<{ data: Product[] }>('/products?limit=24&sort=newest', 60);
  const products = res?.data ?? [];

  return (
    <div className="container-boutique py-12">
      <div className="border-b border-sand pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Lookbook</p>
        <h1 className="mt-1 font-serif text-4xl font-medium text-espresso">Boutique Gallery</h1>
        <p className="mt-2 text-sm text-stone">
          Click any piece to view full details, sizes, and availability.
        </p>
      </div>

      {products.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => {
            const img = p.images?.[0];
            if (!img) return null;
            return (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-sand bg-alabaster"
              >
                <Image
                  src={img.url}
                  alt={img.altText || p.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/80 to-transparent p-3 text-ivory opacity-0 transition-opacity group-hover:opacity-100">
                  <p className="font-serif text-base">{p.name}</p>
                  <p className="text-[10px] uppercase tracking-wider text-sand">
                    {p.category?.name}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 border border-sand bg-white p-12 text-center text-sm text-stone">
          Gallery images will appear here automatically once products are added in the Admin Dashboard.
        </div>
      )}
    </div>
  );
}
