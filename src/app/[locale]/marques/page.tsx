import { prisma } from '@/lib/prisma';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';

export default async function BrandsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Index' });
  const brands = await prisma.brand.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <div className="relative min-h-[75vh] overflow-hidden bg-[#F5F1E8] py-14 text-[#0A0A0A] sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-36 -top-44 h-[34rem] w-[34rem] rounded-full border-[76px] border-[#D5A45B]/35 blur-[2px]" />
        <div className="absolute -right-20 -top-28 h-[27rem] w-[27rem] rounded-full border-[42px] border-[#8D365F]/25 blur-xl" />
        <div className="absolute -bottom-64 -left-40 h-[38rem] w-[38rem] rounded-full border-[90px] border-[#E0B66D]/30 blur-md" />
        <div className="absolute bottom-10 right-[18%] h-56 w-56 rounded-full bg-[#722D57]/10 blur-3xl" />
      </div>

      <div className="container-seoh relative z-10 mx-auto max-w-6xl px-4">
        <div className="mb-10 flex flex-col gap-4 border-b border-black/10 pb-8 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#8D6A2D]">SEOUL · CASABLANCA</p>
            <h1 className="font-serif text-4xl font-normal tracking-tight sm:text-6xl">{t('brandsTitle')}</h1>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-black/55">{t('brandsIntro')}</p>
        </div>

        {brands.length === 0 ? (
          <p className="text-center text-[#5A5550] font-sans">{t('brandsEmpty')}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {brands.map((brand, index) => (
              <Link 
                key={brand.id} 
                href={`/shop?brand=${brand.slug}`}
                aria-label={`${t('shopAll')}: ${brand.name}`}
                className="group relative flex min-h-48 flex-col overflow-hidden rounded-[3px] border border-black/[0.06] bg-[#FBFAF7] p-4 shadow-[0_8px_28px_rgba(49,35,20,0.06)] transition duration-300 hover:-translate-y-1 hover:border-black/20 hover:shadow-[0_18px_50px_rgba(49,35,20,0.12)] sm:min-h-56 sm:p-5 lg:min-h-64"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-black/35">Brand {String(index + 1).padStart(2, '0')}</p>
                    <p className="mt-1 text-[10px] font-medium leading-tight text-black/80 sm:text-xs">{brand.name}</p>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-black/25 transition group-hover:text-black/70" />
                </div>

                <div className="flex flex-1 items-center justify-center px-3 py-5 sm:px-5 sm:py-6">
                  {brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={`${brand.name} logo`}
                      className="max-h-16 max-w-full object-contain grayscale transition duration-300 group-hover:scale-105 group-hover:grayscale-0 sm:max-h-20"
                    />
                  ) : (
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-black/15 font-serif text-2xl font-semibold tracking-tight text-black sm:h-20 sm:w-20 sm:text-3xl">
                      {brand.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="h-px w-0 bg-black transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
