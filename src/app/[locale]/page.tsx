import { getTranslations } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import Image from 'next/image';

export default async function HomePage() {
  const t = await getTranslations('Index');
  const popularProducts = await prisma.product.findMany({ take: 4 });

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-cream py-32 px-8 flex flex-col items-center justify-center text-center">
        <h2 className="text-5xl md:text-7xl font-serif text-brand-black mb-6">{t('subtitle')}</h2>
        <p className="text-lg text-brand-black/70 max-w-2xl mb-10">
          Discover the secret to flawless skin with our premium Korean skincare and cosmetic collections.
        </p>
        <button className="bg-gold text-brand-black px-10 py-4 uppercase tracking-widest font-semibold hover:bg-brand-black hover:text-gold transition-all duration-300">
          Shop the Collection
        </button>
      </section>

      {/* Popular Products */}
      <section className="py-20 px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h3 className="text-4xl font-serif text-brand-black mb-4">Popular Products</h3>
          <div className="w-16 h-1 bg-gold mx-auto"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {popularProducts.map((product) => (
            <div key={product.id} className="group cursor-pointer">
              <div className="aspect-square bg-[#E8E8E8] mb-6 overflow-hidden relative">
                {product.images[0] ? (
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-brand-black/20 font-serif">No Image</div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gold text-brand-black text-center py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 font-medium uppercase tracking-widest text-xs">
                  Quick Add
                </div>
              </div>
              <h4 className="font-semibold text-brand-black truncate text-lg mb-2">{product.name}</h4>
              <p className="text-gold font-serif text-xl">{product.price} MAD</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
