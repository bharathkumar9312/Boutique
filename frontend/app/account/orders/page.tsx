'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClassName } from '@/components/ui/Button';

interface OrderRecord {
  id: string;
  orderNumber: string;
  trackingCode: string;
  orderStatus: string;
  paymentStatus: string;
  totalAmount: string | number;
  createdAt: string;
  items: Array<{ id: string; productName: string; quantity: number; size: string; color: string }>;
}

export default function AccountOrdersPage() {
  const router = useRouter();
  const { user, accessToken, isLoading, logout } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (user) {
      apiFetch<{ data: OrderRecord[] }>('/orders/my', {
        accessToken: accessToken ?? undefined,
      })
        .then((res) => setOrders(res.data))
        .catch(() => {})
        .finally(() => setFetching(false));
    } else if (!isLoading) {
      setFetching(false);
    }
  }, [user, accessToken, isLoading]);

  if (isLoading || fetching) {
    return <div className="container-boutique py-16 text-center text-sm text-stone">Loading account...</div>;
  }

  if (!user) {
    return (
      <div className="container-boutique py-16 text-center">
        <h1 className="font-serif text-3xl text-espresso">My Account</h1>
        <Link
          href="/login?redirect=/account/orders"
          className={buttonClassName({ variant: 'primary', size: 'lg', className: 'mt-6' })}
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="container-boutique py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Welcome Back</p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">{user.fullName}</h1>
          <p className="text-xs text-stone">{user.email}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            await logout();
            router.push('/');
          }}
        >
          Sign Out
        </Button>
      </div>

      <h2 className="mt-8 font-serif text-2xl text-espresso">Order History</h2>

      {orders.length === 0 ? (
        <div className="mt-4 border border-sand bg-white p-10 text-center text-sm text-stone">
          You have not placed any orders yet.{' '}
          <Link href="/shop" className="font-medium text-espresso underline">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {orders.map((ord) => (
            <div key={ord.id} className="border border-sand bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-3">
                <div>
                  <p className="text-sm font-semibold text-espresso">{ord.orderNumber}</p>
                  <p className="text-xs text-stone">
                    Tracking: {ord.trackingCode} · {formatDate(ord.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="gold">{ord.orderStatus}</Badge>
                  <span className="text-sm font-semibold">{formatPrice(ord.totalAmount)}</span>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-stone">
                <p>
                  {ord.items.map((i) => `${i.productName} (${i.size}/${i.color}) ×${i.quantity}`).join(', ')}
                </p>
                <Link
                  href={`/track-order?code=${encodeURIComponent(ord.trackingCode)}`}
                  className="font-medium uppercase tracking-wider text-espresso underline hover:text-gold-dark"
                >
                  Track Order
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
