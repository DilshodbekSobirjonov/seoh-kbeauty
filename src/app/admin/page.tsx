import { prisma } from '@/lib/prisma';

export default async function AdminDashboard() {
  const productsCount = await prisma.product.count();
  const ordersCount = await prisma.order.count();
  const recentOrders = await prisma.order.findMany({ take: 5, orderBy: { createdAt: 'desc' } });

  return (
    <div>
      <h1 className="text-3xl font-serif text-brand-black mb-8 border-b border-brand-black/10 pb-4">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 shadow-sm border border-brand-black/5">
          <h2 className="text-xs uppercase tracking-widest text-brand-black/50 mb-2">Total Products</h2>
          <p className="text-3xl font-serif text-gold">{productsCount}</p>
        </div>
        <div className="bg-white p-6 shadow-sm border border-brand-black/5">
          <h2 className="text-xs uppercase tracking-widest text-brand-black/50 mb-2">Total Orders</h2>
          <p className="text-3xl font-serif text-gold">{ordersCount}</p>
        </div>
      </div>

      <h2 className="text-xl font-serif text-brand-black mb-6">Recent Orders</h2>
      <div className="bg-white border border-brand-black/5 shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-brand-black/10 bg-brand-black/5 text-xs uppercase tracking-widest text-brand-black/70">
              <th className="p-4">Order ID</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Date</th>
              <th className="p-4">Total</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map(order => (
              <tr key={order.id} className="border-b border-brand-black/5 hover:bg-cream/30 transition-colors text-sm">
                <td className="p-4 font-mono text-xs">{order.id.slice(-8)}</td>
                <td className="p-4 font-medium text-brand-black">{order.customerName}</td>
                <td className="p-4 text-brand-black/70">{order.createdAt.toLocaleDateString()}</td>
                <td className="p-4 text-gold font-serif font-medium">{order.totalAmount} MAD</td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs uppercase tracking-wider font-semibold rounded-full ${order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {recentOrders.length === 0 && (
          <p className="p-8 text-center text-brand-black/50 italic">No recent orders found.</p>
        )}
      </div>
    </div>
  );
}
