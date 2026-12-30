'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminDeliveryPage() {
  const { accessToken } = useAuth();
  const [flatDeliveryCharge, setFlatDeliveryCharge] = useState('99');
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState('1999');
  const [isFreeDeliveryEnabled, setIsFreeDeliveryEnabled] = useState(true);
  const [estimatedDaysMin, setEstimatedDaysMin] = useState('3');
  const [estimatedDaysMax, setEstimatedDaysMax] = useState('7');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: any }>('/delivery')
      .then((res) => {
        setFlatDeliveryCharge(String(res.data.flatDeliveryCharge));
        setFreeDeliveryThreshold(String(res.data.freeDeliveryThreshold));
        setIsFreeDeliveryEnabled(Boolean(res.data.isFreeDeliveryEnabled));
        setEstimatedDaysMin(String(res.data.estimatedDaysMin));
        setEstimatedDaysMax(String(res.data.estimatedDaysMax));
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await apiFetch('/delivery', {
        method: 'PATCH',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({
          flatDeliveryCharge: Number(flatDeliveryCharge),
          freeDeliveryThreshold: Number(freeDeliveryThreshold),
          isFreeDeliveryEnabled,
          estimatedDaysMin: Number(estimatedDaysMin),
          estimatedDaysMax: Number(estimatedDaysMax),
        }),
      });
      setMessage('Delivery settings saved.');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to save settings.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="border-b border-sand pb-4 font-serif text-3xl font-medium text-espresso">
        Delivery Settings
      </h1>
      {message && <div className="border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-800">{message}</div>}
      {error && <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-800">{error}</div>}
      <form onSubmit={handleSave} className="space-y-4 border border-sand bg-white p-6">
        <Input
          label="Flat Delivery Charge (₹)"
          type="number"
          min="0"
          value={flatDeliveryCharge}
          onChange={(e) => setFlatDeliveryCharge(e.target.value)}
          required
        />
        <Input
          label="Free Delivery Threshold (₹)"
          type="number"
          min="0"
          value={freeDeliveryThreshold}
          onChange={(e) => setFreeDeliveryThreshold(e.target.value)}
          required
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isFreeDeliveryEnabled}
            onChange={(e) => setIsFreeDeliveryEnabled(e.target.checked)}
          />
          Enable Free Delivery Above Threshold
        </label>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Min Delivery Days"
            type="number"
            min="1"
            value={estimatedDaysMin}
            onChange={(e) => setEstimatedDaysMin(e.target.value)}
          />
          <Input
            label="Max Delivery Days"
            type="number"
            min="1"
            value={estimatedDaysMax}
            onChange={(e) => setEstimatedDaysMax(e.target.value)}
          />
        </div>
        <Button type="submit">Save Delivery Settings</Button>
      </form>
    </div>
  );
}
