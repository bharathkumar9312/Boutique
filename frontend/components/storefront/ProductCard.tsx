import Link from 'next/link';
import Image from 'next/image';
import { formatPrice, resolveColorHex } from '@/lib/format';
import { QuickAddToBagButton } from '@/components/storefront/QuickAddToBagButton';
import { ProductShareButton } from '@/components/storefront/ProductShareButton';
import type { Product } from '@/types';

export function ProductCard({ product }: { product: Product }) {
  const primaryImage = product.images?.find((img) => img.isPrimary) || product.images?.[0];
  const regularPrice = Number(product.price);
  const offerPrice = product.offerPrice != null ? Number(product.offerPrice) : null;
  const hasOffer = offerPrice != null && offerPrice < regularPrice;
  const totalStock = product.variants?.reduce((sum, v) => sum + v.stock, 0) ?? 0;
  const colorSwatches = Array.from(
    new Map(
      (product.variants ?? [])
        .filter((v) => v.color?.trim())
        .map((v) => [
          v.color.trim().toLowerCase(),
          { color: v.color.trim(), hex: resolveColorHex(v.color, v.colorHex) },
        ])
    ).values()
  );

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-sand bg-white transition-shadow hover:shadow-md">
      <div className="absolute right-2.5 top-2.5 z-20">
        <ProductShareButton
          productName={product.name}
          productSlug={product.slug}
          variant="icon"
        />
      </div>
      <Link href={`/products/${product.slug}`} className="block">
        <div className="glass-shine relative aspect-[4/5] w-full overflow-hidden rounded-t-xl bg-alabaster sm:aspect-[3/4]">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.altText || product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-stone">
              No Image
            </div>
          )}

          {totalStock === 0 && (
            <span className="absolute left-3 top-3 bg-espresso/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-ivory">
              Sold Out
            </span>
          )}
          {hasOffer && totalStock > 0 && (
            <span className="absolute left-3 top-3 bg-gold px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white">
              Offer
            </span>
          )}
        </div>

        <div className="p-2.5 sm:p-4">
          <p className="truncate text-[10px] uppercase tracking-[0.12em] text-stone sm:text-[11px] sm:tracking-[0.15em]">
            {product.category?.name || 'Boutique'} · {product.sku}
            {product.setCount ? ` · ${product.setCount}` : ''}
          </p>
          <h3 className="mt-0.5 line-clamp-1 font-serif text-base font-medium text-espresso group-hover:text-gold-dark sm:mt-1 sm:text-lg">
            {product.name}
          </h3>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:mt-2 sm:gap-2">
            <span className="text-sm font-semibold text-espresso">
              {formatPrice(hasOffer ? offerPrice! : regularPrice)}
            </span>
            {hasOffer && (
              <>
                <span className="text-[11px] text-stone sm:text-xs">
                  MRP <span className="line-through">{formatPrice(regularPrice)}</span>
                </span>
                <span className="text-[10px] font-medium text-emerald-700 sm:text-[11px]">
                  {Math.round(((regularPrice - offerPrice!) / regularPrice) * 100)}% off
                </span>
              </>
            )}
          </div>
          {colorSwatches.length > 0 && (
            <div className="mt-1.5 flex items-center gap-1.5 sm:mt-2.5 sm:gap-2" aria-label="Available colors">
              {colorSwatches.slice(0, 6).map((swatch, idx) => (
                <span
                  key={swatch.color}
                  title={swatch.color}
                  className={`inline-block h-3.5 w-3.5 rounded-full border border-black/15 sm:h-4 sm:w-4 ${
                    idx === 0 ? 'ring-1 ring-espresso ring-offset-1 sm:ring-offset-2' : ''
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
              {colorSwatches.length > 6 && (
                <span className="text-[10px] font-medium text-stone sm:text-[11px]">
                  +{colorSwatches.length - 6}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>

      <QuickAddToBagButton
        productId={product.id}
        productSlug={product.slug}
        variants={product.variants ?? []}
      />
    </div>
  );
}
