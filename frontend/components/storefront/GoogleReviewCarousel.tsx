'use client';

import React from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';

export interface GoogleReviewItem {
  name: string;
  image: string;
  quote: string;
  rating: number;
}

export function GoogleReviewCarousel({ reviews }: { reviews: GoogleReviewItem[] }) {
  if (reviews.length === 0) return null;

  // Duplicate list for seamless infinite marquee loop
  const looped = [...reviews, ...reviews];

  return (
    <section className="border-t border-sand bg-alabaster/60 py-16 lg:py-20">
      <div className="container-boutique mb-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-sand bg-white px-3.5 py-1 shadow-xs">
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.225 1.16-3.24 0-5.985-2.19-6.965-5.13H1.03v3.14C3.045 21.17 7.21 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.035 14.02A7.18 7.18 0 0 1 4.655 12c0-.7.13-1.38.38-2.02V6.84H1.03A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.03 5.16l4.005-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.075 1.19 15.3 0 12 0 7.21 0 3.045 2.83 1.03 6.84l4.005 3.14C6.015 6.94 8.76 4.75 12 4.75Z"
            />
          </svg>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
            Google Reviews
          </span>
        </div>
        <h2 className="mt-3 font-serif text-4xl font-normal text-espresso sm:text-5xl">
          What Our <span className="italic text-gold">Customers Say</span>
        </h2>
        <div className="mt-4 flex items-center justify-center gap-3">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold/60" />
          <span className="h-2 w-2 rotate-45 bg-gold" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold/60" />
        </div>
      </div>

      <div className="container-boutique">
        <div
          className="pause-on-hover relative overflow-hidden"
          style={{
            maskImage:
              'linear-gradient(to right, transparent, black 2%, black 98%, transparent)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 2%, black 98%, transparent)',
          }}
        >
          <div className="animate-marquee flex w-max gap-4 py-1 sm:gap-6">
            {looped.map((item, idx) => (
              <article
                key={`${item.name}-${idx}`}
                className="flex w-[272px] shrink-0 flex-col gap-3 rounded-xl border border-sand bg-white p-3.5 shadow-sm sm:w-[490px] sm:flex-row sm:items-stretch sm:gap-5 sm:p-5"
              >
                <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-lg bg-alabaster sm:h-auto sm:min-h-[200px] sm:w-44">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 272px, 180px"
                    className="object-cover object-top"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between py-0.5 sm:py-1">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-lg font-semibold text-espresso sm:text-xl">
                        {item.name}
                      </h3>
                      <span className="text-[9px] font-medium uppercase tracking-wider text-stone sm:text-[10px]">
                        Google Review
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-4 text-xs leading-relaxed text-charcoal sm:mt-2.5 sm:line-clamp-none sm:text-sm">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div
                    className="mt-3 flex items-center gap-1 sm:mt-4"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
                          starIdx < item.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-stone/25 text-stone/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
