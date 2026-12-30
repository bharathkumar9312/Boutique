'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { useAuth } from '@/components/providers/AppProviders';
import { useToast } from '@/components/providers/ToastProvider';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import type { GoogleReviewRecord } from '@/types';

export default function AdminReviewsPage() {
  const { accessToken } = useAuth();
  const { showError, showSuccess } = useToast();
  const [reviews, setReviews] = useState<GoogleReviewRecord[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [quote, setQuote] = useState('');
  const [rating, setRating] = useState(5);
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const res = await apiFetch<{ data: GoogleReviewRecord[] }>('/reviews/admin/all', {
      accessToken: accessToken ?? undefined,
    });
    setReviews(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const resetForm = () => {
    setEditingId(null);
    setCustomerName('');
    setQuote('');
    setRating(5);
    setImageUrl('');
    setSortOrder(0);
    setIsPublished(true);
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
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
        throw new Error(uploaded?.error?.message || 'Image upload failed');
      }
      setImageUrl(uploaded.secure_url);
      showSuccess('Review photo uploaded');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Unable to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        customerName,
        quote,
        rating,
        imageUrl: imageUrl || '',
        sortOrder,
        isPublished,
      };
      if (editingId) {
        await apiFetch(`/reviews/${editingId}`, {
          method: 'PUT',
          accessToken: accessToken ?? undefined,
          body: JSON.stringify(payload),
        });
        showSuccess('Google review updated');
      } else {
        await apiFetch('/reviews', {
          method: 'POST',
          accessToken: accessToken ?? undefined,
          body: JSON.stringify(payload),
        });
        showSuccess('Google review added');
      }
      resetForm();
      await load();
    } catch (err) {
      showError(err instanceof ApiClientError ? err.message : 'Unable to save review');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this Google review?')) return;
    try {
      await apiFetch(`/reviews/${id}`, {
        method: 'DELETE',
        accessToken: accessToken ?? undefined,
      });
      showSuccess('Review deleted');
      await load();
    } catch (err) {
      showError(err instanceof ApiClientError ? err.message : 'Unable to delete review');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-espresso">Google Reviews</h1>
        <p className="mt-1 text-sm text-stone">
          Super Admin only — manage customer reviews shown in the About page carousel.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-sand bg-white p-6">
          <h2 className="font-serif text-xl text-espresso">
            {editingId ? 'Edit Review' : 'Add Google Review'}
          </h2>

          <Input
            label="Customer Name"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Priya S."
          />

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
              Review Content
            </label>
            <textarea
              rows={4}
              required
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Customer review text..."
              className="w-full rounded-lg border border-sand bg-white p-3 text-sm text-charcoal outline-none focus:border-espresso"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
              Star Rating
            </label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full rounded-lg border border-sand bg-white px-3 py-2.5 text-sm text-charcoal outline-none focus:border-espresso"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Star{r > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Input
              label="Photo URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sand px-3 py-2 text-xs font-medium text-espresso hover:bg-alabaster">
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
              />
            </label>
          </div>

          <Input
            label="Sort Order"
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
          />

          <label className="flex items-center gap-2 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-espresso"
            />
            Published
          </label>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" isLoading={busy}>
              {editingId ? 'Update Review' : 'Add Review'}
            </Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="space-y-3 lg:col-span-2">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="flex flex-col gap-4 rounded-xl border border-sand bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                {rev.imageUrl && (
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-alabaster">
                    <Image
                      src={rev.imageUrl}
                      alt={rev.customerName}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-lg font-medium text-espresso">
                      {rev.customerName}
                    </h3>
                    <Badge variant={rev.isPublished ? 'success' : 'danger'}>
                      {rev.isPublished ? 'Published' : 'Hidden'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating ? 'fill-amber-400 text-amber-400' : 'fill-stone/25 text-stone/25'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-charcoal">&ldquo;{rev.quote}&rdquo;</p>
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingId(rev.id);
                    setCustomerName(rev.customerName);
                    setQuote(rev.quote);
                    setRating(rev.rating);
                    setImageUrl(rev.imageUrl || '');
                    setSortOrder(rev.sortOrder);
                    setIsPublished(rev.isPublished);
                  }}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(rev.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}

          {reviews.length === 0 && (
            <div className="rounded-xl border border-sand bg-white p-10 text-center text-sm text-stone">
              No custom Google reviews added yet. Add one on the left!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
