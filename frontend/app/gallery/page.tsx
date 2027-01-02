import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { safeServerFetch } from '@/lib/api';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Product } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Explore our curated boutique lookbook and handcrafted fashion gallery.',
};

export default async function GalleryPage() {
  const res = await safeServerFetch<{ data: Product[] }>('/products?limit=24&sort=newest', 60);
  const products = res?.data ?? [];
  const maxSoldCount = products.reduce((max, item) => Math.max(max, item.soldCount ?? 0), 0);

  return (
    <div className="container-boutique py-12">
      <div className="pb-4">
        <SectionHeading
          eyebrow="Lookbook"
          title="Boutique"
          accent="Gallery"
          subtitle="Click any piece to view full details, sizes, and availability."
        />
      </div>

      {products.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => {
            const img = p.images?.[0];
            if (!img) return null;
            const isMostSelling = maxSoldCount > 0 && (p.soldCount ?? 0) === maxSoldCount;
            return (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className={`group relative aspect-[3/4] overflow-hidden rounded-xl border bg-alabaster ${
                  isMostSelling ? 'border-orange-400 ring-1 ring-orange-300/60' : 'border-sand'
                }`}
              >
                {isMostSelling && (
                  <span className="absolute left-3 top-3 z-10 rounded-md bg-orange-600 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm">
                    Trending
                  </span>
                )}
                <Image
                  src={img.url}
                  alt={img.altText || p.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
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
