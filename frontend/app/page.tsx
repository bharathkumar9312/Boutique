import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Instagram, MessageCircle } from 'lucide-react';
import { safeServerFetch } from '@/lib/api';
import { buildWhatsAppUrl } from '@/lib/format';
import { ProductCard } from '@/components/storefront/ProductCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Category, Collection, Product, WebsiteSettings } from '@/types';

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  sarees: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  kurtis: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
  dresses: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  accessories: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
};

export default async function HomePage() {
  const [settingsRes, categoriesRes, collectionsRes, newArrivalsRes, featuredRes, trendingRes] =
    await Promise.all([
      safeServerFetch<{ data: WebsiteSettings }>('/settings'),
      safeServerFetch<{ data: Category[] }>('/categories'),
      safeServerFetch<{ data: Collection[] }>('/collections'),
      safeServerFetch<{ data: Product[] }>('/products?limit=4&sort=newest'),
      safeServerFetch<{ data: Product[] }>('/products?limit=4&featured=true'),
      safeServerFetch<{ data: Product[] }>('/products/trending?limit=4'),
    ]);

  const settings = settingsRes?.data;
  const categories = categoriesRes?.data ?? [];
  const collections = collectionsRes?.data ?? [];
  const newArrivals = newArrivalsRes?.data ?? [];
  const featuredProducts = featuredRes?.data ?? [];
  const trendingProducts = trendingRes?.data ?? [];

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const brandName = settings?.brandName || 'Your Shop Name';
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber || '919345733128',
    `Hello ${brandName}, I would like to enquire about your latest collection.`
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: brandName,
        url: siteUrl,
        sameAs: settings?.instagramUrl ? [settings.instagramUrl] : [],
      },
      {
        '@type': 'LocalBusiness',
        name: brandName,
        telephone: settings?.contactPhone,
        email: settings?.contactEmail,
        address: {
          '@type': 'PostalAddress',
          streetAddress: settings?.shopAddress,
          addressCountry: 'IN',
        },
        url: siteUrl,
      },
      {
        '@type': 'WebSite',
        name: brandName,
        url: siteUrl,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl}/shop?search={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Full-Width Hero Section */}
      <section className="relative flex min-h-[340px] w-full items-center overflow-hidden border-b border-sand bg-alabaster text-espresso sm:h-[420px] md:h-[500px] lg:h-[560px]">
        <Image
          src={
            settings?.heroImageUrl ||
            'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1800&q=80'
          }
          alt={settings?.heroTitle || 'Boutique Heritage Collection'}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_top] sm:object-top"
        />

        <div className="relative z-10 w-full px-4 py-8 sm:px-10 sm:py-16 lg:px-20">
          <div className="max-w-[56%] text-left sm:max-w-[48%] lg:max-w-[45%]">
            <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.16em] text-black sm:text-xs sm:tracking-[0.3em]">
              {settings?.tagline || 'Timeless Handcrafted Fashion'}
            </p>
            <h1 className="mt-2 font-serif text-[26px] font-semibold italic leading-[1.08] tracking-tight text-black sm:mt-4 sm:text-4xl md:text-5xl lg:text-[54px]">
              {settings?.heroTitle || 'The Heritage Edit 2026'}
            </h1>
            <p className="mt-2.5 font-sans text-xs font-medium leading-relaxed text-charcoal sm:mt-5 sm:text-base">
              {settings?.heroSubtitle ||
                'Handloom sarees and contemporary silhouettes crafted for effortless grace.'}
            </p>
            <div className="mt-4 sm:mt-9">
              <Link
                href="/collections"
                className="glass-shine inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-lg bg-espresso px-3.5 py-1.5 text-[9px] font-medium uppercase tracking-[0.08em] text-ivory shadow-sm transition-colors hover:bg-charcoal sm:min-h-[46px] sm:gap-2.5 sm:px-7 sm:py-3 sm:text-sm sm:tracking-[0.14em]"
              >
                Explore the Collection <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
              </Link>
            </div>
          </div>
        </div>

      </section>

      {/* Featured Categories */}
      {categories.length > 0 && (
        <section id="categories" className="container-boutique py-8 sm:py-12">
          <SectionHeading
            eyebrow="Timeless Elegance"
            title="Shop by"
            accent="Category"
            subtitle="Discover a curated piece for every beautiful occasion"
            actionHref="/shop"
            actionLabel="View All"
          />

          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.slice(0, 4).map((cat) => {
              const catImg =
                cat.imageUrl ||
                CATEGORY_FALLBACK_IMAGES[cat.slug] ||
                'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80';
              return (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="group overflow-hidden rounded-xl border border-sand bg-white transition-all hover:border-espresso hover:shadow-md"
                >
                  <div className="glass-shine relative aspect-[3/4] w-full overflow-hidden bg-alabaster">
                    <Image
                      src={catImg}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <p className="font-serif text-2xl font-medium text-espresso group-hover:text-gold-dark">
                      {cat.name}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs text-stone">
                      {cat.description || `Explore our ${cat.name.toLowerCase()} collection.`}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-espresso">
                      Shop <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section className="container-boutique py-8 sm:py-12">
        <SectionHeading
          eyebrow="Just In"
          title="New"
          accent="Arrivals"
          subtitle="Freshly curated silhouettes and handloom weaves"
          actionHref="/new-arrivals"
          actionLabel="Shop New"
        />

        {newArrivals.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="mt-8 border border-sand bg-white p-8 text-center text-sm text-stone">
            New arrivals will appear here once products are added in the Admin Dashboard.
          </p>
        )}
      </section>

      {/* New Collections */}
      {collections.length > 0 && (
        <section className="border-y border-sand bg-alabaster py-8 sm:py-12">
          <div className="container-boutique">
            <SectionHeading
              eyebrow="Editorial"
              title="New"
              accent="Collections"
              subtitle="Seasonal edits crafted for effortless grace"
              actionHref="/collections"
              actionLabel="All Collections"
            />
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {collections.slice(0, 3).map((col) => (
                <Link
                  key={col.id}
                  href={`/collections/${col.slug}`}
                  className="group rounded-xl border border-sand bg-white p-8 transition-all hover:border-espresso hover:shadow-md"
                >
                  <p className="text-[11px] uppercase tracking-[0.2em] text-gold-dark">
                    Collection
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-medium text-espresso group-hover:text-gold-dark">
                    {col.name}
                  </h3>
                  {col.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-stone">{col.description}</p>
                  )}
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-espresso">
                    Explore <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Products (Only rendered when >= 10 sold units exist) */}
      {trendingProducts.length > 0 && (
        <section className="container-boutique py-8 sm:py-12">
          <SectionHeading
            eyebrow="Most Loved"
            title="Trending"
            accent="Now"
            subtitle="Our community’s most-adored boutique pieces"
            actionHref="/shop?sort=best_selling"
            actionLabel="Best Sellers"
          />
          <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {trendingProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="container-boutique py-8 sm:py-12">
          <SectionHeading
            eyebrow="Signature"
            title="Featured"
            accent="Pieces"
            subtitle="Handpicked highlights from our atelier"
            actionHref="/shop"
            actionLabel="View All"
          />
          <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Promotional Banner & Social */}
      <section className="border-t border-sand bg-espresso py-16 text-ivory">
        <div className="container-boutique flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gold">Personal Styling</p>
            <h2 className="mt-2 font-serif text-3xl font-medium">
              Need help choosing your size or fabric?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-sand/80">
              Connect with our boutique stylists directly on WhatsApp or follow our latest lookbooks on Instagram.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-ivory px-6 py-3 text-xs font-medium uppercase tracking-widest text-espresso transition-colors hover:bg-alabaster"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Stylist
            </a>
            {/* <a
              href={settings?.instagramUrl || 'https://instagram.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-ivory/40 px-6 py-3 text-xs font-medium uppercase tracking-widest text-ivory transition-colors hover:border-ivory"
            >
              <Instagram className="h-4 w-4" />
              @{settings?.instagramHandle || 'bk.boutique'}
            </a> */}
          </div>
        </div>
      </section>
    </>
  );
}
