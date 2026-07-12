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
      <body className="bg-background text-foreground antialiased min-h-screen flex">
        {/* Admin Sidebar */}
        <aside className="w-64 bg-brand-black text-cream flex flex-col">
          <div className="p-6 border-b border-cream/10">
            <h1 className="text-xl font-serif text-gold uppercase tracking-widest">SEOH Admin</h1>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            <a href="/admin" className="block px-4 py-2 hover:bg-cream/10 transition-colors uppercase tracking-widest text-sm">Dashboard</a>
            <a href="/admin/products" className="block px-4 py-2 hover:bg-cream/10 transition-colors uppercase tracking-widest text-sm">Products</a>
            <a href="/admin/categories" className="block px-4 py-2 hover:bg-cream/10 transition-colors uppercase tracking-widest text-sm">Categories</a>
            <a href="/admin/orders" className="block px-4 py-2 hover:bg-cream/10 transition-colors uppercase tracking-widest text-sm">Orders</a>
            <a href="/admin/testimonials" className="block px-4 py-2 hover:bg-cream/10 transition-colors uppercase tracking-widest text-sm">Testimonials</a>
            <a href="/admin/videos" className="block px-4 py-2 hover:bg-cream/10 transition-colors uppercase tracking-widest text-sm">Videos</a>
          </nav>
          <div className="p-4 border-t border-cream/10">
            <form action="/api/admin/logout" method="POST">
              <button type="submit" className="w-full text-left px-4 py-2 text-gold hover:bg-cream/10 transition-colors uppercase tracking-widest text-sm">
                Logout
              </button>
            </form>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 bg-[#F9F6F0] p-10 overflow-y-auto">
          {children}
        </main>
      </body>
    </html>
  );
}
