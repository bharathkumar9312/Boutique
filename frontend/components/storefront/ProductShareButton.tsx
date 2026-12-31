'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Copy, Share2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

interface ProductShareButtonProps {
  productName: string;
  productSlug: string;
  variant?: 'icon' | 'bar';
}

export function ProductShareButton({
  productName,
  productSlug,
  variant = 'icon',
}: ProductShareButtonProps) {
  const { showSuccess } = useToast();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const getProductUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/products/${productSlug}`;
    }
    return `/products/${productSlug}`;
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const copyLink = async (customMessage?: string) => {
    const url = getProductUrl();
    try {
      await navigator.clipboard.writeText(url);
      showSuccess(customMessage || 'Product link copied!');
    } catch {
      showSuccess('Copy the URL from your browser address bar');
    }
  };

  const shareWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = getProductUrl();
    const text = `Check out ${productName}: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    setOpen(false);
  };

  const shareFacebook = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = getProductUrl();
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      '_blank',
      'noopener,noreferrer'
    );
    setOpen(false);
  };

  const shareInstagram = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = getProductUrl();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: productName, text: productName, url });
        setOpen(false);
        return;
      } catch {
        // Fallback to copy link + open Instagram
      }
    }
    await copyLink('Link copied! Paste it in your Instagram story or DM.');
    window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
    setOpen(false);
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await copyLink();
    setOpen(false);
  };

  if (variant === 'bar') {
    return (
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-stone">
          <Share2 className="h-3.5 w-3.5" />
          Share:
        </span>
        <button
          type="button"
          onClick={shareWhatsApp}
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100"
        >
          WhatsApp
        </button>
        <button
          type="button"
          onClick={shareFacebook}
          className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800 transition-colors hover:bg-blue-100"
        >
          Facebook
        </button>
        <button
          type="button"
          onClick={shareInstagram}
          className="rounded-lg border border-pink-200 bg-pink-50 px-2.5 py-1 text-xs font-medium text-pink-800 transition-colors hover:bg-pink-100"
        >
          Instagram
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-lg border border-sand bg-white px-2.5 py-1 text-xs font-medium text-espresso transition-colors hover:bg-alabaster"
        >
          <Copy className="h-3 w-3" />
          Copy Link
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <button
        type="button"
        aria-label={`Share ${productName}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-white/95 text-espresso shadow-sm transition-colors hover:border-espresso hover:bg-white"
      >
        <Share2 className="h-3.5 w-3.5" />
      </button>

      {open && (
        <div className="absolute right-0 top-9 z-30 w-32 overflow-hidden rounded-xl border border-sand bg-white py-1 shadow-lg sm:w-36">
          <button
            type="button"
            onClick={shareWhatsApp}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-emerald-800 hover:bg-emerald-50"
          >
            WhatsApp
          </button>
          <button
            type="button"
            onClick={shareFacebook}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-blue-800 hover:bg-blue-50"
          >
            Facebook
          </button>
          <button
            type="button"
            onClick={shareInstagram}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-pink-800 hover:bg-pink-50"
          >
            Instagram
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex w-full items-center gap-2 border-t border-sand/60 px-3 py-2 text-left text-xs font-medium text-charcoal hover:bg-alabaster"
          >
            <Copy className="h-3 w-3" />
            Copy Link
          </button>
        </div>
      )}
    </div>
  );
}
