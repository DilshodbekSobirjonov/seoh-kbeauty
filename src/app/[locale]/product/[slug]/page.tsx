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
        <div className="aspect-square bg-[#E8E8E8] overflow-hidden">
          {product.images[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-brand-black/20 font-serif text-2xl">No Image</div>
          )}
        </div>
      </div>
      
      <div className="w-full md:w-1/2 flex flex-col justify-center">
        <a href="../shop" className="text-xs uppercase tracking-widest text-brand-black/50 hover:text-gold transition-colors mb-4 inline-block">
          ← Back to Shop
        </a>
        <p className="text-sm uppercase tracking-widest text-gold mb-2 font-semibold">{product.category.name}</p>
        <h1 className="text-4xl md:text-5xl font-serif text-brand-black mb-6">{product.name}</h1>
        <p className="text-3xl font-serif text-brand-black mb-8 border-b border-brand-black/10 pb-8">{product.price} MAD</p>
        
        <div className="text-brand-black/70 leading-relaxed mb-10 text-lg">
          {product.description}
        </div>

        {product.skinConcern && (
          <div className="mb-10 flex items-center gap-3">
            <span className="text-xs uppercase tracking-widest font-semibold text-brand-black">Target Concern:</span>
            <span className="bg-cream px-4 py-1.5 text-xs font-medium uppercase tracking-widest border border-gold/30 text-brand-black">{product.skinConcern}</span>
          </div>
        )}

        <AddToCartButton product={{
          id: product.id,
          name: product.name,
          price: product.price,
          slug: product.slug,
          image: product.images[0]
        }} />

        <div className="text-sm text-brand-black/60 space-y-3 mt-4 bg-cream p-6 border border-brand-black/5">
          <p className="flex items-center gap-2"><span className="text-gold">✦</span> Cash on Delivery exclusively</p>
          <p className="flex items-center gap-2"><span className="text-gold">✦</span> Direct import from Seoul</p>
          <p className="flex items-center gap-2"><span className="text-gold">✦</span> Premium Moroccan customer support</p>
        </div>
      </div>
    </div>
  );
}
