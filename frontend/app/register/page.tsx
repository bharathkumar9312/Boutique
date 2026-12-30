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

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Valid email is required'),
    phone: z.string().regex(/^[0-9+\-\s]{10,15}$/, 'Valid phone number is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const { setSession } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterForm) => {
    setServerError(null);
    try {
      const res = await apiFetch<{
        success: boolean;
        data: { user: AuthUser; accessToken: string };
      }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setSession(res.data.user, res.data.accessToken);
      router.push(redirect);
    } catch (err) {
      setServerError(err instanceof ApiClientError ? err.message : 'Registration failed.');
    }
  };

  return (
    <div className="container-boutique flex min-h-[75vh] items-center justify-center py-12">
      <div className="w-full max-w-md border border-sand bg-white p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Create Account</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">Register</h1>

        {serverError && (
          <div className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Input
            label="Full Name"
            placeholder="Ananya Sharma"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="ananya@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Phone Number"
            type="tel"
            placeholder="+91 98765 43210"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <Input
            label="Password"
            type="password"
            placeholder="At least 8 characters"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Confirm Password"
            type="password"
            placeholder="Re-enter password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
            Create Account
          </Button>
        </form>

        <p className="mt-6 border-t border-sand pt-5 text-center text-xs text-stone">
          Already have an account?{' '}
          <Link
            href={
              redirect !== '/'
                ? `/login?redirect=${encodeURIComponent(redirect)}`
                : '/login'
            }
            className="font-semibold text-espresso underline hover:text-gold-dark"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="container-boutique py-16 text-center text-sm">Loading...</div>}>
      <RegisterContent />
    </Suspense>
  );
}
