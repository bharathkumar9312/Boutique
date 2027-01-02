'use client';

import React, { useState } from 'react';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function ContactEnquiryForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      const res = await apiFetch<{ message: string }>('/settings/contact-enquiry', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          message: message.trim() || undefined,
        }),
      });
      setSuccess(res.message);
      setName('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to submit your details right now. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-10 border-t border-sand pt-8">
      <h2 className="font-serif text-2xl text-espresso">Request a Call Back</h2>
      <p className="mt-1 text-sm text-stone">
        Share your name and contact number — our team will reach out to you shortly.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <Input
          label="Your Name"
          required
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          label="Contact Number"
          type="tel"
          required
          placeholder="Enter your mobile number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
            Message (Optional)
          </label>
          <textarea
            rows={3}
            placeholder="Any specific product, sizing, or custom order enquiry..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-lg border border-sand bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none focus:border-espresso"
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" size="lg" isLoading={busy} className="w-full sm:w-auto">
            Submit Details
          </Button>
        </div>
      </form>
    </div>
  );
}
