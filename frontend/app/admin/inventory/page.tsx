'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface InventoryOverview {
  summary: {
    totalProducts: number;
    totalVariants: number;
    totalAvailableUnits: number;
    lowStockCount: number;
    outOfStockCount: number;
  };
  items: Array<{
    id: string;
    size: string;
    color: string;
    stock: number;
    product: { name: string; sku: string; lowStockThreshold: number };
  }>;
}

export default function AdminInventoryPage() {
  const { accessToken } = useAuth();
  const [data, setData] = useState<InventoryOverview | null>(null);
  const [filter, setFilter] = useState('');
  const [adjustingId, setAdjustingId] = useState<string | null>(null);
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const params = new URLSearchParams();
    if (filter) params.set('filter', filter);
    const res = await apiFetch<{ data: InventoryOverview }>(`/inventory?${params}`, {
      accessToken: accessToken ?? undefined,
    });
    setData(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken, filter]);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingId) return;
    setError(null);
    try {
      await apiFetch('/inventory/adjust', {
        method: 'POST',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({
          variantId: adjustingId,
          quantityDelta: Number(delta),
          reason,
        }),
      });
      setAdjustingId(null);
      setDelta('');
      setReason('');
      load();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Stock adjustment failed.');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="border-b border-sand pb-4 font-serif text-3xl font-medium text-espresso">
        Inventory Management
      </h1>

      {data && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="border border-sand bg-white p-4">
            <p className="text-[11px] uppercase text-stone">Total Products</p>
            <p className="mt-1 font-serif text-2xl">{data.summary.totalProducts}</p>
          </div>
          <div className="border border-sand bg-white p-4">
            <p className="text-[11px] uppercase text-stone">Available Units</p>
            <p className="mt-1 font-serif text-2xl">{data.summary.totalAvailableUnits}</p>
          </div>
          <div className="border border-sand bg-white p-4">
            <p className="text-[11px] uppercase text-stone">Low Stock Variants</p>
            <p className="mt-1 font-serif text-2xl text-amber-700">{data.summary.lowStockCount}</p>
          </div>
          <div className="border border-sand bg-white p-4">
            <p className="text-[11px] uppercase text-stone">Out of Stock</p>
            <p className="mt-1 font-serif text-2xl text-red-700">{data.summary.outOfStockCount}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {['', 'low_stock', 'out_of_stock'].map((f) => (
          <Button
            key={f}
            variant={filter === f ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setFilter(f)}
            className="uppercase tracking-wider"
          >
            {f === '' ? 'All Variants' : f.replace('_', ' ')}
          </Button>
        ))}
      </div>

      {error && (
        <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}

      {adjustingId && (
        <form onSubmit={handleAdjust} className="flex flex-wrap items-end gap-3 border border-espresso bg-white p-4">
          <div>
            <label className="block text-[11px] uppercase">Delta (+/-)</label>
            <input
              type="number"
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              placeholder="e.g. 10 or -2"
              className="border border-sand px-3 py-1.5 text-sm"
              required
            />
          </div>
          <div className="flex-1">
            <label className="block text-[11px] uppercase">Adjustment Reason</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Restock / Damaged / Audit"
              className="w-full border border-sand px-3 py-1.5 text-sm"
              required
            />
          </div>
          <Button type="submit" size="sm">
            Save Adjustment
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setAdjustingId(null)}>
            Cancel
          </Button>
        </form>
      )}

      <div className="border border-sand bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sand bg-alabaster text-[11px] uppercase tracking-wider">
            <tr>
              <th className="p-3.5">SKU</th>
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Variant</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {(data?.items ?? []).map((v) => (
              <tr key={v.id}>
                <td className="p-3.5 font-mono text-xs">{v.product.sku}</td>
                <td className="p-3.5 font-medium">{v.product.name}</td>
                <td className="p-3.5">
                  {v.size} / {v.color}
                </td>
                <td className="p-3.5">
                  <Badge
                    variant={
                      v.stock === 0
                        ? 'danger'
                        : v.stock <= v.product.lowStockThreshold
                        ? 'warning'
                        : 'success'
                    }
                  >
                    {v.stock} units
                  </Badge>
                </td>
                <td className="p-3.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAdjustingId(v.id)}
                  >
                    Adjust Stock
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
