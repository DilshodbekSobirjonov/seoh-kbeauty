import '../globals.css';
import { cookies, headers } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LayoutDashboard, Package, Tag, ShoppingBag, MessageSquare, Video, HelpCircle, LogOut, Sparkles, Mail, Settings } from 'lucide-react';
import { getAuthenticatedAdmin } from '@/lib/auth';

const navItems = [
  { href: '/admin',               icon: LayoutDashboard, label: 'Dashboard'    },
  { href: '/admin/products',      icon: Package,         label: 'Products'     },
  { href: '/admin/categories',    icon: Tag,             label: 'Categories'   },
  { href: '/admin/brands',        icon: Sparkles,        label: 'Brands'       },
  { href: '/admin/orders',        icon: ShoppingBag,     label: 'Orders'       },
  { href: '/admin/testimonials',  icon: MessageSquare,   label: 'Reviews'      },
  { href: '/admin/videos',        icon: Video,           label: 'Videos'       },
  { href: '/admin/faqs',          icon: HelpCircle,      label: 'Related'      },
  { href: '/admin/contacts',      icon: Mail,            label: 'Messages'     },
  { href: '/admin/settings',      icon: Settings,        label: 'Settings'     },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const requestHeaders = await headers();
  const isPublicAdminRoute = requestHeaders.get('x-seoh-admin-public') === '1';
  const session = cookieStore.get('seoh_admin_session');
  const admin = session ? await getAuthenticatedAdmin() : null;

  if (!admin) {
    if (!isPublicAdminRoute) redirect('/admin/login');
    return (
      <html lang="en">
        <body style={{ background: 'var(--black-deep)', color: 'var(--text-primary)' }} className="antialiased min-h-screen">
          {children}
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex" style={{ background: 'var(--black-deep)', color: 'var(--text-primary)' }}>

        {/* ── Sidebar ── */}
        <aside
          className="hidden md:flex w-56 lg:w-60 flex-shrink-0 flex-col glass-panel"
          style={{ borderRight: '1px solid rgba(255,255,255,0.05)', minHeight: '100vh', position: 'sticky', top: 0 }}
        >
          {/* Logo */}
          <div className="p-5 lg:p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[rgba(201,168,76,0.15)] border border-[rgba(201,168,76,0.3)] flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-[#C9A84C]" />
              </div>
              <div>
                <p className="text-xs font-bold font-mono tracking-[0.15em] text-[#C9A84C] uppercase">SEOH</p>
                <p className="text-[9px] font-mono text-[#5A5550] tracking-wider uppercase">Admin Panel</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
            <p className="px-3 pt-3 pb-2 text-[9px] font-mono text-[#3A3A38] uppercase tracking-[0.18em] font-bold">Navigation</p>
            {navItems.map(({ href, icon: Icon, label }) => (
              <Link key={href} href={href} className="admin-nav-item">
                <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="mb-3 px-3">
              <p className="text-[10px] font-mono text-[#5A5550] uppercase tracking-wider">Signed in as</p>
              <p className="text-xs text-[#9A9590] font-medium mt-0.5 truncate" title={admin.email}>{admin.email}</p>
            </div>
            <form action="/api/admin/logout" method="POST">
              <button
                type="submit"
                className="admin-nav-item w-full text-red-400 hover:text-red-300 hover:bg-red-950/20"
                style={{ borderLeftColor: 'transparent' }}
              >
                <LogOut className="h-3.5 w-3.5 flex-shrink-0" />
                <span>Logout</span>
              </button>
            </form>
          </div>
        </aside>

        {/* ── Main Content Area ── */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top bar (mobile + breadcrumb) */}
          <header
            className="flex items-center justify-between px-5 lg:px-8 py-4 glass-dark"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', position: 'sticky', top: 0, zIndex: 40 }}
          >
            {/* Mobile: logo */}
            <div className="flex items-center gap-3 md:hidden">
              <div className="w-7 h-7 rounded-lg bg-[rgba(201,168,76,0.15)] border border-[rgba(201,168,76,0.3)] flex items-center justify-center">
                <Sparkles className="h-3.5 w-3.5 text-[#C9A84C]" />
              </div>
              <span className="text-xs font-bold font-mono tracking-wider text-[#C9A84C] uppercase">SEOH Admin</span>
            </div>
            {/* Desktop: breadcrumb placeholder */}
            <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-[#5A5550] uppercase tracking-wider">
              <span>SEOH</span>
              <span>/</span>
              <span className="text-[#9A9590]">Admin</span>
            </div>
            <Link
              href="/"
              className="text-[9px] font-mono text-[#5A5550] hover:text-[#C9A84C] uppercase tracking-wider transition-colors flex items-center gap-1"
            >
              View Store &rarr;
            </Link>
          </header>

          <nav className="md:hidden flex gap-2 overflow-x-auto px-4 py-3 border-b border-[#1E1E1E] bg-[#0E0E0E] scrollbar-thin">
            {navItems.map(({ href, icon: Icon, label }) => (
              <Link key={href} href={href} className="flex shrink-0 items-center gap-2 rounded-lg border border-[#1E1E1E] px-3 py-2 text-[10px] font-mono text-[#9A9590] hover:border-[rgba(201,168,76,0.35)] hover:text-[#C9A84C]">
                <Icon className="h-3.5 w-3.5" />{label}
              </Link>
            ))}
            <form action="/api/admin/logout" method="POST" className="shrink-0">
              <button type="submit" className="flex h-full items-center gap-2 rounded-lg border border-red-950/70 px-3 py-2 text-[10px] font-mono text-red-400 hover:bg-red-950/20 hover:text-red-300">
                <LogOut className="h-3.5 w-3.5" />Logout
              </button>
            </form>
          </nav>

          {/* Page Content */}
          <main className="flex-1 p-5 lg:p-8 overflow-y-auto" style={{ background: 'var(--black-deep)' }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
