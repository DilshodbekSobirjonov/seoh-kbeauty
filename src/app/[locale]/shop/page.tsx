import { prisma } from '@/lib/prisma';

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; concern?: string }>;
}) {
  const { category, concern } = await searchParams;

  const whereClause: any = {};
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
      <aside className="w-full md:w-64 shrink-0">
        <h2 className="text-2xl font-serif text-brand-black mb-6 border-b border-brand-black/10 pb-4">Filters</h2>
        
        <div className="mb-8">
          <h3 className="font-semibold text-brand-black mb-4 uppercase tracking-widest text-sm">Categories</h3>
          <ul className="space-y-3">
            <li><a href="?category=" className={`text-sm tracking-wide transition-colors ${!category ? 'text-gold font-semibold' : 'text-brand-black/70 hover:text-gold'}`}>All Products</a></li>
            {categories.map(cat => (
              <li key={cat.id}>
                <a href={`?category=${cat.slug}${concern ? `&concern=${concern}` : ''}`} className={`text-sm tracking-wide transition-colors ${category === cat.slug ? 'text-gold font-semibold' : 'text-brand-black/70 hover:text-gold'}`}>
                  {cat.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-brand-black mb-4 uppercase tracking-widest text-sm">Skin Concern</h3>
          <ul className="space-y-3">
            <li><a href={`?${category ? `category=${category}` : ''}`} className={`text-sm tracking-wide transition-colors ${!concern ? 'text-gold font-semibold' : 'text-brand-black/70 hover:text-gold'}`}>Any</a></li>
            {skinConcerns.map(c => (
              <li key={c}>
                <a href={`?concern=${c}${category ? `&category=${category}` : ''}`} className={`text-sm tracking-wide transition-colors ${concern === c ? 'text-gold font-semibold' : 'text-brand-black/70 hover:text-gold'}`}>
                  {c}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Product Grid */}
      <div className="flex-1">
        <div className="flex justify-between items-end mb-8 border-b border-brand-black/10 pb-4">
          <h1 className="text-4xl font-serif text-brand-black">Shop the Collection</h1>
          <span className="text-sm text-brand-black/50 uppercase tracking-widest">{products.length} Products</span>
        </div>

        {products.length === 0 ? (
          <p className="text-brand-black/50 italic font-serif text-lg">No products found for the selected filters.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <a href={`product/${product.slug}`} key={product.id} className="group cursor-pointer block">
                <div className="aspect-square bg-[#E8E8E8] mb-4 overflow-hidden relative">
                  {product.images[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-brand-black/20 font-serif">No Image</div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gold text-brand-black text-center py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 font-medium uppercase tracking-widest text-xs">
                    View Details
                  </div>
                </div>
                <h4 className="font-semibold text-brand-black truncate mb-1">{product.name}</h4>
                <p className="text-xs uppercase tracking-widest text-brand-black/50 mb-2 truncate">{product.category.name}</p>
                <p className="text-gold font-serif text-lg">{product.price} MAD</p>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
