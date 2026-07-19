import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import ShopFilters, { type ShopFilterGroup } from './ShopFilters';

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; concern?: string; brand?: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Index' });
  const { category, concern, brand } = await searchParams;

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

  const products = await prisma.product.findMany({
    where: whereClause,
    include: { category: true, brand: true },
    orderBy: { createdAt: 'desc' }
  });

  const categories = await prisma.category.findMany();
  const brands = await prisma.brand.findMany({ orderBy: { name: 'asc' } });
  
  // Get unique skin concerns
  const allProducts = await prisma.product.findMany({ where: { isActive: true }, select: { skinConcern: true } });
  const skinConcerns = Array.from(new Set(allProducts.map(p => p.skinConcern).filter((c): c is string => Boolean(c))));

  const buildUrl = (updates: { category?: string | null; concern?: string | null; brand?: string | null }) => {
    const params = new URLSearchParams();
    
    const nextCategory = updates.category !== undefined ? updates.category : category;
    const nextConcern = updates.concern !== undefined ? updates.concern : concern;
    const nextBrand = updates.brand !== undefined ? updates.brand : brand;

    if (nextCategory) params.set('category', nextCategory);
    if (nextConcern) params.set('concern', nextConcern);
    if (nextBrand) params.set('brand', nextBrand);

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
      
      <ShopFilters groups={filterGroups} activeCount={activeFilterCount} productCount={products.length} />

      {/* Products Grid */}
      <main className="flex-1">
        <div className="mb-6 flex items-center justify-between border-b border-[#1E1E1E] pb-4">
          <p className="text-sm font-mono text-[#5A5550]">
            {products.length} {products.length === 1 ? t('productFound') : t('productsFound')}
          </p>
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
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
