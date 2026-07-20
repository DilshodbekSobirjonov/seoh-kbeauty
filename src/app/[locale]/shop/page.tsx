import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import ShopFilters, { type ShopFilterGroup } from './ShopFilters';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Browse our collection of authentic Korean skincare and cosmetics. Free delivery across Morocco.',
  openGraph: {
    title: 'Shop | SEOH K-Beauty',
    description: 'Browse our collection of authentic Korean skincare and cosmetics.',
  },
};

const PRODUCTS_PER_PAGE = 24;

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; concern?: string; brand?: string; page?: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Index' });
  const { category, concern, brand, page: pageParam } = await searchParams;
  const currentPage = Math.max(1, Math.floor(Number(pageParam) || 1));

  const whereClause: { isActive: boolean; category?: { slug: string }; skinConcern?: string; brand?: { slug: string } } = { isActive: true };
  if (category) {
    whereClause.category = { slug: category };
  }
  if (concern) {
    whereClause.skinConcern = concern;
  }
  if (brand) {
    whereClause.brand = { slug: brand };
  }

  const [products, totalCount, categories, brands] = await Promise.all([
    prisma.product.findMany({
      where: whereClause,
      include: { category: true, brand: true },
      orderBy: { createdAt: 'desc' },
      skip: (currentPage - 1) * PRODUCTS_PER_PAGE,
      take: PRODUCTS_PER_PAGE,
    }),
    prisma.product.count({ where: whereClause }),
    prisma.category.findMany(),
    prisma.brand.findMany({ orderBy: { name: 'asc' } }),
  ]);
  
  const skinConcernRows = await prisma.product.findMany({
    where: { isActive: true, skinConcern: { not: null } },
    select: { skinConcern: true },
    distinct: ['skinConcern'],
  });
  const skinConcerns = skinConcernRows.map((row) => row.skinConcern).filter((value): value is string => Boolean(value));

  const totalPages = Math.ceil(totalCount / PRODUCTS_PER_PAGE);

  const buildUrl = (updates: { category?: string | null; concern?: string | null; brand?: string | null; page?: number | null }) => {
    const params = new URLSearchParams();

    const nextCategory = updates.category !== undefined ? updates.category : category;
    const nextConcern = updates.concern !== undefined ? updates.concern : concern;
    const nextBrand = updates.brand !== undefined ? updates.brand : brand;
    const nextPage = updates.page !== undefined ? updates.page : null;

    if (nextCategory) params.set('category', nextCategory);
    if (nextConcern) params.set('concern', nextConcern);
    if (nextBrand) params.set('brand', nextBrand);
    if (nextPage && nextPage > 1) params.set('page', String(nextPage));

    const str = params.toString();
    return str ? `?${str}` : '?';
  };

  const filterGroups: ShopFilterGroup[] = [
    ...(brands.length > 0 ? [{
      key: 'brands',
      label: t('brands'),
      options: [
        { label: t('all'), href: buildUrl({ brand: null }), active: !brand },
        ...brands.map((item) => ({ label: item.name, href: buildUrl({ brand: item.slug }), active: brand === item.slug })),
      ],
    }] : []),
    {
      key: 'categories',
      label: t('categories'),
      options: [
        { label: t('all'), href: buildUrl({ category: null }), active: !category },
        ...categories.map((item) => ({ label: item.name, href: buildUrl({ category: item.slug }), active: category === item.slug })),
      ],
    },
    ...(skinConcerns.length > 0 ? [{
      key: 'concerns',
      label: t('concerns'),
      options: [
        { label: t('all'), href: buildUrl({ concern: null }), active: !concern },
        ...skinConcerns.map((item) => ({ label: item, href: buildUrl({ concern: item }), active: concern === item })),
      ],
    }] : []),
  ];
  const activeFilterCount = [brand, category, concern].filter(Boolean).length;

  return (
    <div className="container-seoh py-12 lg:py-20 flex flex-col md:flex-row gap-8 lg:gap-13">
      
      <ShopFilters groups={filterGroups} activeCount={activeFilterCount} productCount={totalCount} />

      {/* Products Grid */}
      <main className="flex-1">
        <div className="mb-6 flex items-center justify-between border-b border-[#1E1E1E] pb-4">
          <p className="text-sm font-mono text-[#5A5550]">
            {totalCount} {totalCount === 1 ? t('productFound') : t('productsFound')}
          </p>
          {totalPages > 1 && (
            <p className="text-xs font-mono text-[#5A5550]">
              {currentPage} / {totalPages}
            </p>
          )}
        </div>

        {products.length === 0 ? (
          <div className="py-20 text-center glass-panel rounded-2xl">
            <h3 className="text-xl font-serif font-bold text-[#F2EDE4]">{t('noProducts')}</h3>
            <p className="text-[#9A9590] mt-2">{t('adjustFilters')}</p>
            <Link href="/shop" className="inline-block mt-6 text-[#C9A84C] hover:text-[#E8C96A] font-mono text-sm underline underline-offset-4 decoration-[rgba(201,168,76,0.3)]">
              {t('clearFilters')}
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
              {products.map((product) => (
                <ProductCard key={product.id} product={{ ...product, price: Number(product.price) }} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav aria-label={t('pagination')} className="mt-12 flex items-center justify-center gap-2">
                {currentPage > 1 && (
                  <Link
                    href={`/shop${buildUrl({ page: currentPage - 1 })}`}
                    className="rounded-lg border border-[#1E1E1E] px-4 py-2 text-xs font-mono text-[#9A9590] hover:border-[rgba(201,168,76,0.4)] hover:text-[#E8C96A] transition-all"
                  >
                    &larr;
                  </Link>
                )}
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                  .reduce<(number | 'ellipsis')[]>((acc, p, i, arr) => {
                    if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push('ellipsis');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, i) =>
                    item === 'ellipsis' ? (
                      <span key={`e${i}`} className="px-2 text-[#5A5550]">&hellip;</span>
                    ) : (
                      <Link
                        key={item}
                        href={`/shop${buildUrl({ page: item })}`}
                        aria-current={item === currentPage ? 'page' : undefined}
                        className={`rounded-lg border px-3.5 py-2 text-xs font-mono transition-all ${
                          item === currentPage
                            ? 'border-[rgba(201,168,76,0.5)] bg-[rgba(201,168,76,0.1)] text-[#E8C96A] font-bold'
                            : 'border-[#1E1E1E] text-[#9A9590] hover:border-[rgba(201,168,76,0.4)] hover:text-[#E8C96A]'
                        }`}
                      >
                        {item}
                      </Link>
                    )
                  )}
                {currentPage < totalPages && (
                  <Link
                    href={`/shop${buildUrl({ page: currentPage + 1 })}`}
                    className="rounded-lg border border-[#1E1E1E] px-4 py-2 text-xs font-mono text-[#9A9590] hover:border-[rgba(201,168,76,0.4)] hover:text-[#E8C96A] transition-all"
                  >
                    &rarr;
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </main>
    </div>
  );
}
