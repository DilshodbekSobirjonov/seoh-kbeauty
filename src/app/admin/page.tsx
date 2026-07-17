import { prisma } from '@/lib/prisma';
import { ShoppingBag, Package, TrendingUp, Clock, ArrowUpRight, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

function getBadgeClass(status: string) {
  const map: Record<string, string> = {
    PENDING: 'admin-badge-pending', CONFIRMED: 'admin-badge-confirmed',
    SHIPPED: 'admin-badge-shipped', DELIVERED: 'admin-badge-delivered',
    CANCELLED: 'admin-badge-cancelled',
  };
  return 'admin-badge ' + (map[status] ?? 'admin-badge-pending');
}

export default async function AdminDashboard() {
  const productsCount = await prisma.product.count();
  const ordersCount = await prisma.order.count();
  const recentOrders = await prisma.order.findMany({ take: 6, orderBy: { createdAt: 'desc' } });

  const pendingCount = recentOrders.filter(o => o.status === 'PENDING').length;
  const revenue = recentOrders.reduce((acc, o) => acc + Number(o.totalAmount), 0);

  const stats = [
    {
      label: 'Total Products',
      value: productsCount,
      icon: Package,
      iconBg: 'rgba(201,168,76,0.12)',
      iconColor: '#C9A84C',
      trend: '+2 this week',
      trendUp: true,
    },
    {
      label: 'Total Orders',
      value: ordersCount,
      icon: ShoppingBag,
      iconBg: 'rgba(99,102,241,0.12)',
      iconColor: '#818CF8',
      trend: 'All time',
      trendUp: true,
    },
    {
      label: 'Recent Revenue',
      value: revenue.toFixed(0) + ' MAD',
      icon: TrendingUp,
      iconBg: 'rgba(16,185,129,0.12)',
      iconColor: '#34D399',
      trend: 'Last 6 orders',
      trendUp: true,
    },
    {
      label: 'Pending Orders',
      value: pendingCount,
      icon: Clock,
      iconBg: 'rgba(245,158,11,0.12)',
      iconColor: '#F59E0B',
      trend: 'Needs action',
      trendUp: false,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 lg:space-y-8">

      {/* Page Header */}
      <div style={{ borderBottom: '1px solid var(--black-border)' }} className="pb-5">
        <h1 className="text-xl lg:text-2xl font-semibold text-[#F2EDE4] tracking-tight">Overview</h1>
        <p className="text-xs text-[#5A5550] mt-1 font-mono">Store performance dashboard</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {stats.map(({ label, value, icon: Icon, iconBg, iconColor, trend, trendUp }) => (
          <div key={label} className="admin-card p-4 lg:p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <div className="admin-stat-icon" style={{ background: iconBg }}>
                <Icon className="h-5 w-5" style={{ color: iconColor }} />
              </div>
              <div className={"flex items-center gap-1 text-[9px] font-mono px-2 py-1 rounded-full " + (trendUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400')}>
                <ArrowUpRight className="h-2.5 w-2.5" />
                <span>{trendUp ? '+' : ''}</span>
              </div>
            </div>
            <div>
              <p className="text-2xl lg:text-3xl font-bold text-[#F2EDE4] tracking-tight leading-none">{value}</p>
              <p className="text-[10px] text-[#5A5550] font-medium mt-1.5">{label}</p>
              <p className="text-[9px] text-[#3A3A38] font-mono mt-0.5">{trend}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#5A5550] font-bold">Recent Orders</h2>
          <a href="/admin/orders" className="admin-btn-ghost text-[9px]">View All <ArrowUpRight className="h-3 w-3" /></a>
        </div>

        <div className="admin-card overflow-hidden overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--black-border)', background: 'var(--black-surface)' }}>
                {['Order ID', 'Customer', 'Date', 'Total', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-[9px] font-mono uppercase tracking-[0.15em] text-[#3A3A38] font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody style={{ borderTop: 'none' }}>
              {recentOrders.map(order => (
                <tr key={order.id} className="admin-table-row" style={{ borderTop: '1px solid var(--black-border)' }}>
                  <td className="px-4 py-3.5 font-mono text-[10px] text-[#5A5550] hover:text-[#C9A84C] transition-colors">
                    #{order.id.slice(-8).toUpperCase()}
                  </td>
                  <td className="px-4 py-3.5 text-sm font-medium text-[#F2EDE4]">{order.customerName}</td>
                  <td className="px-4 py-3.5 text-xs text-[#5A5550] font-mono">
                    {order.createdAt.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-bold" style={{ color: '#C9A84C' }}>
                    {Number(order.totalAmount).toFixed(2)} MAD
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={getBadgeClass(order.status)}>{order.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {recentOrders.length === 0 && (
            <p className="p-10 text-center text-[#3A3A38] font-mono text-[10px] uppercase tracking-widest">No orders yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}