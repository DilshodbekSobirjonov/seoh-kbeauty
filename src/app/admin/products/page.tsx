import { prisma } from '@/lib/prisma';

export default async function AdminProducts() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div>
      <div className="flex justify-between items-end mb-8 border-b border-brand-black/10 pb-4">
        <h1 className="text-3xl font-serif text-brand-black">Manage Products</h1>
        <a href="/admin/products/new" className="bg-gold text-brand-black px-6 py-2 uppercase tracking-widest text-xs font-bold hover:bg-brand-black hover:text-gold transition-colors">
          Add New Product
        </a>
      </div>
      
      <div className="bg-white border border-brand-black/5 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead>
            <tr className="border-b border-brand-black/10 bg-brand-black/5 text-xs uppercase tracking-widest text-brand-black/70">
              <th className="p-4 w-16">Image</th>
              <th className="p-4">Name</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} className="border-b border-brand-black/5 hover:bg-cream/30 text-sm">
                <td className="p-4">
                  <div className="w-10 h-10 bg-gray-100">
                    {product.images[0] && <img src={product.images[0]} alt="" className="w-full h-full object-cover" />}
                  </div>
                </td>
                <td className="p-4 font-medium text-brand-black">{product.name}</td>
                <td className="p-4 text-brand-black/70">{product.category.name}</td>
                <td className="p-4 text-gold font-serif">{product.price} MAD</td>
                <td className="p-4">{product.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
