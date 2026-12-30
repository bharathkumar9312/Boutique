'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import type { Collection } from '@/types';

export default function AdminCollectionsPage() {
  const { accessToken } = useAuth();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const res = await apiFetch<{ data: Collection[] }>('/collections/admin/all', {
      accessToken: accessToken ?? undefined,
    });
    setCollections(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setDisplayOrder('0');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        name,
        description: description || undefined,
        displayOrder: Number(displayOrder),
      };
      if (editingId) {
        await apiFetch(`/collections/${editingId}`, {
          method: 'PATCH',
          accessToken: accessToken ?? undefined,
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/collections', {
          method: 'POST',
          accessToken: accessToken ?? undefined,
          body: JSON.stringify(payload),
        });
      }
      resetForm();
      load();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to save collection.');
    }
  };

  const startEdit = (col: Collection) => {
    setEditingId(col.id);
    setName(col.name);
    setDescription(col.description || '');
    setDisplayOrder(String(col.displayOrder));
    setError(null);
  };

  const toggleActive = async (col: Collection) => {
    await apiFetch(`/collections/${col.id}`, {
      method: 'PATCH',
      accessToken: accessToken ?? undefined,
      body: JSON.stringify({ isActive: !col.isActive }),
    });
    load();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-sand pb-4">
        <h1 className="font-serif text-3xl font-medium text-espresso">
          Collections
        </h1>
        <p className="mt-1 text-xs text-stone">
          Create, edit, or hide festival &amp; editorial collections from the storefront.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:max-w-lg">
        <div className="rounded-xl border border-sand bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-stone">
            Total Collections
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
            {collections.length}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 to-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
            Visible Collections
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-emerald-950">
            {collections.filter((c) => c.isActive).length}
          </p>
        </div>
      </div>

      {error && (
        <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-4 border border-sand bg-white p-6 sm:grid-cols-3">
        <Input
          label="Collection Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <Input
          label="Display Order"
          type="number"
          value={displayOrder}
          onChange={(e) => setDisplayOrder(e.target.value)}
        />
        <div className="flex flex-wrap gap-3 sm:col-span-3">
          <Button type="submit">
            {editingId ? 'Save Changes' : 'Create Collection'}
          </Button>
          {editingId && (
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel Edit
            </Button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto border border-sand bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sand bg-alabaster text-[11px] uppercase tracking-wider">
            <tr>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Slug</th>
              <th className="p-3.5">Order</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {collections.map((c) => (
              <tr key={c.id}>
                <td className="p-3.5 font-medium">{c.name}</td>
                <td className="p-3.5 font-mono text-xs text-stone">{c.slug}</td>
                <td className="p-3.5">{c.displayOrder}</td>
                <td className="p-3.5">
                  <Badge variant={c.isActive ? 'success' : 'warning'}>
                    {c.isActive ? 'Visible' : 'Hidden'}
                  </Badge>
                </td>
                <td className="p-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="secondary" size="sm" onClick={() => startEdit(c)}>
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => toggleActive(c)}>
                      {c.isActive ? 'Hide' : 'Show'}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
