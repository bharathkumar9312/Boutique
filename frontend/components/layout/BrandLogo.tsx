import React from 'react';

interface BrandLogoProps {
  brandName: string;
  logoUrl?: string | null;
  hideNameOnMobile?: boolean;
}

export function BrandLogo({ brandName, logoUrl, hideNameOnMobile = false }: BrandLogoProps) {
  const nameVisibilityClass = hideNameOnMobile ? 'hidden sm:inline' : '';

  if (logoUrl) {
    return (
      <span className="flex min-w-0 max-w-full items-center gap-2 sm:gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={brandName}
          className="h-11 w-11 shrink-0 rounded-full object-cover sm:h-14 sm:w-14"
        />
        <span
          className={`truncate font-serif text-base font-medium tracking-wide text-espresso sm:text-2xl ${nameVisibilityClass}`}
        >
          {brandName}
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="1" y="1" width="34" height="34" stroke="#9A7B4F" strokeWidth="1.25" />
        <path
          d="M18 7L26 18L18 29L10 18L18 7Z"
          stroke="#1C1917"
          strokeWidth="1.25"
        />
        <circle cx="18" cy="18" r="2.25" fill="#9A7B4F" />
      </svg>
      <span
        className={`font-serif text-xl font-medium tracking-wide text-espresso sm:text-2xl ${nameVisibilityClass}`}
      >
        {brandName}
      </span>
    </span>
  );
}
