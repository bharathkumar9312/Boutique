'use client';

import React, { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AppProviders';
import { useToast } from '@/components/providers/ToastProvider';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button, buttonClassName } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { Category, Collection, Product } from '@/types';

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { accessToken } = useAuth();
  const { showError, showSuccess } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [setCount, setSetCount] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  const [images, setImages] = useState<Array<{ url: string; altText: string }>>([]);
  const [variants, setVariants] = useState<
    Array<{ id?: string; size: string; color: string; variantSku: string; stock: number }>
  >([]);

  const [busy, setBusy] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDirectUpload = async (idx: number, file: File) => {
    setError(null);
    setUploadingIdx(idx);
    try {
      const sigRes = await apiFetch<{
        data: {
          timestamp: number;
          signature: string;
          folder: string;
          cloudName: string;
          apiKey: string;
        };
      }>('/products/admin/upload-signature', {
        accessToken: accessToken ?? undefined,
      });
      const { timestamp, signature, folder, cloudName, apiKey } = sigRes.data;

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', apiKey);
      formData.append('timestamp', String(timestamp));
      formData.append('signature', signature);
      formData.append('folder', folder);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: 'POST', body: formData }
      );
      const uploaded = await uploadRes.json();
      if (!uploadRes.ok || !uploaded.secure_url) {
        throw new Error(uploaded?.error?.message || 'Cloudinary upload failed');
      }
      const next = [...images];
      next[idx].url = uploaded.secure_url;
      setImages(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploadingIdx(null);
    }
  };

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Product & { collections?: Array<{ collectionId: string }> } }>(
        `/products/admin/${id}`,
        { accessToken: accessToken ?? undefined }
      ),
      apiFetch<{ data: Category[] }>('/categories/admin/all', {
        accessToken: accessToken ?? undefined,
      }),
      apiFetch<{ data: Collection[] }>('/collections/admin/all', {
        accessToken: accessToken ?? undefined,
      }),
    ])
      .then(([prodRes, catRes, colRes]) => {
        const p = prodRes.data;
        setName(p.name);
        setSku(p.sku);
        setDescription(p.description);
        setPrice(String(p.price));
        setOfferPrice(p.offerPrice != null ? String(p.offerPrice) : '');
        setCategoryId(p.categoryId);
        setSetCount(p.setCount || '');
        setIsFeatured(p.isFeatured);
        setIsNewArrival(Boolean(p.isNewArrival));
        setIsActive(p.isActive);
        setSeoTitle(p.seoTitle || '');
        setSeoDescription(p.seoDescription || '');
        setImages(
          p.images.map((img) => ({ url: img.url, altText: img.altText }))
        );
        setVariants(
          p.variants.map((v) => ({
            id: v.id,
            size: v.size,
            color: v.color,
            variantSku: v.variantSku || '',
            stock: v.stock,
          }))
        );
        setSelectedCollections(
          (p.collections ?? []).map((c: any) => c.collectionId || c.collection?.id).filter(Boolean)
        );
        setCategories(catRes.data);
        setCollections(colRes.data);
      })
      .catch((err) => {
        setError(err instanceof ApiClientError ? err.message : 'Unable to load product.');
      })
      .finally(() => setLoading(false));
  }, [id, accessToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch(`/products/${id}`, {
        method: 'PATCH',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          offerPrice: offerPrice ? Number(offerPrice) : null,
          categoryId,
          collectionIds: selectedCollections,
          setCount: setCount || null,
          isFeatured,
          isNewArrival,
          isActive,
          seoTitle: seoTitle || undefined,
          seoDescription: seoDescription || undefined,
          images: images.map((img, idx) => ({
            url: img.url,
            altText: img.altText || `${name} image ${idx + 1}`,
            isPrimary: idx === 0,
            sortOrder: idx,
          })),
          variants: variants.map((v) => ({
            ...(v.id ? { id: v.id } : {}),
            size: v.size,
            color: v.color,
            variantSku: v.variantSku || undefined,
            stock: Number(v.stock),
          })),
        }),
      });
      showSuccess('Product updated successfully');
      router.push('/admin/products');
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Failed to update product.';
      setError(msg);
      showError(msg);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-stone">Loading product details...</p>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between border-b border-sand pb-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-espresso">Edit Product</h1>
          <p className="font-mono text-xs text-stone">SKU: {sku}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => router.push('/admin/products')}>
          Back to Products
        </Button>
      </div>

      {error && (
        <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 border border-sand bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Product Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full border border-sand bg-white px-3.5 py-2.5 text-sm"
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="MRP Price (₹)"
            type="number"
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <Input
            label="Selling Price / Offer Price (₹, Optional)"
            type="number"
            min="1"
            value={offerPrice}
            onChange={(e) => setOfferPrice(e.target.value)}
          />
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
              Set / Piece Count (Optional)
            </label>
            <select
              value={setCount}
              onChange={(e) => setSetCount(e.target.value)}
              className="w-full border border-sand bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="">None (Do not show)</option>
              <option value="2 Piece Set">2 Piece Set</option>
              <option value="3 Piece Set">3 Piece Set</option>
              <option value="4 Piece Set">4 Piece Set</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
            Description
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-sand px-3.5 py-2.5 text-sm focus:border-espresso focus:outline-none"
            required
          />
        </div>

        {/* Images (1 to 3) */}
        <div className="space-y-3 border-t border-sand pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-espresso">
              Product Images (Min 1, Max 3 — First is Primary)
            </h2>
            {images.length < 3 && (
              <button
                type="button"
                onClick={() => setImages([...images, { url: '', altText: '' }])}
                className="text-xs font-medium text-gold-dark underline"
              >
                + Add Image
              </button>
            )}
          </div>
          {images.map((img, idx) => (
            <div key={idx} className="space-y-2 border border-sand/60 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className={buttonClassName({ variant: 'outline', size: 'sm', className: 'cursor-pointer' })}>
                  <span>{uploadingIdx === idx ? 'Uploading...' : 'Upload Image File'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingIdx === idx}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleDirectUpload(idx, file);
                    }}
                  />
                </label>
                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setImages(images.filter((_, i) => i !== idx))}
                    className="text-xs font-medium text-red-700 underline"
                  >
                    Remove Image
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label={`Image ${idx + 1} URL`}
                  type="url"
                  value={img.url}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx].url = e.target.value;
                    setImages(next);
                  }}
                  required
                />
                <Input
                  label="Alt Text"
                  value={img.altText}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx].altText = e.target.value;
                    setImages(next);
                  }}
                  required
                />
              </div>
              {img.url && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={img.url}
                  alt={img.altText || `Preview ${idx + 1}`}
                  className="h-24 w-20 border border-sand object-cover"
                />
              )}
            </div>
          ))}
        </div>

        {/* Variants */}
        <div className="space-y-3 border-t border-sand pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-espresso">
              Size &amp; Color Variants
            </h2>
            <button
              type="button"
              onClick={() =>
                setVariants([...variants, { size: 'M', color: 'Black', variantSku: '', stock: 5 }])
              }
              className="text-xs font-medium text-gold-dark underline"
            >
              + Add Variant
            </button>
          </div>
          {variants.map((v, idx) => (
            <div key={idx} className="grid items-end gap-3 sm:grid-cols-5">
              <Input
                label="Size"
                value={v.size}
                onChange={(e) => {
                  const next = [...variants];
                  next[idx].size = e.target.value;
                  setVariants(next);
                }}
                required
              />
              <Input
                label="Color"
                value={v.color}
                onChange={(e) => {
                  const next = [...variants];
                  next[idx].color = e.target.value;
                  setVariants(next);
                }}
                required
              />
              <Input
                label="Stock Qty"
                type="number"
                min="0"
                value={v.stock}
                onChange={(e) => {
                  const next = [...variants];
                  next[idx].stock = Number(e.target.value);
                  setVariants(next);
                }}
                required
              />
              <Input
                label="Variant SKU"
                value={v.variantSku}
                onChange={(e) => {
                  const next = [...variants];
                  next[idx].variantSku = e.target.value;
                  setVariants(next);
                }}
              />
              <div>
                {variants.length > 1 && (
                  <Button
                    variant="danger"
                    size="md"
                    className="w-full"
                    onClick={() => setVariants(variants.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Collections */}
        {collections.length > 0 && (
          <div className="border-t border-sand pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-espresso">
              Assign to Collections
            </p>
            <div className="flex flex-wrap gap-3">
              {collections.map((col) => (
                <label key={col.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedCollections.includes(col.id)}
                    onChange={(e) => {
                      setSelectedCollections(
                        e.target.checked
                          ? [...selectedCollections, col.id]
                          : selectedCollections.filter((cid) => cid !== col.id)
                      );
                    }}
                  />
                  {col.name}
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            Active on Storefront
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Feature on Home Page
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isNewArrival}
              onChange={(e) => setIsNewArrival(e.target.checked)}
            />
            New Arrival (Show in New Arrivals)
          </label>
        </div>

        {/* SEO Fields */}
        <div className="grid gap-4 border-t border-sand pt-4 sm:grid-cols-2">
          <Input
            label="SEO Title (Optional)"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
          />
          <Input
            label="SEO Description (Optional)"
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
          />
        </div>

        <Button type="submit" size="lg" isLoading={busy}>
          Save Changes
        </Button>
      </form>
    </div>
  );
}
