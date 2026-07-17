import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import MeshGradient from '@/components/MeshGradient';

export default async function BrandsPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <div className="relative min-h-[85vh] py-16 sm:py-24 overflow-hidden">
      <MeshGradient />
      
      <div className="container-seoh relative z-10">
        <div className="text-center mb-16">
          <span className="section-label text-[#E3356F] drop-shadow-md">DECOUVREZ</span>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold text-[#080808] mt-2 tracking-tight">Nos Marques</h1>
          <p className="text-base text-[#5A5550] mt-4 font-medium max-w-xl mx-auto">
            Découvrez notre sélection exclusive des meilleures marques de la K-Beauty.
          </p>
        </div>

        {brands.length === 0 ? (
          <p className="text-center text-[#5A5550] font-medium italic">Les marques arrivent bientôt.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 max-w-6xl mx-auto">
            {brands.map((brand) => (
              <Link 
                key={brand.id} 
                href={`/shop?brand=${brand.slug}`}
                className="group relative flex items-center justify-center aspect-[4/3] sm:aspect-square p-6 rounded-2xl bg-white/70 backdrop-blur-md border border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_48px_rgba(0,0,0,0.08)] hover:bg-white/90 transition-all duration-300"
              >
                {brand.logoUrl ? (
                  <img 
                    src={brand.logoUrl} 
                    alt={brand.name} 
                    className="max-w-[80%] max-h-[60%] object-contain mix-blend-multiply opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300" 
                  />
                ) : (
                  <span className="font-serif font-bold text-xl sm:text-2xl text-[#333] tracking-wide text-center group-hover:scale-105 transition-transform duration-300">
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
