import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { safeServerFetch } from '@/lib/api';
import {
  GoogleReviewCarousel,
  type GoogleReviewItem,
} from '@/components/storefront/GoogleReviewCarousel';
import { FaqAccordion, type FaqItem } from '@/components/storefront/FaqAccordion';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { buttonClassName } from '@/components/ui/Button';
import type { Category, FaqRecord, GoogleReviewRecord, WebsiteSettings } from '@/types';

export const dynamic = 'force-dynamic';

const ABOUT_FAQS: FaqItem[] = [
  {
    question: 'What makes your boutique collections unique?',
    answer:
      'Each piece is thoughtfully curated with handloom weaves, breathable cottons, and contemporary tailoring so you get lasting comfort and timeless elegance.',
  },
  {
    question: 'Where is your boutique located and do you ship across India?',
    answer:
      'Our boutique is based in Pettavaithalai, Trichy, Tamil Nadu, and we deliver pan-India within 2–7 business days with live order tracking.',
  },
  {
    question: 'Do you offer custom sizing or blouse stitching?',
    answer:
      'Yes! On any product page, tap "For customisation" to share your measurements or styling requests directly with us on WhatsApp.',
  },
  {
    question: 'How can I track my order or contact support?',
    answer:
      'Use your Order Number or Tracking Code on our Track Order page anytime, or reach out via WhatsApp, phone, or email for quick assistance.',
  },
];

const FALLBACK_CATEGORY_IMAGES: Record<string, string> = {
  sarees: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  kurtis: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
  dresses: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  accessories: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
};
const DEFAULT_CATEGORY_IMAGE =
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80';

const TESTIMONIALS: GoogleReviewItem[] = [
  {
    name: 'Priya S.',
    image:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80',
    quote:
      'I recently ordered a handloom silk saree from the boutique, and I am absolutely in love with it! The weave is rich and graceful, yet super comfortable to drape all day. Received so many compliments!',
    rating: 5,
  },
  {
    name: 'Divya R.',
    image:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80',
    quote:
      'Finding a kurti that fits perfectly without heavy alterations was always a challenge for me, but the tailoring and fabric quality here are outstanding. I feel confident and elegant every time I wear it.',
    rating: 5,
  },
  {
    name: 'Ananya K.',
    image:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=80',
    quote:
      'The festive collection exceeded my expectations. The colours look even better in person, delivery to Trichy was super quick, and the packaging felt thoughtful and premium. Highly recommend!',
    rating: 5,
  },
  {
    name: 'Meenakshi V.',
    image:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80',
    quote:
      'Loved the WhatsApp customisation support! They helped me pick the exact size and shade for a family function. Breathable fabric, neat finishing, and wonderful customer care.',
    rating: 4,
  },
];

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about Your Shop Name and our handcrafted fashion philosophy.',
};

export default async function AboutPage() {
  const [res, catRes, revRes, faqRes, settingsRes] = await Promise.all([
    safeServerFetch<{ data: { title: string; content: string } }>('/policies/about-us'),
    safeServerFetch<{ data: Category[] }>('/categories'),
    safeServerFetch<{ data: GoogleReviewRecord[] }>('/reviews', 0),
    safeServerFetch<{ data: FaqRecord[] }>('/faqs?target=ABOUT_PAGE', 0),
    safeServerFetch<{ data: WebsiteSettings }>('/settings'),
  ]);
  const aboutBannerUrl =
    settingsRes?.data?.aboutBannerImageUrl ||
    'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1800&q=80';
  const categories = catRes?.data ?? [];
  const dynamicReviews = revRes?.data ?? [];
  const reviewsToDisplay: GoogleReviewItem[] =
    dynamicReviews.length > 0
      ? dynamicReviews.map((r) => ({
          name: r.customerName,
          image:
            r.imageUrl ||
            'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80',
          quote: r.quote,
          rating: r.rating,
        }))
      : TESTIMONIALS;

  const dynamicAboutFaqs = faqRes?.data ?? [];
  const aboutFaqsToDisplay: FaqItem[] =
    dynamicAboutFaqs.length > 0
      ? dynamicAboutFaqs.map((f) => ({ question: f.question, answer: f.answer }))
      : ABOUT_FAQS;

  return (
    <div>
      {/* Full-Width Banner Image (Matching Home Banner Style) */}
      <section className="relative flex min-h-[340px] w-full items-center overflow-hidden border-b border-sand bg-alabaster sm:h-[420px] md:h-[500px] lg:h-[560px]">
        <Image
          src={aboutBannerUrl}
          alt="Boutique studio banner"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_20%] sm:object-[50%_22%]"
        />
      </section>

      {/* Arch Image Left + Owner Name & Content Right */}
      <section className="container-boutique py-10 sm:py-16 lg:py-20">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          {/* Left: Top-rounded box with hover zoom */}
          <div className="group mx-auto w-full max-w-[230px] overflow-hidden rounded-t-[120px] border border-sand bg-alabaster sm:max-w-[320px] sm:rounded-t-[160px] md:max-w-md md:rounded-t-[180px]">
            <div className="relative aspect-[3/4] w-full overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80"
                alt="Bharathkumar - Boutique Founder"
                fill
                sizes="(max-width: 640px) 230px, (max-width: 768px) 320px, 450px"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          </div>

          {/* Right: Owner Name + Content */}
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-gold-dark">
              Founder &amp; Owner
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-espresso sm:text-4xl">
              Bharathkumar
            </h2>
            <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-charcoal sm:text-base">
              {res?.data?.content ||
                'Your Shop Name celebrates handcrafted textiles, heritage weaves, and contemporary silhouettes tailored for timeless elegance. Every piece in our collection is thoughtfully curated for quality, comfort, and grace.'}
            </div>
          </div>
        </div>
      </section>

      {/* Our Categories Grid (1 image per category, no carousel) */}
      {categories.length > 0 && (
        <section className="border-t border-sand bg-alabaster py-16">
          <div className="container-boutique">
            <SectionHeading
              eyebrow="Explore"
              title="Our"
              accent="Categories"
              subtitle="Timeless silhouettes crafted for every occasion"
            />

            <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
              {categories.map((cat) => {
                const imgUrl =
                  cat.imageUrl || FALLBACK_CATEGORY_IMAGES[cat.slug] || DEFAULT_CATEGORY_IMAGE;
                return (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="group overflow-hidden rounded-xl border border-sand bg-white"
                  >
                    <div className="glass-shine relative aspect-[3/4] w-full overflow-hidden bg-alabaster">
                      <Image
                        src={imgUrl}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4 text-center">
                      <h3 className="font-serif text-xl font-medium text-espresso group-hover:text-gold-dark">
                        {cat.name}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Continuous Google Reviews Carousel */}
      <GoogleReviewCarousel reviews={reviewsToDisplay} />

      {/* Section 5: Boutique FAQs */}
      <section className="border-t border-sand bg-white py-16 lg:py-20">
        <div className="container-boutique">
          <div className="mx-auto max-w-3xl">
            <div className="mb-8">
              <SectionHeading
                eyebrow="Common Questions"
                title="Frequently Asked"
                accent="Questions"
              />
            </div>

            <FaqAccordion items={aboutFaqsToDisplay} defaultOpenIndex={0} />

            <div className="mt-8 text-center">
              <Link
                href="/faq"
                className={buttonClassName({ variant: 'outline', size: 'md' })}
              >
                View All FAQs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
