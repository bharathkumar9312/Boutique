'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  ShoppingBag,
  Truck,
  Users,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { buttonClassName } from '@/components/ui/Button';

interface DashboardData {
  metrics: {
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    confirmedOrders: number;
    preparingOrders: number;
    shippedOrders: number;
    outForDeliveryOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    totalCustomers: number;
    totalProducts: number;
    lowStockProducts: number;
  };
  revenueTrend: Array<{ date: string; revenue: number }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    trackingCode: string;
    customerName: string;
    totalAmount: string | number;
    orderStatus: string;
    paymentStatus: string;
    createdAt: string;
  }>;
  recentCustomers: Array<{
    id: string;
    fullName: string;
    email: string;
    createdAt: string;
  }>;
  bestSellingProducts: Array<{
    id: string;
    name: string;
    sku: string;
    soldCount: number;
    price: string | number;
  }>;
}

export default function AdminDashboardPage() {
  const { accessToken } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: DashboardData }>('/dashboard/overview', {
      accessToken: accessToken ?? undefined,
    })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [accessToken]);

  if (loading) {
    return <p className="text-sm text-stone">Loading dashboard metrics...</p>;
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-sand bg-white p-6 text-sm text-stone shadow-sm">
        Unable to load dashboard metrics. Ensure the backend API and PostgreSQL database are running.
      </div>
    );
  }

  const m = data.metrics;
  const maxRevenue = Math.max(1, ...data.revenueTrend.map((d) => d.revenue));

  const cards = [
    {
      label: 'Total Revenue',
      value: formatPrice(m.totalRevenue),
      icon: IndianRupee,
      tone: 'border-emerald-200 bg-gradient-to-br from-emerald-50/70 to-white text-emerald-800',
    },
    {
      label: 'Total Orders',
      value: m.totalOrders,
      icon: ShoppingBag,
      tone: 'border-sand bg-white text-espresso',
    },
    {
      label: 'Pending / Confirmed',
      value: `${m.pendingOrders} / ${m.confirmedOrders}`,
      icon: Clock,
      tone: 'border-red-200 bg-gradient-to-br from-red-50/60 to-white text-red-800',
    },
    {
      label: 'Preparing / Shipped',
      value: `${m.preparingOrders} / ${m.shippedOrders}`,
      icon: Truck,
      tone: 'border-blue-200 bg-gradient-to-br from-blue-50/60 to-white text-blue-800',
    },
    {
      label: 'Out for Delivery',
      value: m.outForDeliveryOrders,
      icon: Truck,
      tone: 'border-sand bg-white text-charcoal',
    },
    {
      label: 'Delivered / Cancelled',
      value: `${m.deliveredOrders} / ${m.cancelledOrders}`,
      icon: CheckCircle2,
      tone: 'border-emerald-200 bg-white text-emerald-800',
    },
    {
      label: 'Total Customers',
      value: m.totalCustomers,
      icon: Users,
      tone: 'border-sand bg-white text-espresso',
    },
    {
      label: 'Products / Low Stock',
      value: `${m.totalProducts} / ${m.lowStockProducts}`,
      icon: m.lowStockProducts > 0 ? AlertTriangle : Package,
      tone:
        m.lowStockProducts > 0
          ? 'border-amber-200 bg-gradient-to-br from-amber-50/70 to-white text-amber-800'
          : 'border-sand bg-white text-espresso',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand pb-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-espresso">Dashboard Overview</h1>
          <p className="mt-0.5 text-xs text-stone">Real-time boutique metrics from database records</p>
        </div>
        <Link
          href="/admin/products/new"
          className={buttonClassName({ variant: 'primary', size: 'md' })}
        >
          + Add Product
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className={`rounded-xl border p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${c.tone}`}
            >
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone">
                  {c.label}
                </p>
                <Icon className="h-4 w-4 opacity-75" />
              </div>
              <p className="mt-3 font-serif text-2xl font-semibold text-espresso">{c.value}</p>
            </div>
          );
        })}
      </div>

      {/* 7-day Revenue Trend */}
      <div className="rounded-xl border border-sand bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-medium text-espresso">7-Day Revenue Trend</h2>
          <span className="text-xs text-stone">Paid &amp; verified orders</span>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-2.5 text-center text-xs sm:grid-cols-7 sm:gap-3">
          {data.revenueTrend.map((day) => {
            const pct = Math.max(8, Math.round((day.revenue / maxRevenue) * 100));
            return (
              <div
                key={day.date}
                className="flex flex-col items-center justify-end rounded-lg border border-sand/70 bg-alabaster/60 p-3"
              >
                <div className="flex h-20 w-full items-end justify-center">
                  <div
                    className="w-6 rounded-t bg-gold transition-all"
                    style={{ height: `${day.revenue > 0 ? pct : 6}%`, opacity: day.revenue > 0 ? 1 : 0.25 }}
                  />
                </div>
                <p className="mt-2 font-semibold text-espresso">{formatPrice(day.revenue)}</p>
                <p className="mt-0.5 text-[10px] text-stone">{day.date.slice(5)}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-xl border border-sand bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-sand pb-3">
            <h2 className="font-serif text-xl font-medium text-espresso">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className={buttonClassName({ variant: 'outline', size: 'sm', className: 'border-sand' })}
            >
              View All
            </Link>
          </div>
          <div className="mt-3 divide-y divide-sand text-sm">
            {data.recentOrders.length === 0 ? (
              <p className="py-4 text-xs text-stone">No orders placed yet.</p>
            ) : (
              data.recentOrders.map((ord) => (
                <div key={ord.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-espresso">{ord.orderNumber}</p>
                    <p className="text-xs text-stone">
                      {ord.customerName} · {formatDate(ord.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="gold">{ord.orderStatus}</Badge>
                    <p className="mt-1 text-xs font-semibold">{formatPrice(ord.totalAmount)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Best Selling Products & Recent Customers */}
        <div className="space-y-6">
          <div className="rounded-xl border border-sand bg-white p-6 shadow-sm">
            <h2 className="border-b border-sand pb-3 font-serif text-xl font-medium text-espresso">
              Best-Selling Products
            </h2>
            <div className="mt-2 divide-y divide-sand text-sm">
              {data.bestSellingProducts.length === 0 ? (
                <p className="py-3 text-xs text-stone">No verified sales yet.</p>
              ) : (
                data.bestSellingProducts.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-medium text-espresso">{p.name}</p>
                      <p className="font-mono text-xs text-stone">{p.sku}</p>
                    </div>
                    <Badge variant="success">{p.soldCount} sold</Badge>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-sand bg-white p-6 shadow-sm">
            <h2 className="border-b border-sand pb-3 font-serif text-xl font-medium text-espresso">
              Recent Customers
            </h2>
            <div className="mt-2 divide-y divide-sand text-sm">
              {data.recentCustomers.length === 0 ? (
                <p className="py-3 text-xs text-stone">No registered customers yet.</p>
              ) : (
                data.recentCustomers.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-medium text-espresso">{c.fullName}</p>
                      <p className="text-xs text-stone">{c.email}</p>
                    </div>
                    <span className="text-xs text-stone">{formatDate(c.createdAt)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
