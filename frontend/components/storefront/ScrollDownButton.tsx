'use client';

import { ArrowDown } from 'lucide-react';

export function ScrollDownButton({ targetId = 'categories' }: { targetId?: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }}
      aria-label="Scroll down"
      className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-[10px] uppercase tracking-[0.25em] text-ivory/85 hover:text-ivory"
    >
      <span>Scroll</span>
      <ArrowDown className="h-3.5 w-3.5" />
    </button>
  );
}
