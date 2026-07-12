import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import AddToCartButton from '@/components/AddToCartButton';

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true }
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-8 py-20 flex flex-col md:flex-row gap-16">
      <div className="w-full md:w-1/2">
        <div className="aspect-square bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
          {product.images[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-600 font-mono text-lg">No Image</div>
          )}
        </div>
      </div>
      
      <div className="w-full md:w-1/2 flex flex-col justify-center space-y-6">
        <a href="../shop" className="text-[10px] uppercase tracking-wider text-zinc-500 hover:text-[#cca43b] transition-colors mb-2 inline-block font-mono">
          ← Back to Shop
        </a>
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-[#cca43b] font-bold font-mono">{product.category.name}</p>
          <h1 className="text-3xl md:text-4xl font-serif text-white tracking-wide">{product.name}</h1>
          <p className="text-2xl font-mono text-zinc-200 border-b border-zinc-900 pb-4">{product.price} MAD</p>
        </div>
        
        <div className="text-zinc-400 leading-relaxed text-sm">
          {product.description}
        </div>

        {product.skinConcern && (
          <div className="flex items-center gap-3 pt-2">
            <span className="text-xs font-medium text-zinc-400">Target Concern:</span>
            <span className="bg-[#cca43b]/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest border border-[#cca43b]/20 text-[#cca43b] rounded-full">{product.skinConcern}</span>
          </div>
        )}

        <AddToCartButton product={{
          id: product.id,
          name: product.name,
          price: product.price,
          slug: product.slug,
          image: product.images[0]
        }} />

        <div className="text-xs text-zinc-400 space-y-3 bg-zinc-950 p-6 border border-zinc-900 rounded-xl leading-relaxed">
          <p className="flex items-center gap-2.5"><span className="text-[#cca43b] text-base">✦</span> Cash on Delivery exclusively</p>
          <p className="flex items-center gap-2.5"><span className="text-[#cca43b] text-base">✦</span> Direct import from Seoul</p>
          <p className="flex items-center gap-2.5"><span className="text-[#cca43b] text-base">✦</span> Premium Moroccan customer support</p>
        </div>
      </div>
    </div>
  );
}
