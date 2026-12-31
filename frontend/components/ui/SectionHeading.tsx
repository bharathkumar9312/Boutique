import React from 'react';
import Link from 'next/link';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  accent?: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  subtitle,
  actionHref,
  actionLabel,
}: SectionHeadingProps) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-3">
        <span className="h-px w-8 bg-gold/60 sm:w-12" />
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold-dark">
          {eyebrow}
        </p>
        <span className="h-px w-8 bg-gold/60 sm:w-12" />
      </div>

      <h2 className="mt-2 font-serif text-4xl font-normal text-espresso sm:text-5xl">
        {title}{' '}
        {accent && <span className="italic text-gold">{accent}</span>}
      </h2>

      {subtitle && (
        <p className="mt-2 text-sm text-stone">{subtitle}</p>
      )}

      <div className="mt-4 flex items-center justify-center gap-3">
        <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold/60" />
        <span className="h-2 w-2 rotate-45 bg-gold" />
        <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold/60" />
      </div>

      {actionHref && actionLabel && (
        <div className="mt-3 flex justify-center sm:justify-end">
          <Link
            href={actionHref}
            className="text-xs font-medium uppercase tracking-widest text-espresso hover:text-gold"
          >
            {actionLabel}
          </Link>
        </div>
      )}
    </div>
  );
}
