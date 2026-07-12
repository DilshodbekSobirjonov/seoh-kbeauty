import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export default async function AdminOrders() {
  const orders = await prisma.order.findMany({ 
    orderBy: { createdAt: 'desc' },
    include: { items: { include: { product: true } } }
  });

  async function updateStatus(formData: FormData) {
    'use server';
    const id = formData.get('id') as string;
    const status = formData.get('status') as any;
    await prisma.order.update({
      where: { id },
      data: { status }
    });
    revalidatePath('/admin/orders');
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col gap-1 border-b border-neutral-900 pb-6">
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Orders</h1>
        <p className="text-xs text-zinc-500">Manage client orders and fulfillment</p>
      </div>
      
      <div className="bg-[#0a0a0a] border border-neutral-800 rounded-2xl shadow-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead>
            <tr className="border-b border-neutral-900 bg-neutral-950 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
              <th className="p-5 font-semibold">Order Details</th>
              <th className="p-5 font-semibold">Customer</th>
              <th className="p-5 font-semibold">Total</th>
              <th className="p-5 font-semibold">Status & Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-900">
            {orders.map(order => (
              <tr key={order.id} className="hover:bg-neutral-900/50 transition-colors text-sm group">
                <td className="p-5 max-w-[300px]">
                  <div className="font-mono text-xs text-neutral-400 group-hover:text-[#cca43b] transition-colors mb-2">#{order.id.slice(-8)}</div>
                  <div className="text-neutral-500 text-xs leading-relaxed">
                    {order.items.map(item => `${item.quantity}x ${item.product.name}`).join(', ')}
                  </div>
                </td>
                <td className="p-5">
                  <div className="font-medium text-neutral-200 mb-1">{order.customerName}</div>
                  <div className="text-neutral-500 font-mono text-xs mb-1">{order.customerPhone}</div>
                  <div className="text-neutral-500 text-xs">{order.city}</div>
                </td>
                <td className="p-5 font-mono text-xs text-zinc-100">{order.totalAmount.toFixed(2)} MAD</td>
                <td className="p-5">
                  <form action={updateStatus} className="flex items-center gap-3">
                    <input type="hidden" name="id" value={order.id} />
                    <div className="relative">
                      <select name="status" defaultValue={order.status} className="appearance-none bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 py-2 pl-3 pr-8 rounded-md uppercase tracking-wider focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-all cursor-pointer">
                        <option value="PENDING" className="bg-zinc-950">Pending</option>
                        <option value="CONFIRMED" className="bg-zinc-950">Confirmed</option>
                        <option value="SHIPPED" className="bg-zinc-950">Shipped</option>
                        <option value="DELIVERED" className="bg-zinc-950">Delivered</option>
                        <option value="CANCELLED" className="bg-zinc-950">Cancelled</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-zinc-500">
                        <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                    </div>
                    <button type="submit" className="bg-zinc-100 hover:bg-zinc-200 text-zinc-950 px-3 py-2 rounded-md text-xs font-medium transition-colors">
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="p-10 text-center text-neutral-600 font-mono text-xs uppercase tracking-widest">No orders found.</p>
        )}
      </div>
    </div>
  );
}
