import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Plus, ArrowUpRight, Package } from 'lucide-react';

export default async function AdminProducts() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between" style={{ borderBottom: '1px solid var(--black-border)', paddingBottom: '20px' }}>
        <div>
          <h1 className="text-xl lg:text-2xl font-semibold text-[#F2EDE4] tracking-tight">Products</h1>
          <p className="text-xs text-[#5A5550] mt-1 font-mono">{products.length} products in catalog</p>
        </div>
        <Link href="/admin/products/new" className="admin-btn-primary">
          <Plus className="h-3.5 w-3.5" />
          Add Product
        </Link>
      </div>

      {/* Products Table */}
      <div className="admin-card overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--black-border)', background: 'var(--black-surface)' }}>
              {['', 'Product', 'Category', 'Price', 'Stock'].map((h, i) => (
                <th key={i} className="px-4 py-3 text-[9px] font-mono uppercase tracking-[0.15em] text-[#3A3A38] font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} className="admin-table-row" style={{ borderTop: '1px solid var(--black-border)' }}>
                <td className="px-4 py-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#161616] border border-[#1E1E1E] flex items-center justify-center flex-shrink-0">
                    {product.images[0]
                      ? <img src={product.images[0]} alt="" className="w-full h-full object-cover hover:scale-110 transition-transform duration-300" referrerPolicy="no-referrer" />
                      : <Package className="h-5 w-5 text-[#3A3A38]" />
                    }
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-[#F2EDE4]">{product.name}</p>
                  <p className="text-[10px] text-[#5A5550] font-mono mt-0.5">{product.slug}</p>
                </td>
                <td className="px-4 py-3">
                  <span className="text-[10px] font-mono bg-[#161616] border border-[#1E1E1E] text-[#9A9590] px-2.5 py-1 rounded-lg">
                    {product.category.name}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-sm font-bold" style={{ color: '#C9A84C' }}>
                  {Number(product.price).toFixed(2)} MAD
                </td>
                <td className="px-4 py-3">
                  <span className={
                    'admin-badge ' +
                    (product.stock > 10 ? 'admin-badge-instock' : product.stock > 0 ? 'admin-badge-low' : 'admin-badge-out')
                  }>
                    {product.stock > 10 ? 'In Stock' : product.stock > 0 ? 'Low ' + product.stock : 'Out'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <div className="p-12 text-center">
            <Package className="h-10 w-10 text-[#3A3A38] mx-auto mb-3" />
            <p className="text-[#3A3A38] font-mono text-[10px] uppercase tracking-widest">No products yet</p>
            <Link href="/admin/products/new" className="admin-btn-primary mt-4 inline-flex">
              <Plus className="h-3.5 w-3.5" /> Add First Product
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}