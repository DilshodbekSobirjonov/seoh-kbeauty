import { prisma } from '@/lib/prisma';

export default async function AdminProducts() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-end border-b border-neutral-900 pb-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-serif text-white tracking-widest">Manage Products</h1>
          <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest">Store Catalog</p>
        </div>
        <a href="/admin/products/new" className="bg-[#cca43b] text-black px-6 py-2.5 rounded-lg uppercase tracking-widest text-[10px] font-mono font-bold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-[#cca43b]/10">
          Add New Product
        </a>
      </div>
      
      <div className="bg-[#0a0a0a] border border-neutral-800 rounded-2xl shadow-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead>
            <tr className="border-b border-neutral-900 bg-neutral-950 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
              <th className="p-5 font-semibold w-16">Image</th>
              <th className="p-5 font-semibold">Name</th>
              <th className="p-5 font-semibold">Category</th>
              <th className="p-5 font-semibold">Price</th>
              <th className="p-5 font-semibold">Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-900">
            {products.map(product => (
              <tr key={product.id} className="hover:bg-neutral-900/50 transition-colors text-sm group">
                <td className="p-5">
                  <div className="w-12 h-12 bg-neutral-900 rounded-lg overflow-hidden border border-neutral-800">
                    {product.images[0] ? <img src={product.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" /> : <div className="w-full h-full flex items-center justify-center text-neutral-600 font-mono text-[8px]">NO IMG</div>}
                  </div>
                </td>
                <td className="p-5 font-medium text-neutral-200">{product.name}</td>
                <td className="p-5 text-neutral-500 text-xs">
                  <span className="bg-neutral-900 px-2 py-1 rounded-md border border-neutral-800">{product.category.name}</span>
                </td>
                <td className="p-5 text-[#cca43b] font-mono text-xs">{product.price.toFixed(2)} MAD</td>
                <td className="p-5">
                  <span className={`px-3 py-1.5 text-[9px] font-mono uppercase tracking-widest font-bold rounded-md ${product.stock > 10 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : product.stock > 0 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                    {product.stock} In Stock
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <p className="p-10 text-center text-neutral-600 font-mono text-xs uppercase tracking-widest">No products found.</p>
        )}
      </div>
    </div>
  );
}
