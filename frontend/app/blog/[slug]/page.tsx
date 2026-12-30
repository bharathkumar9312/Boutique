import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { safeServerFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { buttonClassName } from '@/components/ui/Button';
import type { BlogPostRecord } from '@/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await safeServerFetch<{ data: BlogPostRecord }>(`/blogs/${slug}`, 0);
  const post = res?.data;
  if (!post) return { title: 'Blog Post' };

  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || post.content.slice(0, 155),
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt || post.content.slice(0, 155),
      images: post.coverImageUrl ? [{ url: post.coverImageUrl }] : [],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await safeServerFetch<{ data: BlogPostRecord }>(`/blogs/${slug}`, 0);
  const post = res?.data;

  if (!post) {
    notFound();
  }

  return (
    <article className="container-boutique py-12 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/blog"
          className="text-xs font-medium uppercase tracking-[0.2em] text-gold-dark hover:text-espresso"
        >
          &larr; Back to Blog
        </Link>

        <h1 className="mt-4 font-serif text-3xl font-medium leading-tight text-espresso sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-3 text-xs uppercase tracking-wider text-stone">
          By {post.authorName} &bull; {formatDate(post.publishedAt)}
        </p>

        {post.coverImageUrl && (
          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-xl border border-sand bg-alabaster">
            <Image
              src={post.coverImageUrl}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        <div className="mt-8 space-y-6 text-base leading-relaxed text-charcoal">
          {post.content.split(/(!\[[^\]]*\]\([^)]+\))/g).map((part, idx) => {
            const imgMatch = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
            if (imgMatch) {
              const [, altText, imgUrl] = imgMatch;
              return (
                <figure key={idx} className="my-6 overflow-hidden rounded-xl border border-sand bg-alabaster">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgUrl}
                    alt={altText || post.title}
                    className="mx-auto max-h-[520px] w-full object-cover"
                  />
                </figure>
              );
            }
            if (!part.trim()) return null;
            return (
              <div key={idx} className="whitespace-pre-line">
                {part.trim()}
              </div>
            );
          })}
        </div>

        <div className="mt-12 border-t border-sand pt-8">
          <Link
            href="/shop"
            className={buttonClassName({ variant: 'primary', size: 'md' })}
          >
            Explore Collections
          </Link>
        </div>
      </div>
    </article>
  );
}
