import Link from 'next/link';
import { Instagram, MapPin, MessageCircle, Mail, Phone } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/format';
import { BrandLogo } from '@/components/layout/BrandLogo';
import type { Category, WebsiteSettings } from '@/types';

interface FooterProps {
  categories: Category[];
  settings: WebsiteSettings | null;
}

export function Footer({ categories, settings }: FooterProps) {
  const year = new Date().getFullYear();
  const brandName = settings?.brandName || 'Your Shop Name';
  const description =
    settings?.description ||
    'Curated handcrafted sarees, designer kurtis, dresses, and artisan accessories.';
  const phone = settings?.contactPhone || '9345733128';
  const email = settings?.contactEmail || 'harshinicse2003@gmail.com';
  const address =
    settings?.shopAddress || '73, Pettavaithalai, Trichy, Tamil Nadu';
  const mapsUrl =
    settings?.googleMapsUrl || 'https://maps.google.com/?q=73+Pettavaithalai+Trichy+Tamil+Nadu';
  const instagramUrl =
    settings?.instagramUrl && !settings.instagramUrl.includes('bk.boutique')
      ? settings.instagramUrl
      : 'https://www.instagram.com/crazy_r_i_d_e_r_0/';
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber || '919345733128',
    `Hello ${brandName}, I have an enquiry.`
  );

  return (
    <footer className="border-t border-sand bg-alabaster text-charcoal">
      <div className="container-boutique grid grid-cols-1 gap-10 py-12 lg:grid-cols-4 lg:py-14">
        <div className="border-b border-sand pb-8 lg:border-b-0 lg:pb-0">
          <Link href="/" className="inline-block">
            <BrandLogo
              brandName={brandName}
              logoUrl={
                settings?.logoUrl ||
                'https://res.cloudinary.com/dyetcsiy6/image/upload/v1797926250/Bk_logo.jpg'
              }
            />
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-stone">{description}</p>
          <div className="mt-5 flex items-center gap-4">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-espresso hover:text-gold"
            >
              <Instagram className="h-4 w-4" />
              Instagram
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-espresso hover:text-gold"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 lg:col-span-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-espresso">
              Shop Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-stone">
              <li>
                <Link href="/shop" className="hover:text-espresso">
                  All Products
                </Link>
              </li>
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link href={`/categories/${cat.slug}`} className="hover:text-espresso">
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/collections" className="hover:text-espresso">
                  New Collections
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-espresso">
              Policies &amp; Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-stone">
              <li>
                <Link href="/about" className="hover:text-espresso">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-espresso">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-espresso">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-espresso">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-espresso">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy-policy" className="hover:text-espresso">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/terms-and-conditions" className="hover:text-espresso">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/policies/shipping-policy" className="hover:text-espresso">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/return-and-refund-policy" className="hover:text-espresso">
                  Returns &amp; Refunds Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-sand pt-8 lg:border-t-0 lg:pt-0">
          <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-espresso">
            Visit & Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-stone">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <div>
                <p>{address}</p>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-xs font-medium text-espresso underline hover:text-gold"
                >
                  Open in Google Maps
                </a>
              </div>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold" />
              <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-espresso">
                {phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-gold" />
              <a href={`mailto:${email}`} className="hover:text-espresso">
                {email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sand px-4 py-6 pb-20 text-center text-xs text-stone sm:pb-6">
        <p>&copy; {year} {brandName}. All rights reserved.</p>
        <p className="mt-1">Designed and developed by Bharathkumar</p>
      </div>
    </footer>
  );
}
