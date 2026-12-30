'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { useToast } from '@/components/providers/ToastProvider';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button, buttonClassName } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import type { Category } from '@/types';

export default function AdminCategoriesPage() {
  const { accessToken } = useAuth();
  const { showError, showSuccess } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [bannerImageUrl, setBannerImageUrl] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const res = await apiFetch<{ data: Category[] }>('/categories/admin/all', {
      accessToken: accessToken ?? undefined,
    });
    setCategories(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setBannerImageUrl('');
    setSeoTitle('');
    setSeoDescription('');
  };

  const handleImageUpload = async (file: File, target: 'portrait' | 'banner') => {
    setError(null);
    if (target === 'banner') setUploadingBanner(true);
    else setUploading(true);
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
      if (target === 'banner') {
        setBannerImageUrl(uploaded.secure_url);
        showSuccess('Banner image uploaded');
      } else {
        setImageUrl(uploaded.secure_url);
        showSuccess('Portrait image uploaded');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload category image.');
    } finally {
      if (target === 'banner') setUploadingBanner(false);
      else setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const payload = {
        name,
        description: description || undefined,
        imageUrl: imageUrl || '',
        bannerImageUrl: bannerImageUrl || '',
        seoTitle: seoTitle || undefined,
        seoDescription: seoDescription || undefined,
      };
      if (editingId) {
        await apiFetch(`/categories/${editingId}`, {
          method: 'PATCH',
          accessToken: accessToken ?? undefined,
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/categories', {
          method: 'POST',
          accessToken: accessToken ?? undefined,
          body: JSON.stringify(payload),
        });
      }
      showSuccess(editingId ? 'Category updated' : 'Category created');
      resetForm();
      load();
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Unable to save category.';
      setError(msg);
      showError(msg);
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description || '');
    setImageUrl(cat.imageUrl || '');
    setBannerImageUrl(cat.bannerImageUrl || '');
    setSeoTitle(cat.seoTitle || '');
    setSeoDescription(cat.seoDescription || '');
    setError(null);
  };

  const toggleActive = async (cat: Category) => {
    await apiFetch(`/categories/${cat.id}`, {
      method: 'PATCH',
      accessToken: accessToken ?? undefined,
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    load();
  };

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q)
    );
  }, [categories, search]);

  return (
    <div className="space-y-8">
      <h1 className="border-b border-sand pb-4 font-serif text-3xl font-medium text-espresso">
        Categories
      </h1>

      {error && (
        <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 border border-sand bg-white p-6">
        <h2 className="font-serif text-xl text-espresso">
          {editingId ? 'Edit Category' : 'Add New Category'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="space-y-2">
            <Input
              label="Portrait Card Image URL (For Category Cards)"
              type="url"
              placeholder="https://res.cloudinary.com/..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <label className={buttonClassName({ variant: 'outline', size: 'sm', className: 'cursor-pointer' })}>
              <span>{uploading ? 'Uploading...' : 'Upload Portrait Image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImageUpload(f, 'portrait');
                  e.target.value = '';
                }}
              />
            </label>
          </div>
          <div className="space-y-2">
            <Input
              label="Category Banner Image URL (Top Banner Only)"
              type="url"
              placeholder="https://res.cloudinary.com/..."
              value={bannerImageUrl}
              onChange={(e) => setBannerImageUrl(e.target.value)}
            />
            <label className={buttonClassName({ variant: 'outline', size: 'sm', className: 'cursor-pointer' })}>
              <span>{uploadingBanner ? 'Uploading...' : 'Upload Banner Image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingBanner}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImageUpload(f, 'banner');
                  e.target.value = '';
                }}
              />
            </label>
          </div>
          <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
            <Input
              label="SEO Title"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
            />
            <Input
              label="SEO Description"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isLoading={busy}>
            {editingId ? 'Save Changes' : 'Create Category'}
          </Button>
          {editingId && (
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel Edit
            </Button>
          )}
        </div>
      </form>

      <div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search category by name or slug..."
          className="w-full max-w-md border border-sand bg-white px-3.5 py-2 text-sm focus:border-espresso focus:outline-none"
        />
      </div>

      <div className="overflow-x-auto border border-sand bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sand bg-alabaster text-[11px] uppercase tracking-wider">
            <tr>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Slug</th>
              <th className="p-3.5">Products</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {filteredCategories.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-stone">
                  No categories found.
                </td>
              </tr>
            ) : (
              filteredCategories.map((cat) => (
                <tr key={cat.id}>
                  <td className="p-3.5 font-medium">{cat.name}</td>
                  <td className="p-3.5 font-mono text-xs text-stone">{cat.slug}</td>
                  <td className="p-3.5">{cat._count?.products ?? 0}</td>
                  <td className="p-3.5">
                    <Badge variant={cat.isActive ? 'success' : 'warning'}>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => startEdit(cat)}>
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => toggleActive(cat)}>
                        {cat.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
