'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AppProviders';
import { useToast } from '@/components/providers/ToastProvider';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button, buttonClassName } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminBannersPage() {
  const { accessToken } = useAuth();
  const { showError, showSuccess } = useToast();

  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [aboutBannerImageUrl, setAboutBannerImageUrl] = useState('');
  const [ogImageUrl, setOgImageUrl] = useState('');
  const [uploadingField, setUploadingField] = useState<'hero' | 'about' | 'og' | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{
      data: {
        heroImageUrl?: string | null;
        aboutBannerImageUrl?: string | null;
        ogImageUrl?: string | null;
      };
    }>('/settings')
      .then((res) => {
        setHeroImageUrl(res.data?.heroImageUrl || '');
        setAboutBannerImageUrl(res.data?.aboutBannerImageUrl || '');
        setOgImageUrl(res.data?.ogImageUrl || '');
      })
      .catch(() => {});
  }, []);

  const handleUpload = async (field: 'hero' | 'about' | 'og', file: File) => {
    setUploadingField(field);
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
      if (field === 'hero') {
        setHeroImageUrl(uploaded.secure_url);
      } else if (field === 'about') {
        setAboutBannerImageUrl(uploaded.secure_url);
      } else {
        setOgImageUrl(uploaded.secure_url);
      }
      showSuccess('Banner image uploaded — click Save Banners to apply');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Unable to upload banner image');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/settings/banners', {
        method: 'PATCH',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({
          heroImageUrl: heroImageUrl.trim() || '',
          aboutBannerImageUrl: aboutBannerImageUrl.trim() || '',
          ogImageUrl: ogImageUrl.trim() || '',
        }),
      });
      showSuccess('Banners updated successfully');
    } catch (err) {
      showError(err instanceof ApiClientError ? err.message : 'Unable to save banners');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand pb-4">
        <div>
          <h1 className="font-serif text-3xl text-espresso">Banner Management</h1>
          <p className="mt-1 text-sm text-stone">
            Upload or update the Home Hero Banner and About Page Banner.
          </p>
        </div>
        <Link
          href="/admin/categories"
          className={buttonClassName({ variant: 'outline', size: 'sm' })}
        >
          Manage Category Banners
        </Link>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Home Hero Banner */}
          <div className="space-y-4 rounded-xl border border-sand bg-white p-6">
            <div>
              <h2 className="font-serif text-xl text-espresso">Home Hero Banner</h2>
              <p className="text-xs text-stone">Displayed at the top of the Home page.</p>
            </div>

            {heroImageUrl ? (
              <div className="overflow-hidden rounded-lg border border-sand bg-alabaster">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroImageUrl}
                  alt="Home Hero Banner Preview"
                  className="h-48 w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-sand bg-alabaster text-xs text-stone">
                Using default Home Hero Banner
              </div>
            )}

            <Input
              label="Home Banner Image URL"
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
              placeholder="https://..."
            />

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sand px-3.5 py-2 text-xs font-medium text-espresso hover:bg-alabaster">
                <span>{uploadingField === 'hero' ? 'Uploading...' : 'Upload Home Banner'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingField !== null}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload('hero', file);
                    e.target.value = '';
                  }}
                />
              </label>
              {heroImageUrl && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setHeroImageUrl('')}
                >
                  Reset to Default
                </Button>
              )}
            </div>
          </div>

          {/* About Page Banner */}
          <div className="space-y-4 rounded-xl border border-sand bg-white p-6">
            <div>
              <h2 className="font-serif text-xl text-espresso">About Page Banner</h2>
              <p className="text-xs text-stone">Displayed at the top of the About Us page.</p>
            </div>

            {aboutBannerImageUrl ? (
              <div className="overflow-hidden rounded-lg border border-sand bg-alabaster">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={aboutBannerImageUrl}
                  alt="About Banner Preview"
                  className="h-48 w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-sand bg-alabaster text-xs text-stone">
                Using default About Page Banner
              </div>
            )}

            <Input
              label="About Banner Image URL"
              value={aboutBannerImageUrl}
              onChange={(e) => setAboutBannerImageUrl(e.target.value)}
              placeholder="https://..."
            />

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sand px-3.5 py-2 text-xs font-medium text-espresso hover:bg-alabaster">
                <span>{uploadingField === 'about' ? 'Uploading...' : 'Upload About Banner'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingField !== null}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload('about', file);
                    e.target.value = '';
                  }}
                />
              </label>
              {aboutBannerImageUrl && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setAboutBannerImageUrl('')}
                >
                  Reset to Default
                </Button>
              )}
            </div>
          </div>

          {/* Social Share / OG Banner */}
          <div className="space-y-4 rounded-xl border border-sand bg-white p-6 lg:col-span-2">
            <div>
              <h2 className="font-serif text-xl text-espresso">Social Share / OG Banner</h2>
              <p className="text-xs text-stone">
                Preview image shown when sharing website links (WhatsApp, Instagram, Facebook). Product links automatically use their own product image.
              </p>
            </div>

            {ogImageUrl ? (
              <div className="overflow-hidden rounded-lg border border-sand bg-alabaster">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ogImageUrl}
                  alt="OG Banner Preview"
                  className="h-48 w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-sand bg-alabaster text-xs text-stone">
                Using default OG Banner (/og-banner.jpg)
              </div>
            )}

            <Input
              label="OG Banner Image URL"
              value={ogImageUrl}
              onChange={(e) => setOgImageUrl(e.target.value)}
              placeholder="https://..."
            />

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sand px-3.5 py-2 text-xs font-medium text-espresso hover:bg-alabaster">
                <span>{uploadingField === 'og' ? 'Uploading...' : 'Upload OG Banner'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingField !== null}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload('og', file);
                    e.target.value = '';
                  }}
                />
              </label>
              {ogImageUrl && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setOgImageUrl('')}
                >
                  Reset to Default
                </Button>
              )}
            </div>
          </div>
        </div>

        <Button type="submit" size="lg" isLoading={saving}>
          Save Banners
        </Button>
      </form>
    </div>
  );
}
