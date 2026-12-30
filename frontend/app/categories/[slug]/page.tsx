import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { safeServerFetch } from '@/lib/api';
import { ProductCard } from '@/components/storefront/ProductCard';
import { ShopFilters } from '@/components/storefront/ShopFilters';
import { CategoryCarousel } from '@/components/storefront/CategoryCarousel';
import type { Category, Product } from '@/types';
import type { PaginationMeta } from '@boutique/shared';

const CATEGORY_BANNER_FALLBACKS: Record<string, string> = {
  sarees: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1600&q=80',
  kurtis: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1600&q=80',
  dresses: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1600&q=80',
  accessories: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1600&q=80',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const catRes = await safeServerFetch<{ data: Category }>(`/categories/${slug}`);
  const cat = catRes?.data;
  if (!cat) return { title: 'Category' };

  return {
    title: cat.seoTitle || cat.name,
    description: cat.seoDescription || cat.description || `Shop ${cat.name} at Your Shop Name.`,
    alternates: { canonical: `/categories/${cat.slug}` },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const query = new URLSearchParams({ category: slug, limit: '12' });
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === 'string' && v && k !== 'category') query.set(k, v);
  }

  const [catRes, productsRes, allCatsRes] = await Promise.all([
    safeServerFetch<{ data: Category }>(`/categories/${slug}`),
    safeServerFetch<{ data: Product[]; meta: PaginationMeta }>(`/products?${query.toString()}`, 0),
    safeServerFetch<{ data: Category[] }>('/categories'),
  ]);

  if (!catRes?.data) {
    notFound();
  }

  const category = catRes.data;
  const products = productsRes?.data ?? [];
  const otherCategories = (allCatsRes?.data ?? []).filter((c) => c.slug !== slug);
  const bannerUrl =
    category.bannerImageUrl ||
    category.imageUrl ||
    CATEGORY_BANNER_FALLBACKS[category.slug] ||
    'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1600&q=80';

  return (
    <div>
      {/* Full-Width Category Banner Image (Matching Home Banner Style) */}
      <section className="relative flex min-h-[340px] w-full items-center overflow-hidden border-b border-sand bg-alabaster sm:h-[420px] md:h-[500px] lg:h-[560px]">
        <Image
          src={bannerUrl}
          alt={category.name}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_20%] sm:object-[50%_22%]"
        />
      </section>

      <div className="container-boutique py-12">
        <div className="mb-8 border-b border-sand pb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Category</p>
          <h1 className="mt-1 font-serif text-4xl font-medium text-espresso">{category.name}</h1>
          {category.description && (
            <p className="mt-2 max-w-2xl text-sm text-stone">{category.description}</p>
          )}
        </div>
        <div className="grid gap-8 lg:grid-cols-4">
          <aside className="lg:col-span-1">
            <ShopFilters
              categories={[]}
              basePath={`/categories/${slug}`}
              hideCategoryFilter
            />
          </aside>

          <div className="lg:col-span-3">
            {products.length > 0 ? (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <div className="border border-sand bg-white p-12 text-center text-sm text-stone">
                No products available in {category.name} right now.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Other Categories Carousel */}
      <CategoryCarousel categories={otherCategories} />
    </div>
  );
}
