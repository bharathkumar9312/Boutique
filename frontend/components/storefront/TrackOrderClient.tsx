'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch, ApiClientError } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import { Button, buttonClassName } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';

interface TrackedOrder {
  orderNumber: string;
  trackingCode: string;
  orderDate: string;
  lastUpdatedAt: string;
  orderStatus: string;
  paymentStatus: string;
  totalAmount: string | number;
  shippingAddress: {
    recipientName: string;
    city: string;
    state: string;
    pinCode: string;
  };
  items: Array<{
    id: string;
    productName: string;
    size: string;
    color: string;
    quantity: number;
    lineTotal: string | number;
  }>;
  statusTimeline: Array<{
    previousStatus: string | null;
    newStatus: string;
    notes?: string | null;
    createdAt: string;
  }>;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const { user, accessToken, isLoading } = useAuth();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookup = async (targetCode: string) => {
    if (!targetCode.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ data: TrackedOrder }>(
        `/tracking/${encodeURIComponent(targetCode.trim())}`,
        { accessToken: accessToken ?? undefined }
      );
      setOrder(res.data);
    } catch (err) {
      setOrder(null);
      setError(err instanceof ApiClientError ? err.message : 'Unable to find order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('code');
    if (user && initial) {
      lookup(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (isLoading) {
    return <div className="container-boutique py-16 text-center text-sm text-stone">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="container-boutique py-16 text-center">
        <h1 className="font-serif text-4xl text-espresso">Track Your Order</h1>
        <p className="mt-3 text-sm text-stone">
          Please sign in to securely track your boutique orders.
        </p>
        <Link
          href="/login?redirect=/track-order&reason=auth_required"
          className={buttonClassName({ variant: 'primary', size: 'lg', className: 'mt-6' })}
        >
          Sign In to Track
        </Link>
      </div>
    );
  }

  return (
    <div className="container-boutique py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-serif text-4xl font-medium text-espresso">Track Order</h1>
        <p className="mt-2 text-sm text-stone">
          Enter your boutique tracking code (for example, BQ-2026-100001).
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookup(code);
          }}
          className="mt-6 flex gap-3"
        >
          <Input
            placeholder="Enter tracking code..."
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <Button type="submit" isLoading={loading}>
            Track
          </Button>
        </form>

        {error && (
          <div className="mt-5 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
            {error}
          </div>
        )}

        {order && (
          <div className="mt-8 space-y-6 border border-sand bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand pb-4">
              <div>
                <p className="text-xs text-stone">
                  Order {order.orderNumber} · Tracking {order.trackingCode}
                </p>
                <p className="mt-1 text-xs text-stone">
                  Placed on {formatDate(order.orderDate)} · Total {formatPrice(order.totalAmount)}
                </p>
              </div>
              <Badge variant="gold">{order.orderStatus}</Badge>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-espresso">
                Delivery Destination
              </h2>
              <p className="mt-1 text-sm text-stone">
                {order.shippingAddress.recipientName} — {order.shippingAddress.city},{' '}
                {order.shippingAddress.state} {order.shippingAddress.pinCode}
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-espresso">
                Items
              </h2>
              <ul className="mt-2 divide-y divide-sand text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between py-2">
                    <span>
                      {item.productName} ({item.size} / {item.color}) × {item.quantity}
                    </span>
                    <span className="font-medium">{formatPrice(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-espresso">
                Status Timeline
              </h2>
              <ol className="mt-3 space-y-3 border-l-2 border-sand pl-4">
                {order.statusTimeline.map((step, idx) => (
                  <li key={idx} className="text-sm">
                    <p className="font-medium text-espresso">{step.newStatus}</p>
                    {step.notes && <p className="text-xs text-stone">{step.notes}</p>}
                    <p className="text-[11px] text-stone">{formatDate(step.createdAt)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TrackOrderClient() {
  return (
    <Suspense fallback={<div className="container-boutique py-16 text-center text-sm">Loading...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
