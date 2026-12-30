'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Category } from '@/types';

const FALLBACK_CATEGORY_IMAGES: Record<string, string> = {
  sarees: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  kurtis: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
  dresses: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  accessories: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
};

const DEFAULT_FALLBACK =
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80';

export function CategoryCarousel({ categories }: { categories: Category[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!trackRef.current) return;
    const delta = direction === 'left' ? -340 : 340;
    trackRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  if (categories.length === 0) return null;

  return (
    <section className="border-t border-sand bg-alabaster py-16">
      <div className="container-boutique">
        <div className="border-b border-sand pb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Explore</p>
          <h2 className="mt-1 font-serif text-3xl font-medium text-espresso">
            Our Categories
          </h2>
        </div>

        <div className="relative mt-8">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label="Scroll categories left"
            className="absolute -left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-sand bg-white/95 p-2.5 text-espresso shadow-md transition-colors hover:border-espresso hover:bg-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            ref={trackRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth"
          >
            {categories.map((cat) => {
              const imgUrl =
                cat.imageUrl || FALLBACK_CATEGORY_IMAGES[cat.slug] || DEFAULT_FALLBACK;
              return (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="group w-64 shrink-0 snap-start overflow-hidden rounded-xl border border-sand bg-white sm:w-72"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-alabaster">
                    <Image
                      src={imgUrl}
                      alt={cat.name}
                      fill
                      sizes="288px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 text-center">
                    <h3 className="font-serif text-xl font-medium text-espresso group-hover:text-gold-dark">
                      {cat.name}
                    </h3>
                  </div>
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label="Scroll categories right"
            className="absolute -right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-sand bg-white/95 p-2.5 text-espresso shadow-md transition-colors hover:border-espresso hover:bg-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
