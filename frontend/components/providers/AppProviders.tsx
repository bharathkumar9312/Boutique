'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/providers/ToastProvider';
import type { AuthUser } from '@boutique/shared';
import { apiFetch } from '@/lib/api';
import type { Cart } from '@/types';

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  cart: Cart | null;
  cartCount: number;
  setSession: (user: AuthUser | null, token: string | null) => void;
  refreshSession: () => Promise<void>;
  refreshCart: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            retry: 1,
          },
        },
      })
  );

  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshCart = useCallback(async (tokenOverride?: string | null) => {
    try {
      const res = await apiFetch<{ success: boolean; data: Cart }>('/cart', {
        accessToken: tokenOverride ?? accessToken ?? undefined,
      });
      setCart(res.data);
    } catch {
      setCart(null);
    }
  }, [accessToken]);

  const refreshSession = useCallback(async () => {
    const storedToken =
      typeof window !== 'undefined' ? sessionStorage.getItem('btq_access_token') : null;
    try {
      const res = await apiFetch<{
        success: boolean;
        data: { user: AuthUser; accessToken?: string };
      }>('/auth/me', {
        accessToken: storedToken ?? undefined,
      });
      setUser(res.data.user);
      if (storedToken) setAccessToken(storedToken);
      await refreshCart(storedToken);
    } catch {
      try {
        const refreshed = await apiFetch<{
          success: boolean;
          data: { user: AuthUser; accessToken: string };
        }>('/auth/refresh', { method: 'POST' });
        setUser(refreshed.data.user);
        setAccessToken(refreshed.data.accessToken);
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('btq_access_token', refreshed.data.accessToken);
        }
        await refreshCart(refreshed.data.accessToken);
      } catch {
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('btq_access_token');
        }
        setUser(null);
        setAccessToken(null);
        setCart(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, [refreshCart]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const setSession = useCallback(
    (nextUser: AuthUser | null, token: string | null) => {
      setUser(nextUser);
      setAccessToken(token);
      if (typeof window !== 'undefined') {
        if (token) sessionStorage.setItem('btq_access_token', token);
        else sessionStorage.removeItem('btq_access_token');
      }
      if (nextUser) {
        refreshCart(token);
      } else {
        setCart(null);
      }
    },
    [refreshCart]
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on logout
    }
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('btq_access_token');
    }
    setUser(null);
    setAccessToken(null);
    setCart(null);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthContext.Provider
          value={{
            user,
            accessToken,
            isLoading,
            cart,
            cartCount: cart?.totalQuantity ?? 0,
            setSession,
            refreshSession,
            refreshCart: () => refreshCart(),
            logout,
          }}
        >
          {children}
        </AuthContext.Provider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AppProviders');
  return ctx;
}
