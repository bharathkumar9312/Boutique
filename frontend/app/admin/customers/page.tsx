'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface CustomerRow {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  orderCount: number;
  totalVerifiedSpend: number;
}

export default function AdminCustomersPage() {
  const { accessToken } = useAuth();
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [search, setSearch] = useState('');

  const load = async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    const res = await apiFetch<{ data: CustomerRow[] }>(`/customers?${params}`, {
      accessToken: accessToken ?? undefined,
    });
    setCustomers(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  return (
    <div className="space-y-6">
      <h1 className="border-b border-sand pb-4 font-serif text-3xl font-medium text-espresso">
        Customers
      </h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
        className="flex gap-3"
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer name, email, or phone..."
          className="flex-1 border border-sand bg-white px-3.5 py-2 text-sm"
        />
        <Button type="submit" size="md">
          Search
        </Button>
      </form>

      <div className="overflow-x-auto border border-sand bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sand bg-alabaster text-[11px] uppercase tracking-wider">
            <tr>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Phone</th>
              <th className="p-3.5">Joined</th>
              <th className="p-3.5">Orders</th>
              <th className="p-3.5">Verified Spend</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="p-3.5">
                  <p className="font-medium text-espresso">{c.fullName}</p>
                  <p className="text-xs text-stone">{c.email}</p>
                </td>
                <td className="p-3.5 text-stone">{c.phone || '—'}</td>
                <td className="p-3.5 text-xs text-stone">{formatDate(c.createdAt)}</td>
                <td className="p-3.5">{c.orderCount}</td>
                <td className="p-3.5 font-semibold">{formatPrice(c.totalVerifiedSpend)}</td>
                <td className="p-3.5">
                  <Badge variant={c.isActive ? 'success' : 'danger'}>
                    {c.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
