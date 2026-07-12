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
    <div>
      <h1 className="text-3xl font-serif text-brand-black mb-8 border-b border-brand-black/10 pb-4">Manage Orders</h1>
      
      <div className="bg-white border border-brand-black/5 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead>
            <tr className="border-b border-brand-black/10 bg-brand-black/5 text-xs uppercase tracking-widest text-brand-black/70">
              <th className="p-4">Order Details</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Total</th>
              <th className="p-4">Status & Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="border-b border-brand-black/5 hover:bg-cream/30 transition-colors text-sm">
                <td className="p-4 max-w-[300px]">
                  <div className="font-mono text-xs mb-2">ID: {order.id.slice(-8)}</div>
                  <div className="text-brand-black/70 text-xs">
                    {order.items.map(item => `${item.quantity}x ${item.product.name}`).join(', ')}
                  </div>
                </td>
                <td className="p-4">
                  <div className="font-medium text-brand-black">{order.customerName}</div>
                  <div className="text-brand-black/70 text-xs">{order.customerPhone}</div>
                  <div className="text-brand-black/70 text-xs">{order.city}</div>
                </td>
                <td className="p-4 text-gold font-serif font-medium">{order.totalAmount} MAD</td>
                <td className="p-4">
                  <form action={updateStatus} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={order.id} />
                    <select name="status" defaultValue={order.status} className="border border-brand-black/20 text-xs p-2 uppercase tracking-widest focus:outline-none focus:border-gold bg-white">
                      <option value="PENDING">Pending</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                    <button type="submit" className="bg-brand-black text-cream px-3 py-2 text-xs uppercase tracking-widest hover:bg-gold transition-colors">
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="p-8 text-center text-brand-black/50 italic">No orders found.</p>
        )}
      </div>
    </div>
  );
}
