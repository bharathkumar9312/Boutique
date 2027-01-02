'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch, ApiClientError } from '@/lib/api';
import { formatPrice, getEffectivePrice } from '@/lib/format';
import { Button, buttonClassName } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { OrderConfetti } from '@/components/storefront/OrderConfetti';
import { FaqAccordion, type FaqItem } from '@/components/storefront/FaqAccordion';
import type { Product } from '@/types';

const CHECKOUT_FAQS: FaqItem[] = [
  {
    question: 'What payment methods are supported?',
    answer:
      'You can pay securely via UPI, Credit/Debit Cards, Net Banking, or Wallets. Your order is confirmed once payment succeeds.',
  },
  {
    question: 'When is shipping free?',
    answer:
      'Orders meeting our free-delivery threshold qualify automatically for complimentary shipping; otherwise a flat delivery fee is shown above.',
  },
  {
    question: 'How long will delivery take?',
    answer:
      'Orders dispatch within 1–2 business days after owner confirmation and typically arrive in 2–7 business days depending on your pin code.',
  },
  {
    question: 'Can I track or change my order later?',
    answer:
      'Yes, you will receive an Order Number and Tracking Code immediately after checkout to track progress on the Track Order page.',
  },
];

interface SavedAddress {
  id: string;
  label?: string | null;
  recipientName: string;
  phone: string;
  houseNumber: string;
  street: string;
  area: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  deliveryInstructions?: string | null;
  isDefault: boolean;
}

interface DeliverySettings {
  flatDeliveryCharge: string | number;
  freeDeliveryThreshold: string | number;
  isFreeDeliveryEnabled: boolean;
}

interface CheckoutLineItem {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  lineSubtotal: number;
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="container-boutique py-16 text-center text-sm text-stone">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const isBuyNow = searchParams.get('mode') === 'buy_now';
  const buyNowSlug = searchParams.get('slug') || '';
  const buyNowProductId = searchParams.get('productId') || '';
  const buyNowVariantId = searchParams.get('variantId') || '';
  const buyNowQty = Math.max(1, Number(searchParams.get('quantity') || '1') || 1);

  const { user, accessToken, cart, refreshCart, isLoading } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [buyNowItem, setBuyNowItem] = useState<CheckoutLineItem | null>(null);
  const [buyNowLoading, setBuyNowLoading] = useState(isBuyNow);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showNewAddress, setShowNewAddress] = useState(false);

  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    recipientName: '',
    phone: '',
    houseNumber: '',
    street: '',
    area: '',
    city: '',
    district: '',
    state: '',
    pinCode: '',
    deliveryInstructions: '',
  });

  const [deliverySettings, setDeliverySettings] = useState<DeliverySettings>({
    flatDeliveryCharge: 99,
    freeDeliveryThreshold: 1999,
    isFreeDeliveryEnabled: true,
  });
  const [deliveryLoaded, setDeliveryLoaded] = useState(false);
  const [paymentInit, setPaymentInit] = useState<{
    provider: 'DEMO' | 'RAZORPAY';
    paymentId: string;
    amount: number;
  } | null>(null);

  const [completedOrder, setCompletedOrder] = useState<{
    orderNumber: string;
    trackingCode: string;
    totalAmount: string | number;
  } | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.fullName);
      setCustomerEmail((prev) => prev || user.email);
      setCustomerPhone((prev) => prev || user.phone || '');
      apiFetch<{ data: SavedAddress[] }>('/addresses', {
        accessToken: accessToken ?? undefined,
      })
        .then((res) => {
          setAddresses(res.data);
          const def = res.data.find((a) => a.isDefault) || res.data[0];
          if (def) setSelectedAddressId(def.id);
          else setShowNewAddress(true);
        })
        .catch(() => {});
    }
    apiFetch<{ data: DeliverySettings }>('/delivery', { cache: 'no-store' })
      .then((res) => {
        if (res.data) setDeliverySettings(res.data);
      })
      .catch(() => {})
      .finally(() => setDeliveryLoaded(true));
  }, [user, accessToken]);

  useEffect(() => {
    if (!isBuyNow || !buyNowSlug || !buyNowVariantId) {
      setBuyNowLoading(false);
      return;
    }
    setBuyNowLoading(true);
    apiFetch<{ data: { product: Product } }>(`/products/${encodeURIComponent(buyNowSlug)}`)
      .then((res) => {
        const p = res.data.product;
        const variant = p.variants.find((v) => v.id === buyNowVariantId);
        if (p && variant) {
          const unitPrice = getEffectivePrice(p.price, p.offerPrice);
          setBuyNowItem({
            id: variant.id,
            productId: p.id,
            variantId: variant.id,
            productName: p.name,
            size: variant.size,
            color: variant.color,
            unitPrice,
            quantity: buyNowQty,
            lineSubtotal: Number((unitPrice * buyNowQty).toFixed(2)),
          });
        }
      })
      .catch(() => setBuyNowItem(null))
      .finally(() => setBuyNowLoading(false));
  }, [isBuyNow, buyNowSlug, buyNowVariantId, buyNowQty]);

  if (isLoading || buyNowLoading) {
    return <div className="container-boutique py-16 text-center text-sm text-stone">Loading checkout...</div>;
  }

  if (!user) {
    return (
      <div className="container-boutique py-16 text-center">
        <h1 className="font-serif text-3xl text-espresso">Checkout</h1>
        <p className="mt-3 text-sm text-stone">Please sign in to complete your order.</p>
        <Link
          href="/login?redirect=/checkout&reason=auth_required"
          className={buttonClassName({ variant: 'primary', size: 'lg', className: 'mt-6' })}
        >
          Sign In to Continue
        </Link>
      </div>
    );
  }

  if (completedOrder) {
    return (
      <div className="container-boutique py-16">
        <OrderConfetti />
        <div className="mx-auto max-w-xl border border-sand bg-white p-10 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">Order Confirmed</p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-espresso">
            Thank You for Your Order
          </h1>
          <p className="mt-4 text-sm text-stone">
            Your order has been placed and confirmed. Save your tracking code below to follow delivery updates.
          </p>
          <div className="mt-6 space-y-2 border border-sand bg-alabaster p-5 text-sm">
            <p>
              <span className="text-stone">Order Number:</span>{' '}
              <strong className="text-espresso">{completedOrder.orderNumber}</strong>
            </p>
            <p>
              <span className="text-stone">Tracking Code:</span>{' '}
              <strong className="text-espresso">{completedOrder.trackingCode}</strong>
            </p>
            <p>
              <span className="text-stone">Total Paid:</span>{' '}
              <strong className="text-espresso">{formatPrice(completedOrder.totalAmount)}</strong>
            </p>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href={`/track-order?code=${encodeURIComponent(completedOrder.trackingCode)}`}
              className={buttonClassName({ variant: 'primary', size: 'lg' })}
            >
              Track Order
            </Link>
            <Link
              href="/shop"
              className={buttonClassName({ variant: 'outline', size: 'lg' })}
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const items: CheckoutLineItem[] = isBuyNow
    ? buyNowItem
      ? [buyNowItem]
      : []
    : (cart?.items ?? []);

  if (items.length === 0) {
    return (
      <div className="container-boutique py-16 text-center">
        <h1 className="font-serif text-3xl text-espresso">
          {isBuyNow ? 'Selected Product Unavailable' : 'Your Bag is Empty'}
        </h1>
        <Link
          href="/shop"
          className={buttonClassName({ variant: 'primary', size: 'lg', className: 'mt-6' })}
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  const subtotal = isBuyNow
    ? items.reduce((sum, item) => sum + item.lineSubtotal, 0)
    : (cart?.subtotal ?? 0);
  const directItemPayload =
    isBuyNow && buyNowItem
      ? {
          productId: buyNowProductId || buyNowItem.productId,
          variantId: buyNowItem.variantId,
          quantity: buyNowItem.quantity,
        }
      : undefined;
  const freeThreshold = Number(deliverySettings.freeDeliveryThreshold || 0);
  const flatCharge = Number(deliverySettings.flatDeliveryCharge || 0);
  const qualifiesForFreeDelivery =
    Boolean(deliverySettings.isFreeDeliveryEnabled) && subtotal >= freeThreshold;
  const deliveryCharge = qualifiesForFreeDelivery ? 0 : flatCharge;
  const finalAmount = subtotal + deliveryCharge;

  const saveNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await apiFetch<{ data: SavedAddress }>('/addresses', {
        method: 'POST',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({
          ...newAddress,
          recipientName: newAddress.recipientName || customerName,
          phone: newAddress.phone || customerPhone,
          isDefault: addresses.length === 0,
        }),
      });
      setAddresses((prev) => [res.data, ...prev]);
      setSelectedAddressId(res.data.id);
      setShowNewAddress(false);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to save address.');
    } finally {
      setBusy(false);
    }
  };

  const initPayment = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await apiFetch<{
        data: { provider: 'DEMO' | 'RAZORPAY'; paymentId: string; amount: number };
      }>('/payments/checkout/init', {
        method: 'POST',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify(
          directItemPayload ? { directItem: directItemPayload } : {}
        ),
      });
      setPaymentInit(res.data);
      setStep(4);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to initialize payment.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoOutcome = async (outcome: 'SUCCESS' | 'FAILED') => {
    if (!paymentInit) return;
    setError(null);
    setBusy(true);
    try {
      const res = await apiFetch<{
        data: {
          status: string;
          order: { orderNumber: string; trackingCode: string; totalAmount: number } | null;
        };
      }>('/payments/demo/complete', {
        method: 'POST',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({
          paymentId: paymentInit.paymentId,
          outcome,
          customerName,
          customerEmail,
          customerPhone,
          addressId: selectedAddressId,
          ...(directItemPayload ? { directItem: directItemPayload } : {}),
        }),
      });

      if (res.data.status === 'DEMO_FAILED') {
        setError('Demo payment failed as simulated. Your bag items are preserved; you may retry.');
        setPaymentInit(null);
        setStep(3);
      } else if (res.data.order) {
        await refreshCart();
        setCompletedOrder(res.data.order);
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Payment processing failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-boutique overflow-x-hidden py-8 sm:py-12">
      <h1 className="border-b border-sand pb-5 font-serif text-3xl font-medium text-espresso sm:text-4xl">
        Checkout
      </h1>

      {/* Stepper */}
      <div className="mt-6 flex flex-wrap gap-3 text-xs uppercase tracking-wider">
        {[
          { num: 1, label: '1. Customer Info' },
          { num: 2, label: '2. Delivery Address' },
          { num: 3, label: '3. Order Summary' },
          { num: 4, label: '4. Payment' },
        ].map((s) => (
          <span
            key={s.num}
            className={`border px-3.5 py-1.5 ${
              step === s.num
                ? 'border-espresso bg-espresso text-ivory'
                : step > s.num
                ? 'border-gold bg-gold/10 text-gold-dark'
                : 'border-sand bg-white text-stone'
            }`}
          >
            {s.label}
          </span>
        ))}
      </div>

      {error && (
        <div className="mt-6 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-3 lg:gap-10">
        <div className="min-w-0 lg:col-span-2">
          {/* Step 1 */}
          {step === 1 && (
            <div className="space-y-4 border border-sand bg-white p-4 sm:p-6">
              <h2 className="font-serif text-2xl text-espresso">Customer Information</h2>
              <Input
                label="Full Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                required
              />
              <Input
                label="Phone Number"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
              />
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/cart"
                  className={buttonClassName({ variant: 'outline', size: 'md' })}
                >
                  Back
                </Link>
                <Button
                  onClick={() => {
                    if (!customerName || !customerEmail || !customerPhone) {
                      setError('Please fill in all customer contact fields.');
                      return;
                    }
                    setError(null);
                    setStep(2);
                  }}
                >
                  Continue to Delivery Address
                </Button>
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div className="space-y-5 border border-sand bg-white p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-2xl text-espresso">Delivery Address</h2>
                <button
                  type="button"
                  onClick={() => setShowNewAddress(!showNewAddress)}
                  className="text-xs font-medium uppercase tracking-wider text-gold-dark underline"
                >
                  {showNewAddress ? 'Select Saved Address' : '+ Add New Address'}
                </button>
              </div>

              {!showNewAddress && addresses.length > 0 && (
                <div className="space-y-3">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`block cursor-pointer border p-4 ${
                        selectedAddressId === addr.id
                          ? 'border-espresso bg-alabaster'
                          : 'border-sand bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="addressId"
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="mt-1 accent-espresso"
                        />
                        <div className="min-w-0 text-sm break-words">
                          <p className="font-medium text-espresso">
                            {addr.recipientName} {addr.label ? `(${addr.label})` : ''}
                          </p>
                          <p className="mt-0.5 text-stone">
                            {addr.houseNumber}, {addr.street}, {addr.area}, {addr.city},{' '}
                            {addr.district}, {addr.state} - {addr.pinCode}
                          </p>
                          <p className="mt-0.5 text-xs text-stone">Phone: {addr.phone}</p>
                        </div>
                      </div>
                    </label>
                  ))}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button variant="outline" onClick={() => setStep(1)}>
                      Back
                    </Button>
                    <Button
                      onClick={() => {
                        if (!selectedAddressId) {
                          setError('Please select a delivery address.');
                          return;
                        }
                        setError(null);
                        setStep(3);
                      }}
                    >
                      Continue to Order Summary
                    </Button>
                  </div>
                </div>
              )}

              {(showNewAddress || addresses.length === 0) && (
                <form onSubmit={saveNewAddress} className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Recipient Name"
                    value={newAddress.recipientName || customerName}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, recipientName: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Phone"
                    value={newAddress.phone || customerPhone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    required
                  />
                  <Input
                    label="House / Door No."
                    value={newAddress.houseNumber}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, houseNumber: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Street"
                    value={newAddress.street}
                    onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                    required
                  />
                  <Input
                    label="Area / Locality"
                    value={newAddress.area}
                    onChange={(e) => setNewAddress({ ...newAddress, area: e.target.value })}
                    required
                  />
                  <Input
                    label="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    required
                  />
                  <Input
                    label="District"
                    value={newAddress.district}
                    onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                    required
                  />
                  <Input
                    label="State"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                    required
                  />
                  <Input
                    label="PIN Code (6 digits)"
                    value={newAddress.pinCode}
                    onChange={(e) => setNewAddress({ ...newAddress, pinCode: e.target.value })}
                    required
                  />
                  <Input
                    label="Delivery Instructions (Optional)"
                    value={newAddress.deliveryInstructions}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, deliveryInstructions: e.target.value })
                    }
                  />
                  <div className="sm:col-span-2 flex flex-wrap gap-3 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </Button>
                    <Button type="submit" isLoading={busy}>
                      Save Address
                    </Button>
                    {addresses.length > 0 && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setShowNewAddress(false)}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div className="border border-sand bg-white p-6 space-y-5">
              <h2 className="font-serif text-2xl text-espresso">Review Order Summary</h2>
              <div className="divide-y divide-sand">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between py-3 text-sm">
                    <div>
                      <p className="font-medium text-espresso">{item.productName}</p>
                      <p className="text-xs text-stone">
                        {item.size} / {item.color} · Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                      </p>
                    </div>
                    <p className="font-medium">{formatPrice(item.lineSubtotal)}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button isLoading={busy} onClick={initPayment}>
                  Proceed to Payment
                </Button>
              </div>
            </div>
          )}

          {/* Step 4 */}
          {step === 4 && paymentInit && (
            <div className="border border-sand bg-white p-6 space-y-5">
              {paymentInit.provider === 'DEMO' ? (
                <>
                  <div className="border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
                    <strong className="uppercase tracking-wider">Demo Payment Mode</strong>
                    <p className="mt-1">
                      No real money is charged in this mode. Use the buttons below to simulate payment success or failure.
                    </p>
                  </div>
                  <p className="text-sm text-charcoal">
                    Payable Amount: <strong>{formatPrice(paymentInit.amount)}</strong>
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => setStep(3)}
                    >
                      Back
                    </Button>
                    <Button
                      isLoading={busy}
                      onClick={() => handleDemoOutcome('SUCCESS')}
                    >
                      Simulate Payment Success
                    </Button>
                    <Button
                      variant="danger"
                      isLoading={busy}
                      onClick={() => handleDemoOutcome('FAILED')}
                    >
                      Simulate Payment Failure
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-3 text-sm">
                  <h2 className="font-serif text-2xl text-espresso">Razorpay Checkout Ready</h2>
                  <p className="text-stone">
                    Razorpay order created. Complete payment via the Razorpay Checkout modal in live mode.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setStep(3)}
                  >
                    Back
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Summary Sidebar */}
        <aside className="min-w-0 h-fit border border-sand bg-white p-4 sm:p-6">
          <h2 className="font-serif text-2xl text-espresso">Order Totals</h2>
          <div className="mt-4 divide-y divide-sand border-b border-sand pb-3 text-xs">
            {items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 py-2">
                <div>
                  <p className="font-medium text-espresso">{item.productName}</p>
                  <p className="text-stone">
                    Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                  </p>
                </div>
                <span className="shrink-0 font-medium text-espresso">
                  {formatPrice(item.lineSubtotal)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-3 border-b border-sand pb-4 text-sm">
            <div className="flex justify-between">
              <span className="text-stone">Product Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone">Delivery Charge</span>
              <span>
                {!deliveryLoaded && deliveryCharge === 0
                  ? 'Calculating...'
                  : deliveryCharge === 0
                  ? 'Free'
                  : formatPrice(deliveryCharge)}
              </span>
            </div>
            {deliverySettings.isFreeDeliveryEnabled && !qualifiesForFreeDelivery && freeThreshold > subtotal && (
              <p className="text-[11px] text-gold-dark">
                Add {formatPrice(freeThreshold - subtotal)} more for Free Delivery
              </p>
            )}
          </div>
          <div className="mt-4 flex justify-between text-base font-semibold text-espresso">
            <span>Final Payable</span>
            <span>{formatPrice(finalAmount)}</span>
          </div>

          <div className="mt-8 border-t border-sand pt-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-espresso">
              Checkout &amp; Delivery FAQs
            </h3>
            <FaqAccordion items={CHECKOUT_FAQS} compact defaultOpenIndex={0} />
          </div>
        </aside>
      </div>
    </div>
  );
}
