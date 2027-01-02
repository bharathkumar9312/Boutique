import type { Metadata } from 'next';
import { Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { safeServerFetch } from '@/lib/api';
import { buildWhatsAppUrl } from '@/lib/format';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { buttonClassName } from '@/components/ui/Button';
import { ContactEnquiryForm } from '@/components/storefront/ContactEnquiryForm';
import type { WebsiteSettings } from '@/types';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Visit our boutique or reach us via phone, email, WhatsApp, or Instagram.',
};

export default async function ContactPage() {
  const res = await safeServerFetch<{ data: WebsiteSettings }>('/settings');
  const settings = res?.data;
  const brandName = settings?.brandName || 'Your Shop Name';
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber || '919345733128',
    `Hello ${brandName}, I have a question.`
  );

  return (
    <div className="container-boutique py-14">
      <div className="mx-auto max-w-3xl border border-sand bg-white p-8 sm:p-12">
        <SectionHeading
          eyebrow="Get in Touch"
          title="Contact"
          accent="Us"
        />

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="space-y-4 text-sm text-charcoal">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-gold" />
              <div>
                <p className="font-medium text-espresso">Boutique Address</p>
                <p className="mt-1 text-stone">
                  {settings?.shopAddress || '73, Pettavaithalai, Trichy, Tamil Nadu'}
                </p>
                <a
                  href={settings?.googleMapsUrl || 'https://maps.google.com/?q=73+Pettavaithalai+Trichy+Tamil+Nadu'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-xs font-medium text-espresso underline"
                >
                  View on Google Maps
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-gold" />
              <span>{settings?.contactPhone || '9345733128'}</span>
            </div>

            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-gold" />
              <span>{settings?.contactEmail || 'harshinicse2003@gmail.com'}</span>
            </div>
          </div>

          <div className="space-y-4 border-t border-sand pt-6 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <h2 className="font-serif text-2xl text-espresso">Direct Channels</h2>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClassName({ variant: 'success', size: 'lg', className: 'w-full' })}
            >
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
            </a>
            <a
              href={
                settings?.instagramUrl && !settings.instagramUrl.includes('bk.boutique')
                  ? settings.instagramUrl
                  : 'https://www.instagram.com/crazy_r_i_d_e_r_0/'
              }
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClassName({ variant: 'outline', size: 'lg', className: 'w-full' })}
            >
              <Instagram className="h-4 w-4" /> Follow on Instagram
            </a>
          </div>
        </div>

        <ContactEnquiryForm />
      </div>
    </div>
  );
}
