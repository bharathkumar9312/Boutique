import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { safeServerFetch } from '@/lib/api';
import type { Category } from '@/types';

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  sarees: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  kurtis: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
  dresses: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  accessories: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
};

export const metadata: Metadata = {
  title: 'Categories',
  description: 'Explore all boutique fashion categories including sarees, kurtis, dresses, and accessories.',
  alternates: { canonical: '/categories' },
};

export default async function CategoriesIndexPage() {
  const res = await safeServerFetch<{ data: Category[] }>('/categories');
  const categories = res?.data ?? [];

  return (
    <div className="container-boutique py-12">
      <div className="border-b border-sand pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Curated</p>
        <h1 className="mt-1 font-serif text-4xl font-medium text-espresso">Shop by Category</h1>
      </div>

      {categories.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => {
            const catImg =
              cat.imageUrl ||
              CATEGORY_FALLBACK_IMAGES[cat.slug] ||
              'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80';
            return (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group overflow-hidden rounded-xl border border-sand bg-white transition-all hover:border-espresso hover:shadow-md"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-alabaster">
                  <Image
                    src={catImg}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <h2 className="font-serif text-2xl font-medium text-espresso group-hover:text-gold-dark">
                    {cat.name}
                  </h2>
                  <p className="mt-2 text-sm text-stone">
                    {cat.description || `Explore our ${cat.name.toLowerCase()} collection.`}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-espresso">
                    Shop {cat.name} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 border border-sand bg-white p-12 text-center text-sm text-stone">
          Categories will appear here once published.
        </div>
      )}
    </div>
  );
}
