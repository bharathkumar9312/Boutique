'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function ScrollRevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (pathname.startsWith('/admin')) return;

    let observer: IntersectionObserver | null = null;
    const timer = window.setTimeout(() => {
      const mainEl = document.querySelector('main');
      if (!mainEl) return;

      const imgs = Array.from(mainEl.querySelectorAll('img'));
      const viewportHeight = window.innerHeight || 800;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const el = entry.target as HTMLElement;
              el.setAttribute('data-scroll-reveal', 'visible');
              observer?.unobserve(el);
            }
          }
        },
        {
          rootMargin: '0px 0px -30px 0px',
          threshold: 0.08,
        }
      );

      imgs.forEach((img) => {
        if (img.getAttribute('fetchpriority') === 'high' || img.dataset.noReveal === 'true') {
          return;
        }
        const rect = img.getBoundingClientRect();
        // Leave already-visible images untouched so SSR hydration never mismatches
        if (rect.top < viewportHeight * 0.95) {
          return;
        }
        img.setAttribute('data-scroll-reveal', 'hidden');
        observer?.observe(img);
      });
    }, 350);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [pathname]);

  return null;
}
