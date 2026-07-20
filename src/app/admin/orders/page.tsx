import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import Link from 'next/link';
import { Archive, CheckCircle2, MapPin, Phone, ShoppingBag } from 'lucide-react';
import { z } from 'zod';
import AdminActionForm, { type AdminActionState } from '@/components/admin/AdminActionForm';
import AdminSubmitButton from '@/components/admin/AdminSubmitButton';
import ConfirmSubmitButton from '@/components/admin/ConfirmSubmitButton';
import {
  ORDER_STATUSES,
  canTransitionOrderStatus,
  isOrderHistoryStatus,
  isPendingOrder,
  type OrderStatus,
} from '@/lib/order-workflow';

function getBadgeClass(status: string) {
  const map: Record<string, string> = {
    PENDING: 'admin-badge-pending',
    CONFIRMED: 'admin-badge-confirmed',
    SHIPPED: 'admin-badge-shipped',
    DELIVERED: 'admin-badge-delivered',
    CANCELLED: 'admin-badge-cancelled',
  };
  return `admin-badge ${map[status] ?? 'admin-badge-pending'}`;
}

function getActionCopy(status: OrderStatus) {
  if (status === 'CONFIRMED') return { next: 'SHIPPED' as const, idle: 'Mark shipped', pending: 'Updating…' };
  if (status === 'SHIPPED') return { next: 'DELIVERED' as const, idle: 'Mark delivered', pending: 'Updating…' };
  return null;
}

const PAGE_SIZE = 20;

export default async function AdminOrders({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  await requireAuth();
  const params = await searchParams;
  const requestedPage = Number(params.page ?? '1');
  const rawPage = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const totalCount = await prisma.order.count();
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const page = Math.min(rawPage, totalPages);
  const skip = (page - 1) * PAGE_SIZE;

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    skip,
    take: PAGE_SIZE,
    include: { items: { include: { product: { select: { id: true, name: true, images: true } } } } },
  });

  async function updateStatus(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    try {
      await requireAuth();
      const id = z.string().cuid().parse(formData.get('id'));
      const status = z.enum(ORDER_STATUSES).parse(formData.get('status'));

      await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
        const currentStatus = z.enum(ORDER_STATUSES).parse(order.status);
        if (currentStatus === status) return;
        if (!canTransitionOrderStatus(currentStatus, status)) {
          throw new Error(`Invalid transition from ${currentStatus} to ${status}.`);
        }

        const updated = await tx.order.updateMany({
          where: {
            id,
            status: currentStatus,
            ...(status === 'CANCELLED' && !order.stockRestocked ? { stockRestocked: false } : {}),
          },
          data: {
            status,
            ...(status === 'DELIVERED' ? { paymentStatus: 'PAID' as const } : {}),
            deliveredAt: status === 'DELIVERED' ? new Date() : null,
            cancelledAt: status === 'CANCELLED' ? new Date() : null,
            stockRestocked: status === 'CANCELLED' ? true : order.stockRestocked,
          },
        });
        if (updated.count !== 1) throw new Error('This order changed in another session. Refresh and try again.');

        if (status === 'CANCELLED' && !order.stockRestocked) {
          for (const item of order.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      });
      revalidatePath('/admin/orders');
      revalidatePath('/admin');
      return {
        success: true,
        message: status === 'CONFIRMED' ? 'Order confirmed and moved to history.' : 'Order status updated.',
      };
    } catch (error) {
      if (error instanceof z.ZodError) return { error: 'Invalid order status request.' };
      if (error instanceof Error && (error.message.startsWith('Invalid transition') || error.message.startsWith('This order changed'))) {
        return { error: error.message };
      }
      console.error('Order status update failed:', error);
      return { error: 'Unable to update this order. Refresh and try again.' };
    }
  }

  const pendingOrders = orders.filter((order) => isPendingOrder(order.status as OrderStatus));
  const historyOrders = orders.filter((order) => isOrderHistoryStatus(order.status as OrderStatus));

  function renderOrdersTable(displayedOrders: typeof orders, emptyMessage: string) {
    if (displayedOrders.length === 0) {
      return (
        <div className="p-10 text-center">
          <ShoppingBag className="mx-auto mb-3 h-9 w-9 text-[#3A3A38]" />
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#5A5550]">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#1E1E1E] bg-[#101010]">
              {['Order', 'Customer', 'Items', 'Total', 'Status & action'].map((heading) => (
                <th key={heading} className="px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#5A5550]">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayedOrders.map((order) => {
              const status = order.status as OrderStatus;
              const actionCopy = getActionCopy(status);
              return (
                <tr key={order.id} className="admin-table-row border-t border-[#1E1E1E]">
                  <td className="px-4 py-4 align-top">
                    <p className="font-mono text-xs font-bold text-[#C9A84C]">#{order.id.slice(-8).toUpperCase()}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#5A5550]">
                      {order.createdAt.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[rgba(201,168,76,0.2)] bg-[rgba(201,168,76,0.12)]">
                        <span className="font-mono text-[10px] font-bold text-[#C9A84C]">{order.customerName?.[0]?.toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#F2EDE4]">{order.customerName}</p>
                        <p className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-[#5A5550]">
                          <Phone className="h-2.5 w-2.5" />{order.customerPhone}
                        </p>
                        {order.city && (
                          <p className="flex items-center gap-1 font-mono text-[10px] text-[#3A3A38]">
                            <MapPin className="h-2.5 w-2.5" />{order.city}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[210px] px-4 py-4 align-top">
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#77716B]">
                      {order.items.map((item) => `${item.quantity}x ${item.product.name}`).join(', ')}
                    </p>
                  </td>
                  <td className="px-4 py-4 align-top font-mono text-sm font-bold text-[#C9A84C]">
                    {Number(order.totalAmount).toFixed(2)} MAD
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex min-w-[180px] flex-col items-start gap-2.5">
                      <span className={getBadgeClass(status)}>{status}</span>
                      {status === 'PENDING' && (
                        <div className="flex flex-wrap gap-2">
                          <AdminActionForm action={updateStatus} successMessage="Order confirmed and moved to history.">
                            <input type="hidden" name="id" value={order.id} />
                            <input type="hidden" name="status" value="CONFIRMED" />
                            <AdminSubmitButton idleLabel="Confirm order" pendingLabel="Confirming…" className="admin-btn-primary px-3 py-2 text-[10px]" />
                          </AdminActionForm>
                          <AdminActionForm action={updateStatus}>
                            <input type="hidden" name="id" value={order.id} />
                            <input type="hidden" name="status" value="CANCELLED" />
                            <ConfirmSubmitButton
                              message="Cancel this order and restore its stock?"
                              label="Cancel order"
                              icon="cancel"
                              showLabel
                              className="admin-btn-ghost flex items-center gap-1.5 px-3 py-2 text-[10px] text-red-400 hover:text-red-300"
                            />
                          </AdminActionForm>
                        </div>
                      )}
                      {actionCopy && (
                        <div className="flex flex-wrap gap-2">
                          <AdminActionForm action={updateStatus} successMessage="Order status updated.">
                            <input type="hidden" name="id" value={order.id} />
                            <input type="hidden" name="status" value={actionCopy.next} />
                            <AdminSubmitButton idleLabel={actionCopy.idle} pendingLabel={actionCopy.pending} className="admin-btn-primary px-3 py-2 text-[10px]" />
                          </AdminActionForm>
                          {status === 'CONFIRMED' && (
                            <AdminActionForm action={updateStatus}>
                              <input type="hidden" name="id" value={order.id} />
                              <input type="hidden" name="status" value="CANCELLED" />
                              <ConfirmSubmitButton
                                message="Cancel this confirmed order and restore its stock?"
                                label="Cancel order"
                                icon="cancel"
                                showLabel
                                className="admin-btn-ghost flex items-center gap-1.5 px-3 py-2 text-[10px] text-red-400 hover:text-red-300"
                              />
                            </AdminActionForm>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 lg:space-y-8">
      <div className="border-b border-[#1E1E1E] pb-5">
        <h1 className="text-xl font-semibold tracking-tight text-[#F2EDE4] lg:text-2xl">Orders</h1>
        <p className="mt-1 font-mono text-xs text-[#5A5550]">{orders.length} orders total</p>
      </div>

      <section className="space-y-3" aria-labelledby="pending-orders-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="pending-orders-heading" className="flex items-center gap-2 text-base font-semibold text-[#F2EDE4]">
              <CheckCircle2 className="h-4 w-4 text-[#C9A84C]" />Pending confirmation
            </h2>
            <p className="mt-1 text-xs text-[#5A5550]">Confirm valid orders before preparing them for shipment.</p>
          </div>
          <span className="admin-badge admin-badge-pending">{pendingOrders.length} pending</span>
        </div>
        <div className="admin-card overflow-hidden">
          {renderOrdersTable(pendingOrders, 'No orders are waiting for confirmation')}
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="order-history-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="order-history-heading" className="flex items-center gap-2 text-base font-semibold text-[#F2EDE4]">
              <Archive className="h-4 w-4 text-[#C9A84C]" />Order history
            </h2>
            <p className="mt-1 text-xs text-[#5A5550]">Confirmed, shipped, delivered, and cancelled orders.</p>
          </div>
          <span className="admin-badge admin-badge-confirmed">{historyOrders.length} in history</span>
        </div>
        <div className="admin-card overflow-hidden">
          {renderOrdersTable(historyOrders, 'Order history is empty')}
        </div>
      </section>

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-4 pt-4" aria-label="Orders pagination">
          <Link
            href={`/admin/orders?page=${Math.max(1, page - 1)}`}
            aria-disabled={page === 1}
            className={`px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-md border ${page === 1 ? 'border-[#1E1E1E] text-[#3A3A38] pointer-events-none' : 'border-[#C9A84C]/30 text-[#C9A84C] hover:bg-[#C9A84C]/10'}`}
          >
            Previous
          </Link>
          <span className="text-xs font-mono text-[#5A5550]">Page {page} of {totalPages}</span>
          <Link
            href={`/admin/orders?page=${Math.min(totalPages, page + 1)}`}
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
