'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/components/providers/AppProviders';
import { useToast } from '@/components/providers/ToastProvider';
import { apiFetch, ApiClientError } from '@/lib/api';
import { buildWhatsAppUrl, formatPrice, resolveColorHex } from '@/lib/format';
import { ProductShareButton } from '@/components/storefront/ProductShareButton';
import { Button, buttonClassName } from '@/components/ui/Button';
import type { Product } from '@/types';

export function ProductDetailClient({
  product,
  whatsappNumber,
}: {
  product: Product;
  whatsappNumber: string;
}) {
  const router = useRouter();
  const { user, accessToken, cart, refreshCart } = useAuth();
  const { showError, showSuccess } = useToast();

  const images = product.images ?? [];
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const sizes = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.size))),
    [product.variants]
  );
  const colors = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.color))),
    [product.variants]
  );

  const firstInStock = product.variants.find((v) => v.stock > 0) || product.variants[0];
  const [selectedSize, setSelectedSize] = useState(firstInStock?.size || '');
  const [selectedColor, setSelectedColor] = useState(firstInStock?.color || '');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const selectedVariant = useMemo(
    () =>
      product.variants.find(
        (v) => v.size === selectedSize && v.color === selectedColor
      ),
    [product.variants, selectedSize, selectedColor]
  );

  const regularPrice = Number(product.price);
  const offerPrice = product.offerPrice != null ? Number(product.offerPrice) : null;
  const hasOffer = offerPrice != null && offerPrice < regularPrice;
  const activeImage = images[activeImageIdx] || images[0];

  const handleBagAction = async (redirectToCheckout: boolean) => {
    setFeedback(null);

    if (!selectedVariant) {
      const msg = 'Please select an available size and color.';
      setFeedback({ type: 'error', text: msg });
      showError(msg);
      return;
    }

    if (selectedVariant.stock < quantity) {
      const msg = `Only ${selectedVariant.stock} unit(s) available for this variant.`;
      setFeedback({ type: 'error', text: msg });
      showError(msg);
      return;
    }

    const buyNowUrl = `/checkout?mode=buy_now&slug=${encodeURIComponent(product.slug)}&productId=${encodeURIComponent(product.id)}&variantId=${encodeURIComponent(selectedVariant.id)}&quantity=${quantity}`;

    if (!user) {
      const intended = redirectToCheckout ? buyNowUrl : `/products/${product.slug}`;
      router.push(
        `/login?redirect=${encodeURIComponent(intended)}&reason=auth_required`
      );
      return;
    }

    if (redirectToCheckout) {
      router.push(buyNowUrl);
      return;
    }

    setLoading(true);
    try {
      const existingInCart = cart?.items.find(
        (item) => item.variantId === selectedVariant.id
      );

      if (existingInCart && existingInCart.quantity + quantity > selectedVariant.stock) {
        const msg = `You already have ${existingInCart.quantity} unit(s) in your bag (only ${selectedVariant.stock} in stock).`;
        setFeedback({ type: 'error', text: msg });
        showError(msg);
        return;
      }

      await apiFetch('/cart/items', {
        method: 'POST',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({
          productId: product.id,
          variantId: selectedVariant.id,
          quantity,
        }),
      });
      await refreshCart();
      setFeedback({ type: 'success', text: 'Added to your shopping bag.' });
      showSuccess('Added to your shopping bag.');
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Unable to add to bag.';
      setFeedback({ type: 'error', text: msg });
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  const productUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `${process.env.NEXT_PUBLIC_SITE_URL || ''}/products/${product.slug}`;

  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hello, I am interested in ${product.name} (${product.sku}). Link: ${productUrl}`
  );

  const whatsappCustomisationUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hello, I would like to request customisation for ${product.name} (${product.sku}). Link: ${productUrl}`
  );

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {/* Product Images (1 to 3) — Vertical thumbnails on left, main image on right */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-start">
        {images.length > 1 && (
          <div className="flex flex-row gap-3 sm:w-20 sm:shrink-0 sm:flex-col">
            {images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`relative aspect-[3/4] w-20 overflow-hidden rounded-md border-2 transition-all sm:w-full ${
                  idx === activeImageIdx
                    ? 'border-gold opacity-100 shadow-sm'
                    : 'border-sand opacity-75 hover:border-espresso hover:opacity-100'
                }`}
              >
                <Image
                  src={img.url}
                  alt={img.altText || `${product.name} view ${idx + 1}`}
                  fill
                  sizes="96px"
                  className="object-cover object-top"
                />
              </button>
            ))}
          </div>
        )}

        <div className="relative aspect-[3/4] w-full flex-1 overflow-hidden rounded-xl border border-sand bg-alabaster">
          {activeImage ? (
            <Image
              src={activeImage.url}
              alt={activeImage.altText || product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-top"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-stone">
              No image available
            </div>
          )}
        </div>
      </div>

      {/* Product Information */}
      <div className="flex flex-col">
        <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">
          {product.category?.name} · SKU: {product.sku}
          {product.setCount ? ` · ${product.setCount}` : ''}
        </p>
        <div className="mt-2 flex items-start justify-between gap-3">
          <h1 className="font-serif text-3xl font-medium text-espresso sm:text-4xl">
            {product.name}
          </h1>
          <div className="shrink-0 pt-1">
            <ProductShareButton
              productName={product.name}
              productSlug={product.slug}
              variant="icon"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline gap-3">
          <span className="text-2xl font-semibold text-espresso">
            {formatPrice(hasOffer ? offerPrice! : regularPrice)}
          </span>
          {hasOffer && (
            <>
              <span className="text-base text-stone">
                MRP <span className="line-through">{formatPrice(regularPrice)}</span>
              </span>
              <span className="border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800">
                {Math.round(((regularPrice - offerPrice!) / regularPrice) * 100)}% OFF
              </span>
            </>
          )}
        </div>

        <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-charcoal">
          {product.description}
        </p>

        {/* Size Selector */}
        <div className="mt-8">
          <label className="block text-xs font-semibold uppercase tracking-wider text-espresso">
            Size: <span className="font-normal text-stone">{selectedSize}</span>
          </label>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {sizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => {
                  setSelectedSize(sz);
                  setQuantity(1);
                }}
                className={`min-h-[38px] min-w-[48px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                  selectedSize === sz
                    ? 'border-espresso bg-espresso text-ivory'
                    : 'border-sand bg-white text-charcoal hover:border-espresso'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Color Selector */}
        <div className="mt-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-espresso">
            Color: <span className="font-normal text-stone">{selectedColor}</span>
          </label>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {colors.map((clr) => {
              const matchingVariant = product.variants.find((v) => v.color === clr);
              const hex = resolveColorHex(clr, matchingVariant?.colorHex);
              return (
                <button
                  key={clr}
                  type="button"
                  onClick={() => {
                    setSelectedColor(clr);
                    setQuantity(1);
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                    selectedColor === clr
                      ? 'border-espresso bg-espresso text-ivory'
                      : 'border-sand bg-white text-charcoal hover:border-espresso'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                    style={{ backgroundColor: hex }}
                  />
                  {clr}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stock Status */}
        <div className="mt-5 text-xs">
          {selectedVariant ? (
            selectedVariant.stock > 0 ? (
              <span className="font-medium text-emerald-800">
                In Stock ({selectedVariant.stock} available)
              </span>
            ) : (
              <span className="font-medium text-red-700">
                Out of Stock for {selectedSize} / {selectedColor}
              </span>
            )
          ) : (
            <span className="font-medium text-amber-800">
              This size & color combination is unavailable
            </span>
          )}
        </div>

        {/* Quantity Selector */}
        {selectedVariant && selectedVariant.stock > 0 && (
          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-espresso">
              Quantity
            </span>
            <div className="flex items-center overflow-hidden rounded-lg border border-sand bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 items-center justify-center text-sm font-medium transition-colors hover:bg-alabaster"
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="flex h-10 min-w-[40px] items-center justify-center border-x border-sand px-3 text-sm font-medium">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(selectedVariant.stock, q + 1))
                }
                className="flex h-10 w-10 items-center justify-center text-sm font-medium transition-colors hover:bg-alabaster"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>
        )}

        {feedback && (
          <div
            className={`mt-5 border px-4 py-3 text-xs ${
              feedback.type === 'error'
                ? 'border-red-300 bg-red-50 text-red-800'
                : 'border-emerald-300 bg-emerald-50 text-emerald-800'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Button
            size="lg"
            isLoading={loading}
            disabled={!selectedVariant || selectedVariant.stock === 0}
            onClick={() => handleBagAction(false)}
          >
            <ShoppingBag className="mr-2 h-4 w-4" />
            Add to Bag
          </Button>
          <Button
            size="lg"
            variant="secondary"
            isLoading={loading}
            disabled={!selectedVariant || selectedVariant.stock === 0}
            onClick={() => handleBagAction(true)}
          >
            Buy Now
          </Button>
        </div>

        {/* Customisation WhatsApp Box */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-sand py-4">
          <p className="text-sm text-charcoal">
            &bull; For any customisation, reach out to us on WhatsApp
          </p>
          <a
            href={whatsappCustomisationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-red-800 px-5 py-2 text-xs font-medium tracking-wide text-white transition-colors hover:bg-red-900"
          >
            <MessageCircle className="h-4 w-4" />
            For customisation
          </a>
        </div>
      </div>
    </div>
  );
}
