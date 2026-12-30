import type { Metadata } from 'next';
import Link from 'next/link';
import { safeServerFetch } from '@/lib/api';
import { FaqAccordion, type FaqItem } from '@/components/storefront/FaqAccordion';
import { buttonClassName } from '@/components/ui/Button';
import type { FaqRecord } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions (FAQ)',
  description:
    'Answers to common questions about sizing, fabric care, customisation, payments, shipping, delivery, and returns.',
};

const FAQ_SECTIONS: { title: string; subtitle: string; items: FaqItem[] }[] = [
  {
    title: 'Orders & Delivery',
    subtitle: 'Shipping timelines, order confirmation, and live tracking.',
    items: [
      {
        question: 'How long does it take to process and deliver my order?',
        answer:
          'Ready-to-ship pieces are dispatched within 1–2 business days after order confirmation. Standard delivery across Tamil Nadu takes 2–4 business days, and 4–7 business days for the rest of India.',
      },
      {
        question: 'How can I track my order?',
        answer:
          'Once you place an order, you receive an Order Number and Tracking Code. Visit the Track Order page anytime to view real-time status updates from Pending to Delivered.',
      },
      {
        question: 'Do you offer free shipping?',
        answer:
          'Yes! Complimentary shipping is available on orders above ₹1,999. For orders below this threshold, a flat delivery charge is displayed transparently at checkout.',
      },
      {
        question: 'Can I update my delivery address after placing an order?',
        answer:
          'If your order is still in Pending or Preparing status, please contact us on WhatsApp or phone immediately with your Order Number so we can update the address before dispatch.',
      },
    ],
  },
  {
    title: 'Sizing, Fabric & Care',
    subtitle: 'Fit guidance, textile details, and garment care.',
    items: [
      {
        question: 'How do I choose the right size?',
        answer:
          'Each product page lists all available sizes (such as S, M, L, XL, or Free Size for sarees). If you are between sizes or prefer a tailored fit, click "For customisation" on the product page to message us on WhatsApp.',
      },
      {
        question: 'What fabrics do you use in your collections?',
        answer:
          'We curate authentic handloom silks, breathable pure cottons, soft linen blends, georgettes, and artisan-woven festive textiles. Exact material notes are included in each product description.',
      },
      {
        question: 'How should I wash and care for sarees and ethnic wear?',
        answer:
          'For pure silk, zari, and heavily embroidered garments, we strongly recommend dry cleaning only. Everyday cotton kurtis and casual tops can be gently hand-washed separately in cold water with mild detergent and dried in shade.',
      },
      {
        question: 'Do you offer custom tailoring or blouse stitching?',
        answer:
          'Yes, custom sizing, length adjustments, and blouse stitching are available on select outfits. Use the WhatsApp customisation button on any product page to share your measurements.',
      },
    ],
  },
  {
    title: 'Payments, Returns & Exchanges',
    subtitle: 'Secure checkout, refunds, and exchange eligibility.',
    items: [
      {
        question: 'What payment methods are accepted?',
        answer:
          'We accept UPI, Credit/Debit Cards, Net Banking, and Wallets via our secure checkout gateway. All transactions are encrypted and verified before order confirmation.',
      },
      {
        question: 'What is your return and exchange policy?',
        answer:
          'Unused, unwashed items with original tags intact are eligible for return or size exchange within 7 days of delivery. Customised or altered pieces are non-returnable unless damaged in transit.',
      },
      {
        question: 'What if I receive a damaged or wrong item?',
        answer:
          'Please share an unboxing photo or short video within 48 hours of delivery via WhatsApp or email, and we will arrange a priority replacement or full refund.',
      },
    ],
  },
];

export default async function FaqPage() {
  const res = await safeServerFetch<{ data: FaqRecord[] }>('/faqs?target=FAQ_PAGE', 0);
  const dynamicFaqs = res?.data ?? [];

  const sections =
    dynamicFaqs.length > 0
      ? Array.from(
          dynamicFaqs.reduce((map, item) => {
            const list = map.get(item.section) ?? [];
            list.push({ question: item.question, answer: item.answer });
            map.set(item.section, list);
            return map;
          }, new Map<string, FaqItem[]>())
        ).map(([title, items]) => ({ title, subtitle: '', items }))
      : FAQ_SECTIONS;

  return (
    <div className="container-boutique py-12 lg:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-medium uppercase tracking-[0.25em] text-gold-dark">
          Help Center
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-espresso sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone sm:text-base">
          Everything you need to know about our fabrics, sizing, customisation,
          payments, and delivery.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-3xl space-y-10">
        {sections.map((section) => (
          <section key={section.title}>
            <div className="mb-4">
              <h2 className="font-serif text-2xl font-medium text-espresso">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className="mt-1 text-xs text-stone sm:text-sm">
                  {section.subtitle}
                </p>
              )}
            </div>
            <FaqAccordion items={section.items} defaultOpenIndex={0} />
          </section>
        ))}

        <div className="rounded-xl border border-sand bg-alabaster p-6 text-center sm:p-8">
          <h3 className="font-serif text-xl font-medium text-espresso">
            Still have a question?
          </h3>
          <p className="mt-2 text-sm text-stone">
            Our boutique team is happy to help you with sizing, fabric details, or
            custom orders.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className={buttonClassName({ variant: 'primary', size: 'md' })}
            >
              Contact Us
            </Link>
            <Link
              href="/track-order"
              className={buttonClassName({ variant: 'outline', size: 'md' })}
            >
              Track Order
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
