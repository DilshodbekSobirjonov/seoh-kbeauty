import { prisma } from '@/lib/prisma';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';

export default async function BrandsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Index' });
  const brands = await prisma.brand.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <div className="bg-white min-h-[75vh] py-16 sm:py-24">
      <div className="container-seoh max-w-5xl mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="font-serif text-3xl sm:text-4xl text-[#080808] font-normal tracking-tight">{t('brandsTitle')}</h1>
        </div>

        {brands.length === 0 ? (
          <p className="text-center text-[#5A5550] font-sans">{t('brandsEmpty')}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1">
            {brands.map((brand) => (
              <Link 
                key={brand.id} 
                href={`/shop?brand=${brand.slug}`}
                className="group flex flex-col items-center justify-center aspect-[4/3] p-6 bg-white border border-[#EAEAEA] hover:border-[#080808] transition-colors duration-200"
              >
                {brand.logoUrl ? (
                  <img 
                    src={brand.logoUrl} 
                    alt={brand.name} 
                    className="max-w-[70%] max-h-[50%] object-contain opacity-90 group-hover:opacity-100 transition-opacity duration-200" 
                  />
                ) : (
                  <span className="font-serif text-lg text-[#080808] text-center">
                    {brand.name}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
