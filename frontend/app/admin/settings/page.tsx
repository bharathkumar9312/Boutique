'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminWebsiteSettingsPage() {
  const { accessToken } = useAuth();
  const [form, setForm] = useState({
    brandName: '',
    logoUrl: '',
    tagline: '',
    description: '',
    contactPhone: '',
    contactEmail: '',
    whatsappNumber: '',
    instagramHandle: '',
    instagramUrl: '',
    shopAddress: '',
    googleMapsUrl: '',
    heroTitle: '',
    heroSubtitle: '',
    promoBannerText: '',
    smtpUser: '',
    smtpAppPassword: '',
  });
  const [isSmtpConfigured, setIsSmtpConfigured] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: any }>('/settings')
      .then((res) => {
        setForm((prev) => ({ ...prev, ...res.data, smtpAppPassword: '' }));
        setIsSmtpConfigured(Boolean(res.data?.isSmtpConfigured));
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      const res = await apiFetch<{ data: any }>('/settings', {
        method: 'PATCH',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify(form),
      });
      setIsSmtpConfigured(Boolean(res.data?.isSmtpConfigured));
      setForm((prev) => ({ ...prev, smtpAppPassword: '' }));
      setMessage('Website settings updated.');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to save settings.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="border-b border-sand pb-4 font-serif text-3xl font-medium text-espresso">
        Website Settings
      </h1>
      {message && <div className="border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-800">{message}</div>}
      {error && <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-800">{error}</div>}
      <form onSubmit={handleSave} className="grid gap-4 border border-sand bg-white p-6 sm:grid-cols-2">
        <Input label="Brand Name" value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} />
        <Input label="Logo URL (Optional)" type="url" placeholder="https://res.cloudinary.com/..." value={form.logoUrl || ''} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} />
        <Input label="Tagline" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
        <Input label="Contact Phone" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
        <Input label="Contact Email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
        <Input label="WhatsApp Number (with country code)" value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} />
        <Input label="Instagram Handle" value={form.instagramHandle} onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })} />
        <Input label="Instagram URL" value={form.instagramUrl} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} />
        <Input label="Google Maps URL" value={form.googleMapsUrl} onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })} />
        <div className="sm:col-span-2">
          <Input label="Physical Shop Address" value={form.shopAddress} onChange={(e) => setForm({ ...form, shopAddress: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <Input label="Hero Title" value={form.heroTitle} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <Input label="Hero Subtitle" value={form.heroSubtitle} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <Input label="Promo Banner Text" value={form.promoBannerText} onChange={(e) => setForm({ ...form, promoBannerText: e.target.value })} />
        </div>

        <div className="sm:col-span-2 border-t border-sand pt-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-espresso">
            Forgot Password Email Setup (Gmail SMTP)
          </h2>
          <p className="mt-1 text-xs text-stone">
            Status: {isSmtpConfigured ? 'Configured (Emails active)' : 'Not configured'} — SMTP host &amp; port are pre-configured automatically.
          </p>
        </div>
        <Input
          label="Sender Gmail Address"
          type="email"
          placeholder="yourshop@gmail.com"
          value={form.smtpUser || ''}
          onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
        />
        <Input
          label="Gmail App Password (16 chars)"
          type="password"
          placeholder={isSmtpConfigured ? 'Leave blank to keep existing' : 'xxxx xxxx xxxx xxxx'}
          value={form.smtpAppPassword || ''}
          onChange={(e) => setForm({ ...form, smtpAppPassword: e.target.value })}
        />

        <div className="sm:col-span-2">
          <Button type="submit">Save Website Settings</Button>
        </div>
      </form>
    </div>
  );
}
