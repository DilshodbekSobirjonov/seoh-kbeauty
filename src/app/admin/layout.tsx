import '../globals.css';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LayoutDashboard, Package, Tag, ShoppingBag, MessageSquare, Video, HelpCircle, LogOut, Sparkles, Mail, Settings } from 'lucide-react';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { clearAdminSession } from '@/lib/session';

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

async function handleLogout() {
  'use server';
  await clearAdminSession();
  redirect('/admin/login');
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const session = cookieStore.get('seoh_admin_session');
  const admin = session ? await getAuthenticatedAdmin() : null;

  if (!admin) {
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
          className="hidden md:flex w-[220px] lg:w-[248px] flex-shrink-0 flex-col"
          style={{ background: 'var(--black-surface)', borderRight: '1px solid var(--black-border)', minHeight: '100vh', position: 'sticky', top: 0 }}
        >
          {/* Logo */}
          <div className="px-5 py-6 lg:px-6 lg:py-7" style={{ borderBottom: '1px solid var(--black-border)' }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[rgba(201,168,76,0.12)] border border-[rgba(201,168,76,0.25)] flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-[#C9A84C]" />
              </div>
              <div>
                <p className="text-sm font-bold tracking-wide text-[#F2EDE4]">SEOH</p>
                <p className="text-[9px] font-mono text-[#5A5550] tracking-wider uppercase">Admin Panel</p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
            {navItems.map(({ href, icon: Icon, label }) => (
              <Link key={href} href={href} className="admin-nav-item">
                <Icon className="h-4 w-4 flex-shrink-0 opacity-70" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="px-3 py-4" style={{ borderTop: '1px solid var(--black-border)' }}>
            <div className="mb-3 px-3">
              <p className="text-[10px] font-mono text-[#5A5550] uppercase tracking-wider">Signed in as</p>
              <p className="text-xs text-[#9A9590] font-medium mt-1 truncate" title={admin.email}>{admin.email}</p>
            </div>
            <form action={handleLogout}>
              <button
                type="submit"
                className="admin-nav-item w-full text-red-400/80 hover:text-red-300 hover:bg-red-950/20"
                style={{ borderLeftColor: 'transparent' }}
              >
                <LogOut className="h-4 w-4 flex-shrink-0 opacity-70" />
                <span>Logout</span>
              </button>
            </form>
          </div>
        </aside>

        {/* ── Main Content Area ── */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top bar (mobile + breadcrumb) */}
          <header
            className="flex items-center justify-between px-5 lg:px-8 h-14 lg:h-[60px]"
            style={{ background: 'var(--black-surface)', borderBottom: '1px solid var(--black-border)', position: 'sticky', top: 0, zIndex: 40 }}
          >
            {/* Mobile: logo */}
            <div className="flex items-center gap-2.5 md:hidden">
              <div className="w-7 h-7 rounded-lg bg-[rgba(201,168,76,0.12)] border border-[rgba(201,168,76,0.25)] flex items-center justify-center">
                <Sparkles className="h-3.5 w-3.5 text-[#C9A84C]" />
              </div>
              <span className="text-xs font-semibold tracking-wide text-[#F2EDE4]">SEOH Admin</span>
            </div>
            {/* Desktop: breadcrumb placeholder */}
            <div className="hidden md:flex items-center gap-2 text-xs text-[#5A5550]">
              <span className="font-medium text-[#9A9590]">Admin</span>
              <span className="text-[#3A3A38]">/</span>
              <span className="text-[#5A5550]">Dashboard</span>
            </div>
            <Link
              href="/"
              className="text-[11px] font-medium text-[#5A5550] hover:text-[#C9A84C] transition-colors duration-200 flex items-center gap-1.5"
            >
              View Store <span className="text-xs">&rarr;</span>
            </Link>
          </header>

          <nav className="md:hidden flex gap-2 overflow-x-auto px-4 py-3 border-b border-[#1E1E1E] bg-[#0A0A0A] scrollbar-thin">
            {navItems.map(({ href, icon: Icon, label }) => (
              <Link key={href} href={href} className="flex shrink-0 items-center gap-2 rounded-xl border border-[#1E1E1E] bg-[#0E0E0E] px-3.5 py-2.5 text-[11px] font-medium text-[#9A9590] hover:border-[rgba(201,168,76,0.35)] hover:text-[#C9A84C] transition-all duration-200">
                <Icon className="h-3.5 w-3.5 opacity-70" />{label}
              </Link>
            ))}
            <form action={handleLogout} className="shrink-0">
              <button type="submit" className="flex h-full items-center gap-2 rounded-xl border border-red-950/50 bg-[#0E0E0E] px-3.5 py-2.5 text-[11px] font-medium text-red-400/80 hover:bg-red-950/20 hover:text-red-300 transition-all duration-200">
                <LogOut className="h-3.5 w-3.5 opacity-70" />Logout
              </button>
            </form>
          </nav>

          {/* Page Content */}
          <main className="flex-1 p-5 lg:p-8 xl:p-10 overflow-y-auto" style={{ background: 'var(--black-deep)' }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
