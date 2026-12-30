import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { safeServerFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { BlogPostRecord } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Boutique Journal & Blog',
  description:
    'Stories on handloom weaves, styling guides, fabric care tips, and behind-the-scenes craftsmanship.',
};

export default async function BlogListPage() {
  const res = await safeServerFetch<{ data: BlogPostRecord[] }>('/blogs', 0);
  const posts = res?.data ?? [];

  return (
    <div className="container-boutique py-12 lg:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-medium uppercase tracking-[0.25em] text-gold-dark">
          Editorial Journal
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-espresso sm:text-4xl">
          Stories &amp; Style Notes
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone sm:text-base">
          Discover handloom traditions, styling inspiration, and garment care tips
          from our boutique.
        </p>
      </div>

      {posts.length > 0 ? (
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-sand bg-white transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-alabaster">
                {post.coverImageUrl ? (
                  <Image
                    src={post.coverImageUrl}
                    alt={post.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-stone">
                    Journal
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-stone">
                    {formatDate(post.publishedAt)} &bull; {post.authorName}
                  </p>
                  <h2 className="mt-2 font-serif text-xl font-medium text-espresso group-hover:text-gold-dark">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-charcoal">
                      {post.excerpt}
                    </p>
                  )}
                </div>
                <span className="mt-4 inline-block text-xs font-medium uppercase tracking-wider text-espresso underline underline-offset-4">
                  Read Article
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mx-auto mt-12 max-w-xl rounded-xl border border-sand bg-white p-12 text-center text-sm text-stone">
          New boutique stories and style guides are coming soon.
        </div>
      )}
    </div>
  );
}
