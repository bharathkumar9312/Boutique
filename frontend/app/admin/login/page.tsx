'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiClientError } from '@/lib/api';
import { useAuth } from '@/components/providers/AppProviders';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { AuthUser } from '@boutique/shared';

export default function AdminLoginPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{
        data: { user: AuthUser; accessToken: string };
      }>('/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setSession(res.data.user, res.data.accessToken);
      router.push('/admin/dashboard');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Admin login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border border-sand bg-white p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Boutique Management</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">Admin Sign In</h1>
        <p className="mt-2 text-xs text-stone">
          Restricted to authorized boutique owners and staff.
        </p>

        {error && (
          <div className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Admin Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" size="lg" isLoading={loading} className="w-full">
            Sign In to Dashboard
          </Button>
        </form>
      </div>
    </div>
  );
}
