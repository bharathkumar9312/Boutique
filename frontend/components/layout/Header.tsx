'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronDown, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '@/components/providers/AppProviders';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { buttonClassName } from '@/components/ui/Button';
import type { Category, WebsiteSettings } from '@/types';

interface HeaderProps {
  categories: Category[];
  settings: WebsiteSettings | null;
}

export function Header({ categories, settings }: HeaderProps) {
  const router = useRouter();
  const { user, cartCount } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const brandName = settings?.brandName || 'Your Shop Name';
  const promoText = settings?.promoBannerText || 'Complimentary shipping on orders above ₹1,999';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sand bg-ivory/95 backdrop-blur-sm">
      <div className="bg-espresso px-3 py-2 text-center text-[10px] uppercase tracking-[0.12em] text-ivory sm:text-[11px] sm:tracking-[0.2em]">
        {promoText}
      </div>

      <div className="container-boutique relative flex h-16 items-center justify-between gap-2 sm:h-20 sm:gap-4">
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="p-1.5 text-espresso"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2 sm:static sm:min-w-0 sm:flex-1 sm:translate-x-0 lg:flex-none"
        >
          <BrandLogo
            brandName={brandName}
            hideNameOnMobile
            logoUrl={
              settings?.logoUrl ||
              'https://res.cloudinary.com/dyetcsiy6/image/upload/v1797926250/Bk_logo.jpg'
            }
          />
        </Link>

        <nav className="hidden items-center gap-7 text-xs font-bold uppercase tracking-[0.15em] text-espresso lg:flex">
          <Link href="/" className="transition-colors hover:text-gold">
            Home
          </Link>

          {/* Collections Dropdown showing all categories + collections */}
          <div
            className="relative"
            onMouseEnter={() => setCollectionsOpen(true)}
            onMouseLeave={() => setCollectionsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCollectionsOpen(!collectionsOpen)}
              className="inline-flex items-center gap-1 py-2 font-bold uppercase transition-colors hover:text-gold"
            >
              <span>Collections</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {collectionsOpen && (
              <div className="absolute left-0 top-full w-56 border border-sand bg-white py-2 shadow-lg">
                <Link
                  href="/shop"
                  onClick={() => setCollectionsOpen(false)}
                  className="block border-b border-sand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-espresso hover:bg-alabaster hover:text-gold-dark"
                >
                  All Products
                </Link>
                {categories.length > 0 && (
                  <div className="pt-1">
                    <p className="px-4 py-1 text-[10px] uppercase tracking-widest text-stone">
                      Categories
                    </p>
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/categories/${cat.slug}`}
                        onClick={() => setCollectionsOpen(false)}
                        className="block px-4 py-2 text-xs uppercase tracking-wider text-charcoal hover:bg-alabaster hover:text-gold-dark"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <Link href="/gallery" className="transition-colors hover:text-gold">
            Gallery
          </Link>
          <Link href="/new-arrivals" className="transition-colors hover:text-gold">
            New Arrivals
          </Link>
          <Link href="/about" className="transition-colors hover:text-gold">
            About
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-4">
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search products"
            className="p-1.5 text-espresso transition-colors hover:text-gold"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            href={user ? (user.role === 'CUSTOMER' ? '/account/orders' : '/admin/dashboard') : '/login'}
            aria-label={user ? 'My account' : 'Sign in'}
            className="flex items-center gap-1.5 p-1.5 text-xs font-bold uppercase tracking-wider text-espresso transition-colors hover:text-gold"
          >
            <User className="h-5 w-5" />
            <span className="hidden sm:inline">
              {user ? user.fullName.split(' ')[0] : 'Sign In'}
            </span>
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping bag"
            className="relative flex items-center gap-1 p-1.5 text-espresso transition-colors hover:text-gold"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-espresso px-1.5 text-[10px] font-semibold text-ivory">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-sand bg-white py-3">
          <form onSubmit={handleSearch} className="container-boutique flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name or SKU (e.g. BQ-1001)..."
              className="flex-1 border border-sand px-3.5 py-2 text-sm text-espresso focus:border-espresso focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className={buttonClassName({ variant: 'primary', size: 'md' })}
            >
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-sand bg-ivory px-4 py-5 lg:hidden">
          <nav className="flex flex-col space-y-3 text-sm font-bold uppercase tracking-wider text-espresso">
            <Link href="/" onClick={() => setMobileOpen(false)}>
              Home
            </Link>
            <Link href="/shop" onClick={() => setMobileOpen(false)}>
              All Products
            </Link>
            <Link href="/collections" onClick={() => setMobileOpen(false)}>
              Collections
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                onClick={() => setMobileOpen(false)}
                className="pl-3 text-xs text-stone"
              >
                {cat.name}
              </Link>
            ))}
            <Link href="/gallery" onClick={() => setMobileOpen(false)}>
              Gallery
            </Link>
            <Link href="/new-arrivals" onClick={() => setMobileOpen(false)}>
              New Arrivals
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)}>
              About
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)}>
              Contact
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
