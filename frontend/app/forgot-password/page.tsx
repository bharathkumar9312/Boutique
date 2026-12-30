'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button, buttonClassName } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get('token');

  const [email, setEmail] = useState('');
  const [token, setToken] = useState(urlToken || '');
  const [hasAutoToken, setHasAutoToken] = useState(Boolean(urlToken));
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>(
    urlToken ? 'reset' : 'request'
  );
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(
    urlToken ? 'Enter your new password below.' : null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (urlToken) {
      setToken(urlToken);
      setHasAutoToken(true);
      setStep('reset');
    }
  }, [urlToken]);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{
        message: string;
        data?: { emailSent?: boolean; devResetToken?: string };
      }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });

      if (res.data?.emailSent) {
        setMessage('Password reset link has been sent to your email address. Please check your inbox.');
        return;
      }

      if (res.data?.devResetToken) {
        setToken(res.data.devResetToken);
        setHasAutoToken(true);
      }
      setMessage(
        res.data?.devResetToken
          ? 'Account verified. Enter your new password below.'
          : res.message
      );
      setStep('reset');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to process request.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      setMessage(res.message);
      setStep('done');
    } catch (err) {
      if (err instanceof ApiClientError) {
        const firstFieldErr = err.errors
          ? Object.values(err.errors).flat()[0]
          : undefined;
        setError(firstFieldErr || err.message);
      } else {
        setError('Unable to reset password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-boutique flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md border border-sand bg-white p-8">
        <h1 className="font-serif text-3xl font-medium text-espresso">Reset Password</h1>
        {error && (
          <div className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
            {message}
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="mt-6 space-y-4">
            <Input
              label="Account Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" size="lg" isLoading={loading} className="w-full">
              Send Reset Instructions
            </Button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            {!hasAutoToken && (
              <Input
                label="Reset Token (from email)"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            )}
            <Input
              label="New Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Input
              label="Confirm New Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <Button type="submit" size="lg" isLoading={loading} className="w-full">
              Update Password
            </Button>
          </form>
        )}

        {step === 'done' && (
          <div className="mt-6">
            <Link
              href="/login"
              className={buttonClassName({ variant: 'primary', size: 'lg', className: 'w-full' })}
            >
              Return to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="container-boutique py-16 text-center text-sm">Loading...</div>}>
      <ForgotPasswordContent />
    </Suspense>
  );
}
