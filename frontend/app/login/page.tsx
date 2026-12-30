'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiFetch, ApiClientError } from '@/lib/api';
import { useAuth } from '@/components/providers/AppProviders';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { AuthUser } from '@boutique/shared';

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const reason = searchParams.get('reason');
  const { setSession } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    setServerError(null);
    try {
      const res = await apiFetch<{
        success: boolean;
        data: { user: AuthUser; accessToken: string };
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setSession(res.data.user, res.data.accessToken);
      router.push(redirect);
    } catch (err) {
      setServerError(err instanceof ApiClientError ? err.message : 'Sign in failed.');
    }
  };

  return (
    <div className="container-boutique flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md border border-sand bg-white p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Customer Account</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">Sign In</h1>

        {reason === 'auth_required' && (
          <div className="mt-4 border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            Please sign in or create an account to add items to your shopping bag and place orders.
          </div>
        )}

        {serverError && (
          <div className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-xs text-stone hover:text-espresso underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
            Sign In
          </Button>
        </form>

        <p className="mt-6 border-t border-sand pt-5 text-center text-xs text-stone">
          New to Your Shop Name?{' '}
          <Link
            href={
              redirect !== '/'
                ? `/register?redirect=${encodeURIComponent(redirect)}`
                : '/register'
            }
            className="font-semibold text-espresso underline hover:text-gold-dark"
          >
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container-boutique py-16 text-center text-sm">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
