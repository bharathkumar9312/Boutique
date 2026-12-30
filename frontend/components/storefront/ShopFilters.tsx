'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import { buttonClassName } from '@/components/ui/Button';
import type { Category } from '@/types';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

const PRICE_RANGES = [
  { label: 'Under ₹2,000', min: '', max: '2000' },
  { label: '₹2,000 – ₹5,000', min: '2000', max: '5000' },
  { label: '₹5,000 – ₹10,000', min: '5000', max: '10000' },
  { label: 'Over ₹10,000', min: '10000', max: '' },
];

export function ShopFilters({
  categories,
  basePath = '/shop',
  hideCategoryFilter = false,
}: {
  categories: Category[];
  basePath?: string;
  hideCategoryFilter?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  const currentCategory = searchParams.get('category') || '';
  const currentSize = searchParams.get('size') || '';
  const currentColor = searchParams.get('color') || '';
  const currentInStock = searchParams.get('inStock') === 'true';
  const currentSort = searchParams.get('sort') || 'newest';
  const activeMin = searchParams.get('minPrice') || '';
  const activeMax = searchParams.get('maxPrice') || '';

  function updateParam(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    for (const [k, v] of Object.entries(updates)) {
      if (!v) params.delete(k);
      else params.set(k, v);
    }
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function applySearchAndPrice(e: React.FormEvent) {
    e.preventDefault();
    updateParam({
      search: search.trim() || null,
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
    setMobileOpen(false);
  }

  const filterFormContent = (
    <div className="space-y-5">
      <div className="hidden items-center justify-between border-b border-sand pb-3 lg:flex">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-espresso">
          Filters
        </span>
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setMinPrice('');
            setMaxPrice('');
            router.push(basePath);
          }}
          className="text-[11px] font-semibold uppercase tracking-wider text-red-700 hover:underline"
        >
          Clear All
        </button>
      </div>

      <form onSubmit={applySearchAndPrice} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-charcoal">
            Search Name / SKU
          </label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="e.g. Kurti or BQ-1001"
            className="w-full rounded-md border border-sand px-3 py-2 text-sm focus:border-espresso focus:outline-none"
          />
        </div>

        {!hideCategoryFilter && categories.length > 0 && (
          <div className="border-t border-sand pt-4">
            <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-charcoal">
              Category
            </label>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  updateParam({ category: null });
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center justify-between py-1 text-left text-sm ${
                  !currentCategory ? 'font-semibold text-red-700' : 'text-charcoal hover:text-espresso'
                }`}
              >
                <span>All Categories</span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    updateParam({ category: cat.slug });
                    setMobileOpen(false);
                  }}
                  className={`flex w-full items-center justify-between py-1 text-left text-sm ${
                    currentCategory === cat.slug
                      ? 'font-semibold text-red-700'
                      : 'text-charcoal hover:text-espresso'
                  }`}
                >
                  <span>{cat.name}</span>
                  {cat._count?.products !== undefined && (
                    <span className="text-xs text-stone">({cat._count.products})</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-sand pt-4">
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-charcoal">
            Price
          </label>
          <div className="mb-3 space-y-2">
            {PRICE_RANGES.map((r) => {
              const checked = activeMin === r.min && activeMax === r.max;
              return (
                <label key={r.label} className="flex cursor-pointer items-center gap-2.5 text-sm text-charcoal">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      if (checked) {
                        setMinPrice('');
                        setMaxPrice('');
                        updateParam({ minPrice: null, maxPrice: null });
                      } else {
                        setMinPrice(r.min);
                        setMaxPrice(r.max);
                        updateParam({
                          minPrice: r.min || null,
                          maxPrice: r.max || null,
                        });
                      }
                    }}
                    className="h-4 w-4 accent-espresso"
                  />
                  <span>{r.label}</span>
                </label>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min ₹"
              className="w-full rounded-md border border-sand px-2.5 py-2 text-sm focus:border-espresso focus:outline-none"
            />
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ₹"
              className="w-full rounded-md border border-sand px-2.5 py-2 text-sm focus:border-espresso focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className={buttonClassName({
            variant: 'primary',
            size: 'md',
            className: 'w-full text-xs uppercase tracking-widest',
          })}
        >
          Apply Filters
        </button>
      </form>

      <div className="border-t border-sand pt-4">
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-charcoal">
          Size
        </label>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => updateParam({ size: currentSize === sz ? null : sz })}
              className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                currentSize === sz
                  ? 'border-espresso bg-espresso text-ivory'
                  : 'border-sand bg-white text-charcoal hover:border-espresso'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-charcoal">
          Color
        </label>
        <input
          type="text"
          defaultValue={currentColor}
          placeholder="e.g. Black, Ivory"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              updateParam({ color: (e.target as HTMLInputElement).value.trim() || null });
              setMobileOpen(false);
            }
          }}
          className="w-full border border-sand px-3 py-2 text-sm focus:border-espresso focus:outline-none"
        />
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-charcoal">
        <input
          type="checkbox"
          checked={currentInStock}
          onChange={(e) => updateParam({ inStock: e.target.checked ? 'true' : null })}
          className="h-4 w-4 accent-espresso"
        />
        In Stock Only
      </label>

      <div className="hidden lg:block">
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-charcoal">
          Sort By
        </label>
        <select
          value={currentSort}
          onChange={(e) => updateParam({ sort: e.target.value })}
          className="w-full border border-sand bg-white px-3 py-2 text-sm focus:border-espresso focus:outline-none"
        >
          <option value="newest">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="best_selling">Best Selling</option>
        </select>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sort & Filter Bar */}
      <div className="flex items-center justify-between border border-sand bg-white px-3 py-2.5 lg:hidden">
        <select
          value={currentSort}
          onChange={(e) => updateParam({ sort: e.target.value })}
          aria-label="Sort products"
          className="border-r border-sand bg-transparent pr-3 text-xs font-semibold uppercase tracking-wider text-espresso focus:outline-none"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="best_selling">Best Selling</option>
        </select>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 pl-3 text-xs font-semibold uppercase tracking-widest text-espresso"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filter</span>
        </button>
      </div>

      {/* Mobile Slide-Out Filter Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-espresso/40 backdrop-blur-[1px] lg:hidden">
          <div className="flex h-full w-full max-w-xs flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-sand px-5 py-4">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-espresso">
                Filters
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setMinPrice('');
                    setMaxPrice('');
                    router.push(basePath);
                    setMobileOpen(false);
                  }}
                  className="text-[11px] font-semibold uppercase tracking-wider text-red-700"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close filters"
                  className="p-1 text-espresso"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filterFormContent}</div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar Filters */}
      <div className="hidden border border-sand bg-white p-5 lg:block">
        {filterFormContent}
      </div>
    </>
  );
}
