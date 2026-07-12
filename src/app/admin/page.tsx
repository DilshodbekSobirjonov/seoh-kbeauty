import { prisma } from '@/lib/prisma';

export default async function AdminDashboard() {
  const productsCount = await prisma.product.count();
  const ordersCount = await prisma.order.count();
  const recentOrders = await prisma.order.findMany({ take: 5, orderBy: { createdAt: 'desc' } });

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col gap-2 border-b border-neutral-900 pb-6">
        <h1 className="text-3xl font-serif text-white tracking-widest">Overview</h1>
        <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest">Store Performance Metrics</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0a0a0a] p-6 border border-neutral-800 rounded-2xl shadow-xl flex flex-col gap-4">
          <h2 className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-semibold">Total Products</h2>
          <p className="text-4xl font-serif text-white">{productsCount}</p>
        </div>
        <div className="bg-[#0a0a0a] p-6 border border-neutral-800 rounded-2xl shadow-xl flex flex-col gap-4">
          <h2 className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-semibold">Total Orders</h2>
          <p className="text-4xl font-serif text-[#cca43b]">{ordersCount}</p>
        </div>
      </div>

      <div className="pt-6">
        <h2 className="text-xs font-mono uppercase tracking-widest text-neutral-400 mb-6">Recent Orders</h2>
        <div className="bg-[#0a0a0a] border border-neutral-800 rounded-2xl shadow-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-900 bg-neutral-950 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                <th className="p-5 font-semibold">Order ID</th>
                <th className="p-5 font-semibold">Customer</th>
                <th className="p-5 font-semibold">Date</th>
                <th className="p-5 font-semibold">Total</th>
                <th className="p-5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900">
              {recentOrders.map(order => (
                <tr key={order.id} className="hover:bg-neutral-900/50 transition-colors text-sm group">
                  <td className="p-5 font-mono text-xs text-neutral-400 group-hover:text-[#cca43b] transition-colors">{order.id.slice(-8)}</td>
                  <td className="p-5 font-medium text-neutral-200">{order.customerName}</td>
                  <td className="p-5 text-neutral-500 text-xs">{order.createdAt.toLocaleDateString()}</td>
                  <td className="p-5 text-[#cca43b] font-mono text-xs">{order.totalAmount.toFixed(2)} MAD</td>
                  <td className="p-5">
                    <span className={`px-3 py-1.5 text-[9px] uppercase tracking-widest font-mono font-bold rounded-md ${
                      order.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                      order.status === 'CANCELLED' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {recentOrders.length === 0 && (
            <p className="p-10 text-center text-neutral-600 font-mono text-xs uppercase tracking-widest">No recent orders found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
