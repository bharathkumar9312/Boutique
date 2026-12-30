import type { Metadata } from 'next';
import { safeServerFetch } from '@/lib/api';

const FALLBACK_TITLES: Record<string, string> = {
  'privacy-policy': 'Privacy Policy',
  'terms-and-conditions': 'Terms & Conditions',
  'shipping-policy': 'Shipping Policy',
  'return-and-refund-policy': 'Return & Refund Policy',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await safeServerFetch<{ data: { title: string } }>(`/policies/${slug}`);
  return {
    title: res?.data?.title || FALLBACK_TITLES[slug] || 'Policy',
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await safeServerFetch<{ data: { title: string; content: string; updatedAt: string } }>(
    `/policies/${slug}`
  );

  const title = res?.data?.title || FALLBACK_TITLES[slug] || 'Store Policy';
  const content =
    res?.data?.content ||
    'This policy can be customized by the boutique owner from the Admin Dashboard under Policies.';

  return (
    <div className="container-boutique py-14">
      <article className="mx-auto max-w-3xl border border-sand bg-white p-8 sm:p-12">
        <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Store Policy</p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-espresso">{title}</h1>
        <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-charcoal">
          {content}
        </div>
      </article>
    </div>
  );
}
