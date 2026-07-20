import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import AddToCartButton from '@/components/AddToCartButton';
import ProductGallery from '@/components/ProductGallery';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    select: { name: true, description: true, images: true },
  });
  if (!product) return { title: 'Product Not Found' };

  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: product.images[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Index' });

  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: { category: true }
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-8 py-20 flex flex-col md:flex-row gap-16">
      <ProductGallery
        images={product.images}
        productName={product.name}
        noImageLabel={t('noImage')}
        viewImageLabel={t('viewImage')}
      />
      
      <div className="w-full md:w-1/2 flex flex-col justify-center space-y-6">
        <Link href="/shop" className="text-[10px] uppercase tracking-wider text-zinc-500 hover:text-[#cca43b] transition-colors mb-2 inline-block font-mono">
          &larr; {t('backToShop')}
        </Link>
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-[#cca43b] font-bold font-mono">{product.category.name}</p>
          <h1 className="text-3xl md:text-4xl font-serif text-white tracking-wide">{product.name}</h1>
          <p className="text-2xl font-mono text-zinc-200 border-b border-zinc-900 pb-4">{Number(product.price)} MAD</p>
        </div>
        
        <div className="text-zinc-400 leading-relaxed text-sm">
          {product.description}
        </div>

        {product.skinConcern && (
          <div className="flex items-center gap-3 pt-2">
            <span className="text-xs font-medium text-zinc-400">{t('targetConcern')}:</span>
            <span className="bg-[#cca43b]/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest border border-[#cca43b]/20 text-[#cca43b] rounded-full">{product.skinConcern}</span>
          </div>
        )}

        <AddToCartButton product={{
          id: product.id,
          name: product.name,
          price: Number(product.price),
          slug: product.slug,
          image: product.images[0],
          stock: product.stock,
        }} />

        <div className="text-xs text-zinc-400 space-y-3 bg-zinc-950 p-6 border border-zinc-900 rounded-xl leading-relaxed">
          <p className="flex items-center gap-2.5"><span aria-hidden="true" className="text-base text-[#cca43b]">✦</span> {t('codOnly')}</p>
          <p className="flex items-center gap-2.5"><span aria-hidden="true" className="text-base text-[#cca43b]">✦</span> {t('directImport')}</p>
          <p className="flex items-center gap-2.5"><span aria-hidden="true" className="text-base text-[#cca43b]">✦</span> {t('premiumSupport')}</p>
        </div>
      </div>
    </div>
  );
}
