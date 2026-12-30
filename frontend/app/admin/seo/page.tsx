'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminSeoPage() {
  const { accessToken } = useAuth();
  const [defaultSeoTitle, setDefaultSeoTitle] = useState('');
  const [defaultSeoDesc, setDefaultSeoDesc] = useState('');
  const [gaMeasurementId, setGaMeasurementId] = useState('');
  const [gscVerificationTag, setGscVerificationTag] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: any }>('/settings')
      .then((res) => {
        setDefaultSeoTitle(res.data.defaultSeoTitle || '');
        setDefaultSeoDesc(res.data.defaultSeoDesc || '');
        setGaMeasurementId(res.data.gaMeasurementId || '');
        setGscVerificationTag(res.data.gscVerificationTag || '');
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await apiFetch('/settings', {
        method: 'PATCH',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({
          defaultSeoTitle,
          defaultSeoDesc,
          gaMeasurementId: gaMeasurementId || null,
          gscVerificationTag: gscVerificationTag || null,
        }),
      });
      setMessage('SEO settings updated.');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to save SEO settings.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="border-b border-sand pb-4 font-serif text-3xl font-medium text-espresso">
        SEO & Analytics Settings
      </h1>
      {message && <div className="border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-800">{message}</div>}
      {error && <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-800">{error}</div>}
      <form onSubmit={handleSave} className="space-y-4 border border-sand bg-white p-6">
        <Input label="Default SEO Title" value={defaultSeoTitle} onChange={(e) => setDefaultSeoTitle(e.target.value)} />
        <Input label="Default Meta Description" value={defaultSeoDesc} onChange={(e) => setDefaultSeoDesc(e.target.value)} />
        <Input label="Google Analytics 4 Measurement ID (e.g. G-XXXXXXXXXX)" value={gaMeasurementId} onChange={(e) => setGaMeasurementId(e.target.value)} />
        <Input label="Google Search Console Verification Meta Tag" value={gscVerificationTag} onChange={(e) => setGscVerificationTag(e.target.value)} />
        <Button type="submit">Save SEO Settings</Button>
      </form>
    </div>
  );
}
