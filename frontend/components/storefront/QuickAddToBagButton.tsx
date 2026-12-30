'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag } from 'lucide-react';
import { useAuth } from '@/components/providers/AppProviders';
import { useToast } from '@/components/providers/ToastProvider';
import { buttonClassName } from '@/components/ui/Button';
import { apiFetch, ApiClientError } from '@/lib/api';
import type { ProductVariant } from '@/types';

interface QuickAddToBagButtonProps {
  productId: string;
  productSlug: string;
  variants: ProductVariant[];
}

export function QuickAddToBagButton({
  productId,
  productSlug,
  variants,
}: QuickAddToBagButtonProps) {
  const router = useRouter();
  const { user, accessToken, refreshCart } = useAuth();
  const { showError, showSuccess } = useToast();
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);

  const availableVariant = variants.find((v) => v.stock > 0);

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/products/${productSlug}`)}&reason=auth_required`
      );
      return;
    }

    if (!availableVariant) return;

    setBusy(true);
    try {
      await apiFetch('/cart/items', {
        method: 'POST',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({
          productId,
          variantId: availableVariant.id,
          quantity: 1,
        }),
      });
      await refreshCart();
      setAdded(true);
      showSuccess('Added to your shopping bag');
      setTimeout(() => setAdded(false), 1800);
    } catch (err) {
      showError(err instanceof ApiClientError ? err.message : 'Unable to add to bag');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="px-2.5 pb-2.5 sm:px-4 sm:pb-4">
      <button
        type="button"
        disabled={!availableVariant || busy}
        onClick={handleAdd}
        className={buttonClassName({
          variant: 'primary',
          size: 'sm',
          className: 'w-full sm:min-h-[42px] text-[11px] sm:text-xs uppercase tracking-widest',
        })}
      >
        <ShoppingBag className="h-3.5 w-3.5" />
        <span>
          {!availableVariant
            ? 'Sold Out'
            : busy
            ? 'Adding...'
            : added
            ? 'Added to Bag'
            : 'Add to Bag'}
        </span>
      </button>
    </div>
  );
}
