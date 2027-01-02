import type { Metadata } from 'next';
import './globals.css';
import { AppProviders } from '@/components/providers/AppProviders';
import { StorefrontChrome } from '@/components/layout/StorefrontChrome';
import { safeServerFetch } from '@/lib/api';
import type { Category, WebsiteSettings } from '@/types';

export async function generateMetadata(): Promise<Metadata> {
  const settingsRes = await safeServerFetch<{ data: WebsiteSettings }>('/settings');
  const settings = settingsRes?.data;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || 'https://boutique-puce-three.vercel.app';
  const title =
    settings?.defaultSeoTitle ||
    'Your Shop Name | Handcrafted Sarees, Kurtis & Luxury Fashion';
  const description =
    settings?.defaultSeoDesc ||
    'Discover timeless handcrafted sarees, designer kurtis, dresses, and curated boutique collections.';
  const ogImage =
    settings?.heroImageUrl ||
    settings?.logoUrl ||
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${settings?.brandName || 'Your Shop Name'}`,
    },
    description,
    icons: {
      icon: settings?.logoUrl || '/icon.svg',
      shortcut: settings?.logoUrl || '/icon.svg',
      apple: settings?.logoUrl || '/icon.svg',
    },
    openGraph: {
      type: 'website',
      url: siteUrl,
      title,
      description,
      siteName: settings?.brandName || 'Your Shop Name',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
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
