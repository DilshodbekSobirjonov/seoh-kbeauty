import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import { ShoppingBag, MapPin, Phone } from 'lucide-react';
import { z } from 'zod';
import AdminActionForm, { type AdminActionState } from '@/components/admin/AdminActionForm';
import AdminSubmitButton from '@/components/admin/AdminSubmitButton';

function getBadgeClass(status: string) {
  const map: Record<string, string> = {
    PENDING: 'admin-badge-pending', CONFIRMED: 'admin-badge-confirmed',
    SHIPPED: 'admin-badge-shipped', DELIVERED: 'admin-badge-delivered',
    CANCELLED: 'admin-badge-cancelled',
  };
  return 'admin-badge ' + (map[status] ?? 'admin-badge-pending');
}

export default async function AdminOrders() {
  await requireAuth();
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: { items: { include: { product: true } } }
  });

  async function updateStatus(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    try {
      await requireAuth();
      const id = z.string().cuid().parse(formData.get('id'));
      const status = z.enum(['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']).parse(formData.get('status'));
      const transitions: Record<string, string[]> = {
        PENDING: ['CONFIRMED', 'CANCELLED'],
        CONFIRMED: ['SHIPPED', 'CANCELLED'],
        SHIPPED: ['DELIVERED'],
        DELIVERED: [],
        CANCELLED: [],
      };

      await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
        if (order.status === status) return;
        if (!transitions[order.status]?.includes(status)) throw new Error(`Invalid transition from ${order.status} to ${status}.`);

        const updated = await tx.order.updateMany({
          where: {
            id,
            status: order.status,
            ...(status === 'CANCELLED' && !order.stockRestocked ? { stockRestocked: false } : {}),
          },
          data: {
            status,
            paymentStatus: status === 'DELIVERED' ? 'PAID' : 'UNPAID',
            deliveredAt: status === 'DELIVERED' ? new Date() : null,
            cancelledAt: status === 'CANCELLED' ? new Date() : null,
            stockRestocked: status === 'CANCELLED' ? true : order.stockRestocked,
          },
        });
        if (updated.count !== 1) throw new Error('This order changed in another session. Refresh and try again.');

        if (status === 'CANCELLED' && !order.stockRestocked) {
          for (const item of order.items) {
            await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
          }
        }
      });
      revalidatePath('/admin/orders');
      revalidatePath('/admin');
      return { success: true, message: 'Order status updated.' };
    } catch (error) {
      if (error instanceof z.ZodError) return { error: 'Invalid order status request.' };
      if (error instanceof Error && (error.message.startsWith('Invalid transition') || error.message.startsWith('This order changed'))) {
        return { error: error.message };
      }
      console.error('Order status update failed:', error);
      return { error: 'Unable to update this order. Refresh and try again.' };
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 lg:space-y-8">
      {/* Header */}
      <div style={{ borderBottom: '1px solid var(--black-border)', paddingBottom: '20px' }}>
        <h1 className="text-xl lg:text-2xl font-semibold text-[#F2EDE4] tracking-tight">Orders</h1>
        <p className="text-xs text-[#5A5550] mt-1 font-mono">{orders.length} orders total</p>
      </div>

      {/* Orders Table */}
      <div className="admin-card overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--black-border)', background: 'var(--black-surface)' }}>
              {['Order', 'Customer', 'Items', 'Total', 'Status & Action'].map(h => (
                <th key={h} className="px-4 py-3 text-[9px] font-mono uppercase tracking-[0.15em] text-[#3A3A38] font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="admin-table-row" style={{ borderTop: '1px solid var(--black-border)' }}>
                {/* Order ID + Date */}
                <td className="px-4 py-4">
                  <p className="font-mono text-xs text-[#C9A84C] font-bold">#{order.id.slice(-8).toUpperCase()}</p>
                  <p className="text-[10px] text-[#5A5550] font-mono mt-0.5">
                    {order.createdAt.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </td>

                {/* Customer */}
                <td className="px-4 py-4">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[rgba(201,168,76,0.12)] border border-[rgba(201,168,76,0.2)] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-[10px] font-bold text-[#C9A84C] font-mono">{order.customerName?.[0]?.toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#F2EDE4]">{order.customerName}</p>
                      <p className="text-[10px] font-mono text-[#5A5550] mt-0.5 flex items-center gap-1">
                        <Phone className="h-2.5 w-2.5" />{order.customerPhone}
                      </p>
                      {order.city && (
                        <p className="text-[10px] font-mono text-[#3A3A38] flex items-center gap-1">
                          <MapPin className="h-2.5 w-2.5" />{order.city}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Items */}
                <td className="px-4 py-4 max-w-[200px]">
                  <p className="text-xs text-[#5A5550] leading-relaxed line-clamp-2">
                    {order.items.map(item => item.quantity + 'x ' + item.product.name).join(', ')}
                  </p>
                </td>

                {/* Total */}
                <td className="px-4 py-4 font-mono text-sm font-bold" style={{ color: '#C9A84C' }}>
                  {Number(order.totalAmount).toFixed(2)} MAD
                </td>

                {/* Status + Form */}
                <td className="px-4 py-4">
                  <AdminActionForm action={updateStatus} successMessage="Order status updated." className="flex flex-col gap-2">
                    <input type="hidden" name="id" value={order.id} />
                    <span className={getBadgeClass(order.status)}>{order.status}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="relative">
                        <select
                          name="status"
                          defaultValue={order.status}
                          className="admin-input appearance-none text-[10px] py-1.5 pl-2.5 pr-7 w-auto cursor-pointer"
                          style={{ minWidth: 120 }}
                        >
                          {({
                            PENDING: ['PENDING','CONFIRMED','CANCELLED'],
                            CONFIRMED: ['CONFIRMED','SHIPPED','CANCELLED'],
                            SHIPPED: ['SHIPPED','DELIVERED'],
                            DELIVERED: ['DELIVERED'],
                            CANCELLED: ['CANCELLED'],
                          } as Record<string, string[]>)[order.status].map(s => (
                            <option key={s} value={s} style={{ background: 'var(--black-raised)' }}>{s}</option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[#5A5550]">
                          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                      </div>
                      <AdminSubmitButton idleLabel="Save" pendingLabel="Saving…" className="admin-btn-ghost text-[9px] py-1.5 px-2.5" />
                    </div>
                  </AdminActionForm>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <div className="p-12 text-center">
            <ShoppingBag className="h-10 w-10 text-[#3A3A38] mx-auto mb-3" />
            <p className="text-[#3A3A38] font-mono text-[10px] uppercase tracking-widest">No orders found</p>
          </div>
        )}
      </div>
    </div>
  );
}
