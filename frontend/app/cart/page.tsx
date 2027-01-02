'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch, ApiClientError } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { Button, buttonClassName } from '@/components/ui/Button';

export default function CartPage() {
  const { user, accessToken, cart, isLoading, refreshCart } = useAuth();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (isLoading) {
    return <div className="container-boutique py-16 text-center text-sm text-stone">Loading bag...</div>;
  }

  if (!user) {
    return (
      <div className="container-boutique py-16 text-center">
        <h1 className="font-serif text-3xl text-espresso">Your Shopping Bag</h1>
        <p className="mt-3 text-sm text-stone">
          Please sign in to view your saved shopping bag and proceed to checkout.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            href="/login?redirect=/cart"
            className={buttonClassName({ variant: 'primary', size: 'lg' })}
          >
            Sign In
          </Link>
          <Link
            href="/register?redirect=/cart"
            className={buttonClassName({ variant: 'outline', size: 'lg' })}
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  const updateItem = async (itemId: string, payload: { quantity?: number; variantId?: string }) => {
    setError(null);
    setBusyId(itemId);
    try {
      await apiFetch(`/cart/items/${itemId}`, {
        method: 'PATCH',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify(payload),
      });
      await refreshCart();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to update item.');
    } finally {
      setBusyId(null);
    }
  };

  const removeItem = async (itemId: string) => {
    setError(null);
    setBusyId(itemId);
    try {
      await apiFetch(`/cart/items/${itemId}`, {
        method: 'DELETE',
        accessToken: accessToken ?? undefined,
      });
      await refreshCart();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to remove item.');
    } finally {
      setBusyId(null);
    }
  };

  const items = cart?.items ?? [];

  return (
    <div className="container-boutique py-12">
      <h1 className="border-b border-sand pb-5 font-serif text-4xl font-medium text-espresso">
        Shopping Bag ({cart?.totalQuantity ?? 0})
      </h1>

      {error && (
        <div className="mt-6 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-10 border border-sand bg-white p-12 text-center">
          <p className="font-serif text-2xl text-espresso">Your bag is currently empty</p>
          <Link
            href="/shop"
            className={buttonClassName({ variant: 'primary', size: 'lg', className: 'mt-6' })}
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 border border-sand bg-white p-5 sm:flex-row"
              >
                <div className="relative h-32 w-24 shrink-0 overflow-hidden bg-alabaster">
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-serif text-xl font-medium text-espresso hover:text-gold-dark"
                      >
                        {item.productName}
                      </Link>
                      <p className="mt-0.5 text-xs text-stone">
                        SKU: {item.sku} · Unit Price: {formatPrice(item.unitPrice)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove item"
                      className="p-1 text-stone hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={item.variantId}
                        disabled={busyId === item.id}
                        onChange={(e) => updateItem(item.id, { variantId: e.target.value })}
                        className="border border-sand bg-white px-2.5 py-1.5 text-xs"
                      >
                        {item.availableVariants.map((v) => (
                          <option key={v.id} value={v.id} disabled={v.stock === 0}>
                            {v.size} / {v.color} ({v.stock} left)
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center overflow-hidden rounded-lg border border-sand">
                        <button
                          type="button"
                          disabled={busyId === item.id || item.quantity <= 1}
                          onClick={() => updateItem(item.id, { quantity: item.quantity - 1 })}
                          className="flex h-8 w-8 items-center justify-center text-xs hover:bg-alabaster disabled:opacity-40"
                        >
                          -
                        </button>
                        <span className="flex h-8 min-w-[32px] items-center justify-center border-x border-sand px-2 text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={busyId === item.id || item.quantity >= item.availableStock}
                          onClick={() => updateItem(item.id, { quantity: item.quantity + 1 })}
                          className="flex h-8 w-8 items-center justify-center text-xs hover:bg-alabaster disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-sm font-semibold text-espresso">
                        {formatPrice(item.lineSubtotal)}
                      </p>
                      {item.availableStock > 0 ? (
                        <Link
                          href={`/checkout?mode=buy_now&slug=${encodeURIComponent(item.slug)}&productId=${encodeURIComponent(item.productId)}&variantId=${encodeURIComponent(item.variantId)}&quantity=${item.quantity}`}
                          className={buttonClassName({ variant: 'primary', size: 'sm' })}
                        >
                          Buy Now
                        </Link>
                      ) : (
                        <span className="text-xs font-medium uppercase tracking-wider text-red-600">
                          Out of Stock
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit border border-sand bg-white p-6">
            <h2 className="font-serif text-2xl font-medium text-espresso">Bag Summary</h2>
            <div className="mt-5 space-y-3 border-b border-sand pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-stone">Total Quantity</span>
                <span>{cart?.totalQuantity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone">Subtotal</span>
                <span className="font-semibold text-espresso">
                  {formatPrice(cart?.subtotal ?? 0)}
                </span>
              </div>
              <p className="text-xs text-stone">
                Delivery charges are calculated at checkout based on boutique shipping rules.
              </p>
            </div>
            <Link href="/checkout" className="mt-6 block">
              <Button size="lg" className="w-full">
                Proceed to Checkout
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
