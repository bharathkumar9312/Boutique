'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface PaymentRow {
  id: string;
  provider: string;
  status: string;
  amount: string | number;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  createdAt: string;
  order?: { orderNumber: string; customerName: string } | null;
}

export default function AdminPaymentsPage() {
  const { accessToken } = useAuth();
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (statusFilter) params.set('status', statusFilter);
    const res = await apiFetch<{ data: PaymentRow[] }>(`/payments/admin/all?${params}`, {
      accessToken: accessToken ?? undefined,
    });
    setPayments(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken, statusFilter]);

  return (
    <div className="space-y-6">
      <h1 className="border-b border-sand pb-4 font-serif text-3xl font-medium text-espresso">
        Payments
      </h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          load().catch(() => {});
        }}
        className="flex flex-wrap gap-3"
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order #, transaction ID, customer name or email..."
          className="min-w-[240px] flex-1 border border-sand bg-white px-3.5 py-2 text-sm focus:border-espresso focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-sand bg-white px-3 py-2 text-sm focus:border-espresso focus:outline-none"
        >
          <option value="">All Payment Statuses</option>
          <option value="DEMO_SUCCESS">DEMO_SUCCESS</option>
          <option value="DEMO_FAILED">DEMO_FAILED</option>
          <option value="PAID">PAID</option>
          <option value="FAILED">FAILED</option>
          <option value="PENDING">PENDING</option>
        </select>
        <Button type="submit" size="sm">
          Search
        </Button>
      </form>

      <div className="overflow-x-auto border border-sand bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sand bg-alabaster text-[11px] uppercase tracking-wider">
            <tr>
              <th className="p-3.5">Date</th>
              <th className="p-3.5">Order</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Provider</th>
              <th className="p-3.5">Transaction ID</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {payments.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-stone">
                  No matching payments found.
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id}>
                  <td className="p-3.5 text-xs text-stone">{formatDate(p.createdAt)}</td>
                  <td className="p-3.5 font-medium">{p.order?.orderNumber || '—'}</td>
                  <td className="p-3.5 text-stone">{p.order?.customerName || '—'}</td>
                  <td className="p-3.5 font-mono text-xs">{p.provider}</td>
                  <td className="p-3.5 font-mono text-xs text-stone">
                    {p.razorpayPaymentId || p.id.slice(0, 8)}
                  </td>
                  <td className="p-3.5 font-semibold">{formatPrice(p.amount)}</td>
                  <td className="p-3.5">
                    <Badge
                      variant={
                        p.status.includes('SUCCESS') || p.status === 'PAID'
                          ? 'success'
                          : 'warning'
                      }
                    >
                      {p.status}
                    </Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
