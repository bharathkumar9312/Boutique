import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});
import { AppProviders } from '@/components/providers/AppProviders';
import { StorefrontChrome } from '@/components/layout/StorefrontChrome';
import { safeServerFetch } from '@/lib/api';
import type { Category, WebsiteSettings } from '@/types';

export async function generateMetadata(): Promise<Metadata> {
  const settingsRes = await safeServerFetch<{ data: WebsiteSettings }>('/settings');
  const settings = settingsRes?.data;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const title =
    settings?.defaultSeoTitle ||
    'Your Shop Name | Handcrafted Sarees, Kurtis & Luxury Fashion';
  const description =
    settings?.defaultSeoDesc ||
    'Discover timeless handcrafted sarees, designer kurtis, dresses, and curated boutique collections.';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${settings?.brandName || 'Your Shop Name'}`,
    },
    description,
    openGraph: {
      type: 'website',
      title,
      description,
      siteName: settings?.brandName || 'Your Shop Name',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    verification: settings?.gscVerificationTag
      ? { google: settings.gscVerificationTag }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [catRes, settingsRes] = await Promise.all([
    safeServerFetch<{ data: Category[] }>('/categories'),
    safeServerFetch<{ data: WebsiteSettings }>('/settings'),
  ]);

  const categories = catRes?.data ?? [];
  const settings = settingsRes?.data ?? null;

  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="flex min-h-screen flex-col bg-ivory font-sans text-espresso">
        <AppProviders>
          <StorefrontChrome categories={categories} settings={settings}>
            {children}
          </StorefrontChrome>
        </AppProviders>
      </body>
    </html>
  );
}
