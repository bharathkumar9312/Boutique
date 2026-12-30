'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { useToast } from '@/components/providers/ToastProvider';
import { apiFetch, ApiClientError } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ORDER_STATUSES } from '@boutique/shared';

const ORDER_MANAGEMENT_STATUSES = ORDER_STATUSES.filter(
  (s) => s !== 'CONFIRMED' && s !== 'OUT_FOR_DELIVERY'
);

interface AdminOrder {
  id: string;
  orderNumber: string;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  orderStatus: string;
  paymentStatus: string;
  subtotal?: string | number;
  deliveryCharge?: string | number;
  discount?: string | number;
  totalAmount: string | number;
  createdAt: string;
  shippingAddress: Record<string, string>;
  items: Array<{ id: string; productName: string; size: string; color: string; quantity: number; unitPrice?: string | number; lineTotal: string | number }>;
}

export default function AdminOrdersPage() {
  const { accessToken } = useAuth();
  const { showError, showSuccess } = useToast();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [counts, setCounts] = useState({ pending: 0, preparing: 0, delivered: 0 });
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [nextStatus, setNextStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async (targetPage = page) => {
    const params = new URLSearchParams({ page: String(targetPage), limit: '20' });
    if (statusFilter) params.set('status', statusFilter);
    if (search.trim()) params.set('search', search.trim());
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    const [ordersRes, dashRes] = await Promise.all([
      apiFetch<{
        data: AdminOrder[];
        meta?: { page: number; limit: number; total: number; totalPages: number };
      }>(`/orders/admin/all?${params}`, {
        accessToken: accessToken ?? undefined,
      }),
      apiFetch<{
        data: {
          metrics: {
            pendingOrders: number;
            preparingOrders: number;
            deliveredOrders: number;
          };
        };
      }>('/dashboard/overview', {
        accessToken: accessToken ?? undefined,
      }).catch(() => null),
    ]);
    setOrders(ordersRes.data);
    if (ordersRes.meta) setMeta(ordersRes.meta);
    if (dashRes?.data?.metrics) {
      setCounts({
        pending: dashRes.data.metrics.pendingOrders,
        preparing: dashRes.data.metrics.preparingOrders,
        delivered: dashRes.data.metrics.deliveredOrders,
      });
    }
  };

  useEffect(() => {
    load(page).catch(() => { });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken, statusFilter, fromDate, toDate, page]);

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !nextStatus) return;
    setError(null);
    try {
      await apiFetch(`/orders/admin/${selectedOrder.id}/status`, {
        method: 'PATCH',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({ status: nextStatus, notes }),
      });
      setSelectedOrder(null);
      setNotes('');
      showSuccess('Order status updated');
      load();
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Unable to update status.';
      setError(msg);
      showError(msg);
    }
  };

  const openPrintableInvoice = (order: AdminOrder) => {
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) return;

    const addr = order.shippingAddress || {};
    const rowsHtml = order.items
      .map(
        (item, i) => {
          const unitPrice =
            item.unitPrice != null
              ? Number(item.unitPrice)
              : Number(item.lineTotal) / Math.max(1, item.quantity);
          return `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #E7E0D6;">${i + 1}</td>
          <td style="padding:10px;border-bottom:1px solid #E7E0D6;">${item.productName}<br/><small style="color:#78716C;">${item.size} / ${item.color}</small></td>
          <td style="padding:10px;border-bottom:1px solid #E7E0D6;text-align:right;">${formatPrice(unitPrice)}</td>
          <td style="padding:10px;border-bottom:1px solid #E7E0D6;text-align:center;">${item.quantity}</td>
          <td style="padding:10px;border-bottom:1px solid #E7E0D6;text-align:right;">${formatPrice(item.lineTotal)}</td>
        </tr>`;
        }
      )
      .join('');

    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Invoice - ${order.orderNumber}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #1C1917; margin: 36px; }
    h1 { font-family: Georgia, serif; margin: 0; font-weight: 500; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #1C1917; padding-bottom: 16px; margin-bottom: 24px; }
    .grid { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 24px; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #F3EFE9; text-align: left; padding: 10px; border-bottom: 1px solid #E7E0D6; text-transform: uppercase; font-size: 11px; letter-spacing: 0.08em; }
    .totals { margin-top: 20px; margin-left: auto; width: 260px; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 5px 0; }
    .grand { border-top: 2px solid #1C1917; margin-top: 6px; padding-top: 8px; font-weight: 700; font-size: 15px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Your Shop Name</h1>
      <p style="margin:4px 0 0;font-size:12px;color:#78716C;">73, Pettavaithalai, Trichy, Tamil Nadu</p>
      <p style="margin:2px 0 0;font-size:12px;color:#78716C;">Phone: 9345733128 · bharathbharathkumar807@gmail.com</p>
    </div>
    <div style="text-align:right;font-size:13px;">
      <strong style="font-size:16px;">INVOICE</strong><br/>
      Order : ${order.orderNumber}<br/>
      Tracking: ${order.trackingCode}<br/>
      Date: ${formatDate(order.createdAt)}<br/>
      Payment: ${order.paymentStatus}
    </div>
  </div>
  <div class="grid">
    <div>
      <strong style="font-size:11px;text-transform:uppercase;color:#78716C;">Billed &amp; Shipped To</strong><br/>
      <strong>${order.customerName}</strong><br/>
      ${addr.houseNumber || ''}, ${addr.street || ''}<br/>
      ${addr.area || ''}, ${addr.city || ''}, ${addr.district || ''}<br/>
      ${addr.state || ''} - ${addr.pinCode || ''}<br/>
      Phone: ${order.customerPhone}
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>S.No</th>
        <th>Item</th>
        <th style="text-align:right;">Price</th>
        <th style="text-align:center;">Qty</th>
        <th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="totals">
    <div><span>Subtotal</span><span>${formatPrice(order.subtotal ?? order.totalAmount)}</span></div>
    <div><span>Delivery</span><span>${formatPrice(order.deliveryCharge ?? 0)}</span></div>
    <div class="grand"><span>Total</span><span>${formatPrice(order.totalAmount)}</span></div>
  </div>
  <p style="margin-top:40px;text-align:center;font-size:11px;color:#78716C;">Thank you for shopping with Your Shop Name.</p>
</body>
</html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  const downloadOrdersPdf = () => {
    const win = window.open('', '_blank', 'width=1000,height=800');
    if (!win) return;

    const statusLabel = statusFilter || 'ALL';
    const rowsHtml = orders
      .map(
        (ord, i) => `
        <tr>
          <td style="padding:8px;border-bottom:1px solid #E7E0D6;">${i + 1}</td>
          <td style="padding:8px;border-bottom:1px solid #E7E0D6;font-weight:600;">${ord.orderNumber}</td>
          <td style="padding:8px;border-bottom:1px solid #E7E0D6;font-family:monospace;">${ord.trackingCode}</td>
          <td style="padding:8px;border-bottom:1px solid #E7E0D6;">${ord.customerName}<br/><small style="color:#78716C;">${ord.customerPhone}</small></td>
          <td style="padding:8px;border-bottom:1px solid #E7E0D6;">${formatDate(ord.createdAt)}</td>
          <td style="padding:8px;border-bottom:1px solid #E7E0D6;">${ord.paymentStatus}</td>
          <td style="padding:8px;border-bottom:1px solid #E7E0D6;font-weight:600;">${ord.orderStatus}</td>
          <td style="padding:8px;border-bottom:1px solid #E7E0D6;text-align:right;font-weight:600;">${formatPrice(ord.totalAmount)}</td>
        </tr>`
      )
      .join('');

    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Orders Report - ${statusLabel}</title>
  <style>
    @page { size: landscape; margin: 16mm; }
    body { font-family: system-ui, -apple-system, sans-serif; color: #1C1917; margin: 24px; }
    .top { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #1C1917; padding-bottom: 12px; margin-bottom: 18px; }
    h1 { font-family: Georgia, serif; margin: 0; font-size: 24px; font-weight: 500; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { background: #F3EFE9; text-align: left; padding: 9px 8px; border-bottom: 1px solid #E7E0D6; text-transform: uppercase; font-size: 10px; letter-spacing: 0.08em; }
  </style>
</head>
<body>
  <div class="top">
    <div>
      <h1>Your Shop Name — Orders Report</h1>
      <p style="margin:4px 0 0;font-size:12px;color:#78716C;">Status Filter: <strong>${statusLabel}</strong> · Total Orders: <strong>${orders.length}</strong></p>
    </div>
    <div style="font-size:12px;color:#78716C;">Generated: ${new Date().toLocaleDateString('en-IN')}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>S.No</th>
        <th>Order #</th>
        <th>Tracking</th>
        <th>Customer</th>
        <th>Date</th>
        <th>Payment</th>
        <th>Order Status</th>
        <th style="text-align:right;">Total</th>
      </tr>
    </thead>
    <tbody>${rowsHtml || '<tr><td colspan="8" style="padding:16px;text-align:center;">No orders found.</td></tr>'}</tbody>
  </table>
</body>
</html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  const quickAcceptOrder = async (orderId: string) => {
    setError(null);
    try {
      await apiFetch(`/orders/admin/${orderId}/status`, {
        method: 'PATCH',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({ status: 'CONFIRMED', notes: 'Accepted by shop owner' }),
      });
      showSuccess('Order accepted and confirmed');
      load();
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Unable to accept order.';
      setError(msg);
      showError(msg);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="border-b border-sand pb-4 font-serif text-3xl font-medium text-espresso">
        Order Management
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'PENDING' ? '' : 'PENDING')}
          className={`rounded-xl border border-red-200 bg-gradient-to-br from-red-50 to-white p-5 text-left shadow-md shadow-red-100/80 transition-all hover:-translate-y-0.5 hover:shadow-lg ${
            statusFilter === 'PENDING' ? 'ring-2 ring-red-500' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-red-700">
              Pending Orders
            </p>
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-red-950">{counts.pending}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'PREPARING' ? '' : 'PREPARING')}
          className={`rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-5 text-left shadow-md shadow-blue-100/80 transition-all hover:-translate-y-0.5 hover:shadow-lg ${
            statusFilter === 'PREPARING' ? 'ring-2 ring-blue-500' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              Preparing Orders
            </p>
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-blue-950">{counts.preparing}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'DELIVERED' ? '' : 'DELIVERED')}
          className={`rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 text-left shadow-md shadow-emerald-100/80 transition-all hover:-translate-y-0.5 hover:shadow-lg ${
            statusFilter === 'DELIVERED' ? 'ring-2 ring-emerald-500' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              Delivered Orders
            </p>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-emerald-950">{counts.delivered}</p>
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          load().catch(() => { });
        }}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-sand bg-white p-4 shadow-sm"
      >
        <div className="min-w-[220px] flex-1">
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-stone">
            Search
          </label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order #, tracking code, customer..."
            className="w-full rounded-md border border-sand bg-white px-3.5 py-2 text-sm focus:border-espresso focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-stone">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-sand bg-white px-3 py-2 text-sm focus:border-espresso focus:outline-none"
          >
            <option value="">All Statuses</option>
            {ORDER_MANAGEMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-stone">
            From Date
          </label>
          <input
            type="date"
            aria-label="From Date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-md border border-sand bg-white px-3 py-2 text-sm focus:border-espresso focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-stone">
            To Date
          </label>
          <input
            type="date"
            aria-label="To Date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-md border border-sand bg-white px-3 py-2 text-sm focus:border-espresso focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="sm" className="rounded-md">
            Filter
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={downloadOrdersPdf} className="rounded-md">
            Download PDF
          </Button>
          {(statusFilter || search || fromDate || toDate) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-md"
              onClick={() => {
                setStatusFilter('');
                setSearch('');
                setFromDate('');
                setToDate('');
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </form>

      {error && (
        <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}

      {selectedOrder && (
        <div className="space-y-4 rounded-xl border border-espresso/25 bg-white p-4 shadow-md sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h2 className="break-words font-serif text-xl text-espresso sm:text-2xl">
                {selectedOrder.orderNumber}{' '}
                <span className="block text-sm font-sans text-stone sm:inline sm:text-xl sm:font-serif sm:text-espresso">
                  ({selectedOrder.trackingCode})
                </span>
              </h2>
              <p className="mt-1 break-all text-xs text-stone">
                {selectedOrder.customerName} · {selectedOrder.customerPhone} ·{' '}
                {selectedOrder.customerEmail}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => openPrintableInvoice(selectedOrder)}>
                Print Invoice
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelectedOrder(null)}>
                Close
              </Button>
            </div>
          </div>

          <div className="text-xs text-stone">
            Delivery: {selectedOrder.shippingAddress?.houseNumber},{' '}
            {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city} -{' '}
            {selectedOrder.shippingAddress?.pinCode}
          </div>

          <ul className="divide-y divide-sand border-y border-sand text-sm">
            {selectedOrder.items.map((item) => (
              <li key={item.id} className="flex justify-between py-2">
                <span>
                  {item.productName} ({item.size} / {item.color}) × {item.quantity}
                </span>
                <span>{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <form onSubmit={handleStatusUpdate} className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
            <div>
              <label className="mb-1 block text-[11px] uppercase">New Status</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="w-full rounded-md border border-sand bg-white px-3 py-2 text-sm"
                required
              >
                <option value="">Select status...</option>
                {ORDER_MANAGEMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase">Status Note (Optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional note..."
                className="w-full rounded-md border border-sand px-3 py-2 text-sm"
              />
            </div>
            <div>
              <Button type="submit" size="sm" className="w-full rounded-md sm:w-auto">
                Update Status
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-sand bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sand bg-alabaster/80 text-[11px] uppercase tracking-wider text-charcoal">
            <tr>
              <th className="p-3.5">Order </th>
              <th className="p-3.5">Tracking</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5">Payment</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Total</th>
              <th className="p-3.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {orders.map((ord) => (
              <tr key={ord.id} className="transition-colors hover:bg-alabaster/50">
                <td className="p-3.5 font-medium">{ord.orderNumber}</td>
                <td className="p-3.5 font-mono text-xs">{ord.trackingCode}</td>
                <td className="p-3.5">
                  <p>{ord.customerName}</p>
                  <p className="text-xs text-stone">{ord.customerPhone}</p>
                </td>
                <td className="p-3.5 text-xs text-stone">{formatDate(ord.createdAt)}</td>
                <td className="p-3.5">
                  <Badge variant={ord.paymentStatus.includes('SUCCESS') || ord.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                    {ord.paymentStatus}
                  </Badge>
                </td>
                <td className="p-3.5">
                  <Badge variant="gold">{ord.orderStatus}</Badge>
                </td>
                <td className="p-3.5 font-semibold">{formatPrice(ord.totalAmount)}</td>
                <td className="p-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {ord.orderStatus === 'PENDING' && (
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => quickAcceptOrder(ord.id)}
                      >
                        Accept
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedOrder(ord);
                        setNextStatus(ord.orderStatus === 'PENDING' ? 'PREPARING' : ord.orderStatus);
                      }}
                    >
                      Manage
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-sand bg-white px-4 py-3 text-xs shadow-sm">
          <span className="text-stone">
            Page {meta.page} of {meta.totalPages} ({meta.total} orders)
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
