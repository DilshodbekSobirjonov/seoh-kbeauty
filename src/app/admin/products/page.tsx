import Link from 'next/link';
import { Eye, EyeOff, Package, Pencil, Plus } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import ConfirmSubmitButton from '@/components/admin/ConfirmSubmitButton';
import PendingIconButton from '@/components/admin/PendingIconButton';
import { archiveOrDeleteProduct, toggleProduct } from './actions';
import AdminActionForm from '@/components/admin/AdminActionForm';

const PAGE_SIZE = 50;

export default async function AdminProducts({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAuth();
  const params = await searchParams;
  const requestedPage = Number(params.page ?? '1');
  const rawPage = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const totalCount = await prisma.product.count();
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const page = Math.min(rawPage, totalPages);

  const products = await prisma.product.findMany({
    include: { category: true, _count: { select: { orderItems: true } } },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 lg:space-y-8">
      <div className="flex items-start justify-between border-b border-[#1E1E1E] pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#F2EDE4] lg:text-2xl">Products</h1>
          <p className="mt-1 text-xs font-mono text-[#5A5550]">{totalCount} products in catalog</p>
        </div>
        <Link href="/admin/products/new" className="admin-btn-primary"><Plus className="h-3.5 w-3.5" />Add Product</Link>
      </div>

      <div className="admin-card overflow-x-auto overflow-hidden">
        <table className="w-full min-w-[800px] border-collapse text-left">
          <thead><tr className="border-b border-[#1E1E1E] bg-[#0E0E0E]">
            {['', 'Product', 'Category', 'Price', 'Stock', 'Visibility', 'Actions'].map((heading) => <th key={heading} className="px-4 py-3 text-[9px] font-mono font-semibold uppercase tracking-[0.15em] text-[#3A3A38]">{heading}</th>)}
          </tr></thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="admin-table-row border-t border-[#1E1E1E]">
                <td className="px-4 py-3"><div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-[#1E1E1E] bg-[#161616]">{product.images[0] ? <img src={product.images[0]} alt="" className="h-full w-full object-cover" /> : <Package className="h-5 w-5 text-[#3A3A38]" />}</div></td>
                <td className="px-4 py-3"><p className="text-sm font-medium text-[#F2EDE4]">{product.name}</p><p className="mt-0.5 text-[10px] font-mono text-[#5A5550]">{product.slug}</p></td>
                <td className="px-4 py-3"><span className="rounded-lg border border-[#1E1E1E] bg-[#161616] px-2.5 py-1 text-[10px] font-mono text-[#9A9590]">{product.category.name}</span></td>
                <td className="px-4 py-3 text-sm font-bold font-mono text-[#C9A84C]">{Number(product.price).toFixed(2)} MAD</td>
                <td className="px-4 py-3"><span className={`admin-badge ${product.stock > 10 ? 'admin-badge-instock' : product.stock > 0 ? 'admin-badge-low' : 'admin-badge-out'}`}>{product.stock > 10 ? `${product.stock} in stock` : product.stock > 0 ? `Low: ${product.stock}` : 'Out'}</span></td>
                <td className="px-4 py-3"><span className={product.isActive ? 'admin-badge admin-badge-delivered' : 'admin-badge admin-badge-cancelled'}>{product.isActive ? 'Live' : 'Hidden'}</span></td>
                <td className="px-4 py-3"><div className="flex items-center gap-1">
                  <Link href={`/admin/products/${product.id}/edit`} className="p-2 text-zinc-500 hover:text-[#C9A84C]" title="Edit product"><Pencil className="h-4 w-4" /></Link>
                  <AdminActionForm action={toggleProduct.bind(null, product.id)}><PendingIconButton className="p-2 text-zinc-500 hover:text-[#C9A84C]" title={product.isActive ? 'Hide product' : 'Publish product'}>{product.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</PendingIconButton></AdminActionForm>
                  <AdminActionForm action={archiveOrDeleteProduct.bind(null, product.id)}><ConfirmSubmitButton message={product._count.orderItems ? 'This product has order history and will be archived. Continue?' : 'Permanently delete this product?'} label={product._count.orderItems ? 'Archive' : 'Delete'} /></AdminActionForm>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <div className="p-12 text-center"><Package className="mx-auto mb-3 h-10 w-10 text-[#3A3A38]" /><p className="text-[10px] font-mono uppercase tracking-widest text-[#3A3A38]">No products yet</p><Link href="/admin/products/new" className="admin-btn-primary mt-4 inline-flex"><Plus className="h-3.5 w-3.5" />Add first product</Link></div>}
      </div>

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-4 pt-4" aria-label="Products pagination">
          <Link
            href={`/admin/products?page=${Math.max(1, page - 1)}`}
            aria-disabled={page === 1}
            className={`px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-md border ${page === 1 ? 'border-[#1E1E1E] text-[#3A3A38] pointer-events-none' : 'border-[#C9A84C]/30 text-[#C9A84C] hover:bg-[#C9A84C]/10'}`}
          >
            Previous
          </Link>
          <span className="text-xs font-mono text-[#5A5550]">Page {page} of {totalPages}</span>
          <Link
            href={`/admin/products?page=${Math.min(totalPages, page + 1)}`}
            aria-disabled={page === totalPages}
            className={`px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-md border ${page === totalPages ? 'border-[#1E1E1E] text-[#3A3A38] pointer-events-none' : 'border-[#C9A84C]/30 text-[#C9A84C] hover:bg-[#C9A84C]/10'}`}
          >
            Next
          </Link>
        </nav>
      )}
    </div>
  );
}
