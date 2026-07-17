import { prisma } from '@/lib/prisma';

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
  });

  const categories = await prisma.category.findMany();
  // Get unique skin concerns
  const allProducts = await prisma.product.findMany({ select: { skinConcern: true } });
  const skinConcerns = Array.from(new Set(allProducts.map(p => p.skinConcern).filter(Boolean)));

  return (
    <div className="max-w-7xl mx-auto px-8 py-16 flex flex-col md:flex-row gap-12">
      {/* Filters Sidebar */}
      <aside className="w-full md:w-64 shrink-0 space-y-8">
        <div>
          <h2 className="text-xl font-semibold text-white mb-6 border-b border-zinc-900 pb-4">Filters</h2>
        </div>
        
        <div className="space-y-4">
          <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest font-mono">Categories</h3>
          <ul className="space-y-2">
            <li>
              <a href="?category=" className={`text-sm transition-colors block py-1.5 ${!category ? 'text-[#cca43b] font-semibold' : 'text-zinc-400 hover:text-zinc-100'}`}>
                All Products
              </a>
            </li>
            {categories.map(cat => (
              <li key={cat.id}>
                <a href={`?category=${cat.slug}${concern ? `&concern=${concern}` : ''}`} className={`text-sm transition-colors block py-1.5 ${category === cat.slug ? 'text-[#cca43b] font-semibold' : 'text-zinc-400 hover:text-zinc-100'}`}>
                  {cat.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest font-mono">Skin Concern</h3>
          <ul className="space-y-2">
            <li>
              <a href={`?${category ? `category=${category}` : ''}`} className={`text-sm transition-colors block py-1.5 ${!concern ? 'text-[#cca43b] font-semibold' : 'text-zinc-400 hover:text-zinc-100'}`}>
                Any
              </a>
            </li>
            {skinConcerns.map(c => (
              <li key={c}>
                <a href={`?concern=${c}${category ? `&category=${category}` : ''}`} className={`text-sm transition-colors block py-1.5 ${concern === c ? 'text-[#cca43b] font-semibold' : 'text-zinc-400 hover:text-zinc-100'}`}>
                  {c}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Product Grid */}
      <div className="flex-1">
        <div className="flex justify-between items-end mb-8 border-b border-zinc-900 pb-4">
          <h1 className="text-2xl font-semibold text-white tracking-tight">Shop the Collection</h1>
          <span className="text-xs text-zinc-500 font-mono uppercase tracking-wider">{products.length} Products</span>
        </div>

        {products.length === 0 ? (
          <p className="text-zinc-500 italic text-sm font-mono">No products found for the selected filters.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <a href={`product/${product.slug}`} key={product.id} className="group cursor-pointer block space-y-3">
                <div className="aspect-square bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden relative shadow-lg">
                  {product.images[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-700 font-mono text-sm">No Image</div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-[#cca43b] text-black text-center py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 font-bold uppercase tracking-widest text-[10px]">
                    View Details
                  </div>
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-zinc-100 group-hover:text-[#cca43b] transition-colors truncate text-sm">{product.name}</h4>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-mono truncate">{product.category.name}</p>
                  <p className="text-[#cca43b] font-mono font-semibold text-base pt-0.5">{product.price} MAD</p>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
