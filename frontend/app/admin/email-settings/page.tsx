'use client';

import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/components/providers/AppProviders';
import { useToast } from '@/components/providers/ToastProvider';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';

export default function AdminEmailSettingsPage() {
  const { accessToken } = useAuth();
  const { showError, showSuccess } = useToast();

  const [smtpUser, setSmtpUser] = useState('');
  const [smtpAppPassword, setSmtpAppPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    apiFetch<{ data: { smtpUser?: string | null; isSmtpConfigured?: boolean } }>('/settings')
      .then((res) => {
        setSmtpUser(res.data?.smtpUser || '');
        setIsConfigured(Boolean(res.data?.isSmtpConfigured));
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<{
        data: { smtpUser?: string | null; isSmtpConfigured?: boolean };
      }>('/settings/email', {
        method: 'PATCH',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({
          smtpUser: smtpUser.trim() || '',
          smtpAppPassword: smtpAppPassword.trim() || undefined,
        }),
      });
      setIsConfigured(Boolean(res.data?.isSmtpConfigured));
      setSmtpAppPassword('');
      showSuccess('Shop email settings saved successfully');
    } catch (err) {
      showError(err instanceof ApiClientError ? err.message : 'Unable to save email settings');
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setTesting(true);
    try {
      const res = await apiFetch<{ message: string }>('/settings/email/test', {
        method: 'POST',
        accessToken: accessToken ?? undefined,
      });
      showSuccess(res.message || 'Test email sent! Check your inbox.');
    } catch (err) {
      showError(err instanceof ApiClientError ? err.message : 'Test email failed');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-4">
        <div>
          <h1 className="font-serif text-3xl text-espresso">Order Email Settings</h1>
          <p className="mt-1 text-sm text-stone">
            Configure your shop Gmail &amp; App Password to automatically email order bills &amp; tracking links to customers.
          </p>
        </div>
        <Badge variant={isConfigured ? 'success' : 'warning'}>
          {isConfigured ? 'SMTP Configured' : 'Not Configured'}
        </Badge>
      </div>

      <form onSubmit={handleSave} className="space-y-5 rounded-xl border border-sand bg-white p-6">
        <Input
          label="Shop From Email (Gmail)"
          type="email"
          placeholder="yourshop@gmail.com"
          value={smtpUser}
          onChange={(e) => setSmtpUser(e.target.value)}
        />

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
            Google Apps Script Web App URL (or Gmail App Password)
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder={
                isConfigured
                  ? 'Saved (leave blank to keep existing URL / password)'
                  : 'https://script.google.com/macros/s/.../exec'
              }
              value={smtpAppPassword}
              onChange={(e) => setSmtpAppPassword(e.target.value)}
              className="w-full rounded-lg border border-sand bg-white px-3.5 py-2.5 pr-10 text-sm text-charcoal outline-none focus:border-espresso"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide credential' : 'Show credential'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone hover:text-espresso"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-stone">
            Paste your Google Apps Script Web App URL (recommended for Render) or a 16-character Gmail App Password.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" isLoading={saving}>
            Save Email Settings
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            isLoading={testing}
            disabled={!isConfigured}
            onClick={handleTestEmail}
          >
            Send Test Email
          </Button>
        </div>
      </form>
    </div>
  );
}
