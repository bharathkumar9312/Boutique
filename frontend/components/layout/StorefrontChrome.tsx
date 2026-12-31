'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppFloat } from '@/components/layout/WhatsAppFloat';
import { RouteProgressBar } from '@/components/layout/RouteProgressBar';
import { ScrollRevealObserver } from '@/components/layout/ScrollRevealObserver';
import type { Category, WebsiteSettings } from '@/types';

interface StorefrontChromeProps {
  categories: Category[];
  settings: WebsiteSettings | null;
  children: React.ReactNode;
}

export function StorefrontChrome({
  categories,
  settings,
  children,
}: StorefrontChromeProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <>
        <Suspense fallback={null}>
          <RouteProgressBar />
        </Suspense>
        <main className="flex-1">{children}</main>
      </>
    );
  }

  return (
    <>
      <Suspense fallback={null}>
        <RouteProgressBar />
      </Suspense>
      <ScrollRevealObserver />
      <Header categories={categories} settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} settings={settings} />
      <WhatsAppFloat
        phone={settings?.whatsappNumber || '919345733128'}
        brandName={settings?.brandName || 'Your Shop Name'}
      />
    </>
  );
}
