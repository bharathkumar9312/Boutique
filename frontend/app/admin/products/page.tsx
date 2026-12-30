'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClassName } from '@/components/ui/Button';
import type { Product } from '@/types';

export default function AdminProductsPage() {
  const { accessToken } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [summary, setSummary] = useState({ totalProducts: 0, visibleProducts: 0 });
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [inStock, setInStock] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (targetPage = page) => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(targetPage), limit: '20' });
    if (search.trim()) params.set('search', search.trim());
    if (inStock) params.set('inStock', inStock);
    try {
      const res = await apiFetch<{
        data: Product[];
        meta?: { page: number; limit: number; total: number; totalPages: number };
        summary?: { totalProducts: number; visibleProducts: number };
      }>(`/products/admin/all?${params}`, {
        accessToken: accessToken ?? undefined,
      });
      setProducts(res.data);
      if (res.meta) setMeta(res.meta);
      if (res.summary) setSummary(res.summary);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken, inStock, page]);

  const toggleActive = async (p: Product) => {
    await apiFetch(`/products/${p.id}`, {
      method: 'PATCH',
      accessToken: accessToken ?? undefined,
      body: JSON.stringify({ isActive: !p.isActive }),
    });
    load();
  };

  const archiveProduct = async (id: string) => {
    await apiFetch(`/products/${id}`, {
      method: 'DELETE',
      accessToken: accessToken ?? undefined,
    });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand pb-4">
        <h1 className="font-serif text-3xl font-medium text-espresso">Products</h1>
        <Link
          href="/admin/products/new"
          className={buttonClassName({ variant: 'primary', size: 'md' })}
        >
          + Add Product
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:max-w-lg">
        <div className="rounded-xl border border-sand bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-stone">
            Total Products
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
            {summary.totalProducts}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 to-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
            Visible Products
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-emerald-950">
            {summary.visibleProducts}
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load(1);
        }}
        className="flex flex-wrap gap-3"
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by product name or SKU (e.g. BQ-1001)..."
          className="min-w-[260px] flex-1 border border-sand bg-white px-3.5 py-2 text-sm"
        />
        <select
          value={inStock}
          onChange={(e) => setInStock(e.target.value)}
          className="border border-sand bg-white px-3 py-2 text-sm"
        >
          <option value="">All Stock Status</option>
          <option value="true">In Stock</option>
          <option value="false">Out of Stock</option>
        </select>
        <Button type="submit" size="sm">
          Search
        </Button>
      </form>

      <div className="overflow-x-auto border border-sand bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sand bg-alabaster text-[11px] uppercase tracking-wider text-charcoal">
            <tr>
              <th className="p-3.5">SKU</th>
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Price</th>
              <th className="p-3.5">Total Stock</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-stone">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-stone">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const stock = p.variants.reduce((sum, v) => sum + v.stock, 0);
                return (
                  <tr key={p.id}>
                    <td className="p-3.5 font-mono text-xs">{p.sku}</td>
                    <td className="p-3.5 font-medium text-espresso">{p.name}</td>
                    <td className="p-3.5 text-stone">{p.category?.name}</td>
                    <td className="p-3.5">
                      {formatPrice(p.offerPrice ?? p.price)}
                      {p.offerPrice && (
                        <span className="ml-1.5 text-xs text-stone line-through">
                          {formatPrice(p.price)}
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">{stock} units</td>
                    <td className="p-3.5">
                      <Badge variant={p.isActive ? 'success' : 'warning'}>
                        {p.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="p-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/products/${p.id}/edit`}
                          className={buttonClassName({ variant: 'secondary', size: 'sm' })}
                        >
                          Edit
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleActive(p)}
                        >
                          {p.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => archiveProduct(p.id)}
                        >
                          Archive
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between border border-sand bg-white px-4 py-3 text-xs">
          <span className="text-stone">
            Page {meta.page} of {meta.totalPages} ({meta.total} products)
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={meta.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={meta.page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
