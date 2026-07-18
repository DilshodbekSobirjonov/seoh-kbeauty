import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';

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

  return (
    <div className="container-seoh py-12 lg:py-20 flex flex-col md:flex-row gap-8 lg:gap-13">
      
      {/* Filters Sidebar */}
      <aside className="w-full md:w-60 shrink-0 space-y-8">
        <div className="border-b border-[#1E1E1E] pb-4">
          <h2 className="text-lg font-serif font-bold text-[#F2EDE4] tracking-tight">{t('filters')}</h2>
        </div>
        
        {/* Brands Filter */}
        {brands.length > 0 && (
          <div className="space-y-3.5">
            <h3 className="text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.2em]">{t('brands')}</h3>
            <ul className="space-y-1 max-h-48 overflow-y-auto scrollbar-thin pr-2">
              <li>
                <Link
                  href={buildUrl({ brand: null })}
                  className={`text-xs font-mono uppercase tracking-wider transition-all duration-200 block py-2 px-3 rounded-lg border ${
                    !brand
                      ? 'bg-[rgba(201,168,76,0.1)] border-[rgba(201,168,76,0.35)] text-[#E8C96A] font-bold'
                      : 'border-transparent text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616]'
                  }`}
                >
                  {t('all')}
                </Link>
              </li>
              {brands.map(b => (
                <li key={b.id}>
                  <Link
                    href={buildUrl({ brand: b.slug })}
                    className={`text-xs font-mono uppercase tracking-wider transition-all duration-200 block py-2 px-3 rounded-lg border capitalize ${
                      brand === b.slug
                        ? 'bg-[rgba(201,168,76,0.1)] border-[rgba(201,168,76,0.35)] text-[#E8C96A] font-bold'
                        : 'border-transparent text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616]'
                    }`}
                  >
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Categories Filter */}
        <div className="space-y-3.5">
          <h3 className="text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.2em]">{t('categories')}</h3>
          <ul className="space-y-1">
            <li>
              <Link
                href={buildUrl({ category: null })}
                className={`text-xs font-mono uppercase tracking-wider transition-all duration-200 block py-2 px-3 rounded-lg border ${
                  !category
                    ? 'bg-[rgba(201,168,76,0.1)] border-[rgba(201,168,76,0.35)] text-[#E8C96A] font-bold'
                    : 'border-transparent text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616]'
                }`}
              >
                {t('all')}
              </Link>
            </li>
            {categories.map(cat => (
              <li key={cat.id}>
                <Link
                  href={buildUrl({ category: cat.slug })}
                  className={`text-xs font-mono uppercase tracking-wider transition-all duration-200 block py-2 px-3 rounded-lg border ${
                    category === cat.slug
                      ? 'bg-[rgba(201,168,76,0.1)] border-[rgba(201,168,76,0.35)] text-[#E8C96A] font-bold'
                      : 'border-transparent text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616]'
                  }`}
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Skin Concern Filter */}
        {skinConcerns.length > 0 && (
          <div className="space-y-3.5">
            <h3 className="text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.2em]">{t('concerns')}</h3>
            <ul className="space-y-1">
              <li>
                <Link
                  href={buildUrl({ concern: null })}
                  className={`text-xs font-mono uppercase tracking-wider transition-all duration-200 block py-2 px-3 rounded-lg border ${
                    !concern
                      ? 'bg-[rgba(201,168,76,0.1)] border-[rgba(201,168,76,0.35)] text-[#E8C96A] font-bold'
                      : 'border-transparent text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616]'
                  }`}
                >
                  {t('all')}
                </Link>
              </li>
              {skinConcerns.map(c => (
                <li key={c}>
                  <Link
                    href={buildUrl({ concern: c })}
                    className={`text-xs font-mono uppercase tracking-wider transition-all duration-200 block py-2 px-3 rounded-lg border capitalize ${
                      concern === c
                        ? 'bg-[rgba(201,168,76,0.1)] border-[rgba(201,168,76,0.35)] text-[#E8C96A] font-bold'
                        : 'border-transparent text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616]'
                    }`}
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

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
