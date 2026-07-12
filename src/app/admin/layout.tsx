import '../globals.css';
import { cookies } from 'next/headers';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const session = cookieStore.get('seoh_admin_session');

  // If there's no session, we don't show the sidebar (e.g. for login page)
  if (!session) {
    return (
      <html lang="en">
        <body className="bg-background text-foreground antialiased min-h-screen">
          {children}
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body className="bg-[#050505] text-white antialiased min-h-screen flex selection:bg-[#cca43b]/30">
        {/* Admin Sidebar */}
        <aside className="w-64 bg-neutral-950 text-white flex flex-col border-r border-neutral-900">
          <div className="p-6 border-b border-neutral-900 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-100 font-bold text-xs font-sans">
              S
            </div>
            <h1 className="text-sm font-semibold tracking-wider text-zinc-100 uppercase font-sans">SEOH Admin</h1>
          </div>
          <nav className="flex-1 p-4 space-y-1">
            <a href="/admin" className="block px-4 py-3 rounded-lg hover:bg-neutral-900 transition-colors uppercase tracking-widest text-[10px] font-mono text-neutral-400 hover:text-white">Dashboard</a>
            <a href="/admin/products" className="block px-4 py-3 rounded-lg hover:bg-neutral-900 transition-colors uppercase tracking-widest text-[10px] font-mono text-neutral-400 hover:text-white">Products</a>
            <a href="/admin/categories" className="block px-4 py-3 rounded-lg hover:bg-neutral-900 transition-colors uppercase tracking-widest text-[10px] font-mono text-neutral-400 hover:text-white">Categories</a>
            <a href="/admin/orders" className="block px-4 py-3 rounded-lg hover:bg-neutral-900 transition-colors uppercase tracking-widest text-[10px] font-mono text-neutral-400 hover:text-white">Orders</a>
            <a href="/admin/testimonials" className="block px-4 py-3 rounded-lg hover:bg-neutral-900 transition-colors uppercase tracking-widest text-[10px] font-mono text-neutral-400 hover:text-white">Testimonials</a>
            <a href="/admin/videos" className="block px-4 py-3 rounded-lg hover:bg-neutral-900 transition-colors uppercase tracking-widest text-[10px] font-mono text-neutral-400 hover:text-white">Videos</a>
          </nav>
          <div className="p-4 border-t border-neutral-900">
            <form action="/api/admin/logout" method="POST">
              <button type="submit" className="w-full text-left px-4 py-3 rounded-lg text-[#cca43b] hover:bg-neutral-900 transition-colors uppercase tracking-widest text-[10px] font-mono font-bold">
                Logout
              </button>
            </form>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 bg-[#050505] p-10 overflow-y-auto">
          {children}
        </main>
      </body>
    </html>
  );
}
