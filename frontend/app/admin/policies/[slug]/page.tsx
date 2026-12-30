'use client';

import React, { use, useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminPolicyEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { accessToken } = useAuth();
  const [title, setTitle] = useState(slug.replace(/-/g, ' '));
  const [content, setContent] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: { title: string; content: string } }>(`/policies/${slug}`)
      .then((res) => {
        setTitle(res.data.title);
        setContent(res.data.content);
      })
      .catch(() => {});
  }, [slug]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await apiFetch(`/policies/${slug}`, {
        method: 'PUT',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({ title, content, isPublished: true }),
      });
      setMessage('Policy saved.');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to save policy.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="border-b border-sand pb-4 font-serif text-3xl font-medium text-espresso">
        Edit Policy: {title}
      </h1>
      {message && <div className="border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-800">{message}</div>}
      {error && <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-800">{error}</div>}
      <form onSubmit={handleSave} className="space-y-4 border border-sand bg-white p-6">
        <Input label="Policy Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
            Policy Content
          </label>
          <textarea
            rows={12}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full border border-sand p-3.5 text-sm focus:border-espresso focus:outline-none"
            required
          />
        </div>
        <Button type="submit">Save Policy</Button>
      </form>
    </div>
  );
}
