'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MailCheck } from 'lucide-react';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button, buttonClassName } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get('token');

  const [email, setEmail] = useState('');
  const [token, setToken] = useState(urlToken || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState<'request' | 'sent' | 'reset' | 'done'>(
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
      setStep('reset');
    }
  }, [urlToken]);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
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
        setStep('sent');
        setMessage(`We have sent a password reset link to ${email}.`);
        return;
      }

      if (res.data?.devResetToken) {
        setToken(res.data.devResetToken);
        setMessage('Account verified. Enter your new password below.');
        setStep('reset');
        return;
      }

      // Production when SMTP is not yet configured in Admin -> Email Settings
      setError(
        'Email delivery is not configured on the store yet. Please ask the store owner to save Gmail & App Password in Admin → Email Settings.'
      );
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
      <div className="w-full max-w-md rounded-xl border border-sand bg-white p-8">
        <h1 className="font-serif text-3xl font-medium text-espresso">Reset Password</h1>

        {error && (
          <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
            {error}
          </div>
        )}
        {message && step !== 'sent' && (
          <div className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
            {message}
          </div>
        )}

        {step === 'request' && (
          <>
            <p className="mt-2 text-sm text-stone">
              Enter your registered email address and we will send you a secure link to reset your password.
            </p>
            <form onSubmit={handleRequest} className="mt-6 space-y-4">
              <Input
                label="Account Email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button type="submit" size="lg" isLoading={loading} className="w-full">
                Send Reset Link
              </Button>
              <Link
                href="/login"
                className={buttonClassName({ variant: 'outline', size: 'lg', className: 'w-full' })}
              >
                Back to Login
              </Link>
            </form>
          </>
        )}

        {step === 'sent' && (
          <div className="mt-6 space-y-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <MailCheck className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-serif text-2xl text-espresso">Check Your Inbox</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone">
                We sent a password reset link to <strong className="text-espresso">{email}</strong>.
                Please check your inbox (and spam folder) and click the link inside.
              </p>
            </div>
            <div className="flex flex-col gap-3 pt-2">
              <Link
                href="/login"
                className={buttonClassName({ variant: 'primary', size: 'lg', className: 'w-full' })}
              >
                Back to Sign In
              </Link>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStep('request');
                  setMessage(null);
                  setError(null);
                }}
              >
                Try Another Email
              </Button>
            </div>
          </div>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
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

        {step === 'request' && (
          <p className="mt-6 text-center text-xs text-stone">
            Remembered your password?{' '}
            <Link href="/login" className="font-medium text-espresso underline">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="container-boutique py-16 text-center text-sm text-stone">
          Loading...
        </div>
      }
    >
      <ForgotPasswordContent />
    </Suspense>
  );
}
