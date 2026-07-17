import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; concern?: string }>;
}) {
  const { category, concern } = await searchParams;

  const whereClause: { category?: { slug: string }; skinConcern?: string } = {};
  if (category) {
    whereClause.category = { slug: category };
  }
  if (concern) {
    whereClause.skinConcern = concern;
  }

  const products = await prisma.product.findMany({
    where: whereClause,
    include: { category: true },
    orderBy: { createdAt: 'desc' }
  });

  const categories = await prisma.category.findMany();
  // Get unique skin concerns
  const allProducts = await prisma.product.findMany({ select: { skinConcern: true } });
  const skinConcerns = Array.from(new Set(allProducts.map(p => p.skinConcern).filter((c): c is string => Boolean(c))));

  return (
    <div className="container-seoh py-12 lg:py-20 flex flex-col md:flex-row gap-8 lg:gap-13">
      
      {/* Filters Sidebar */}
      <aside className="w-full md:w-60 shrink-0 space-y-8">
        <div className="border-b border-[#1E1E1E] pb-4">
          <h2 className="text-lg font-serif font-bold text-[#F2EDE4] tracking-tight">Filtres</h2>
        </div>
        
        {/* Categories Filter */}
        <div className="space-y-3.5">
          <h3 className="text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.2em]">Catégories</h3>
          <ul className="space-y-1">
            <li>
              <a
                href={concern ? `?concern=${encodeURIComponent(concern)}` : '?'}
                className={`text-xs font-mono uppercase tracking-wider transition-all duration-200 block py-2 px-3 rounded-lg border ${
                  !category
                    ? 'bg-[rgba(201,168,76,0.1)] border-[rgba(201,168,76,0.35)] text-[#E8C96A] font-bold'
                    : 'border-transparent text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616]'
                }`}
              >
                Tous les Produits
              </a>
            </li>
            {categories.map(cat => (
              <li key={cat.id}>
                <a
                  href={`?category=${cat.slug}${concern ? `&concern=${encodeURIComponent(concern)}` : ''}`}
                  className={`text-xs font-mono uppercase tracking-wider transition-all duration-200 block py-2 px-3 rounded-lg border ${
                    category === cat.slug
                      ? 'bg-[rgba(201,168,76,0.1)] border-[rgba(201,168,76,0.35)] text-[#E8C96A] font-bold'
                      : 'border-transparent text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616]'
                  }`}
                >
                  {cat.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Skin Concern Filter */}
        <div className="space-y-3.5">
          <h3 className="text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.2em]">Préoccupations</h3>
          <ul className="space-y-1">
            <li>
              <a
                href={category ? `?category=${category}` : '?'}
                className={`text-xs font-mono uppercase tracking-wider transition-all duration-200 block py-2 px-3 rounded-lg border ${
                  !concern
                    ? 'bg-[rgba(201,168,76,0.1)] border-[rgba(201,168,76,0.35)] text-[#E8C96A] font-bold'
                    : 'border-transparent text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616]'
                }`}
              >
                Toutes
              </a>
            </li>
            {skinConcerns.map(c => (
              <li key={c}>
                <a
                  href={`?concern=${encodeURIComponent(c)}${category ? `&category=${category}` : ''}`}
                  className={`text-xs font-mono uppercase tracking-wider transition-all duration-200 block py-2 px-3 rounded-lg border capitalize ${
                    concern === c
                      ? 'bg-[rgba(201,168,76,0.1)] border-[rgba(201,168,76,0.35)] text-[#E8C96A] font-bold'
                      : 'border-transparent text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616]'
                  }`}
                >
                  {c}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Product Grid */}
      <div className="flex-1">
        <div className="flex justify-between items-end mb-8 border-b border-[#1E1E1E] pb-4">
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#F2EDE4] tracking-tight">Découvrir la Collection</h1>
          <span className="text-[10px] text-[#5A5550] font-mono uppercase tracking-widest">{products.length} Produits</span>
        </div>

        {products.length === 0 ? (
          <p className="text-[#5A5550] italic text-xs font-mono uppercase tracking-wider py-8">Aucun produit ne correspond à ces filtres.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
