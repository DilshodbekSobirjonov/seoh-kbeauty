'use client';

import { useTranslations, useLocale } from 'next-intl';
import { ShoppingCart, Menu, X, Globe, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useRouter, usePathname } from '@/i18n/routing';
import { useCart } from './CartContext';

export default function Header() {
  const t = useTranslations('Index');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { items } = useCart();
  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileMenuOpen(false); }, [pathname]);

  const selectLanguage = (lang: string) => {
    router.replace(pathname, { locale: lang });
    setLangDropdownOpen(false);
  };

  const navLinks = [
    { href: '/',                    label: t('home')      },
    { href: '/shop',                label: t('shopAll')   },
    { href: '/shop?category=skincare',  label: t('skincare')  },
    { href: '/shop?category=cosmetics', label: t('cosmetics') },
    { href: '/story',               label: t('ourStory')  },
  ];

  return (
    <>
      {/* ─────────── HEADER SHELL ─────────── */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#080808]/95 backdrop-blur-xl border-b border-[#1E1E1E] shadow-2xl'
            : 'bg-[#080808] border-b border-[rgba(201,168,76,0.15)]'
        }`}
      >
        {/* Announcement Banner */}
        <div className="bg-gradient-to-r from-[#C9A84C] via-[#E8C96A] to-[#C9A84C] text-[#080808] py-2 px-4 text-center overflow-hidden">
          <p className="text-[10px] sm:text-xs font-mono font-bold tracking-[0.18em] uppercase whitespace-nowrap animate-pulse-gold">
            {locale === 'ar'
              ? 'شحن مجاني في جميع أنحاء المغرب للطلبات فوق 500 درهم | الدفع عند الاستلام'
              : locale === 'en'
              ? 'Free Shipping across Morocco on orders over 500 DH · Cash on Delivery available'
              : 'Livraison Gratuite partout au Maroc dès 500 DH · Paiement à la Livraison (COD)'}
          </p>
        </div>

        {/* ── Main Nav Bar ── */}
        <div className="container-seoh">
          {/* MOBILE  — 3-column: [menu] [logo] [cart] */}
          <div className="flex md:hidden items-center justify-between" style={{ height: 60 }}>
            {/* Left: Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 -ml-1 rounded-lg text-[#9A9590] hover:text-[#E8C96A] hover:bg-[#161616] transition-all"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* Center: Logo */}
            <Link href="/" className="flex items-center gap-2.5 group absolute left-1/2 -translate-x-1/2">
              <div className="relative w-9 h-9 flex-shrink-0 bg-black rounded-full border border-[rgba(201,168,76,0.4)] flex items-center justify-center shadow-inner group-hover:border-[#E8C96A] transition-all">
                <svg viewBox="0 0 100 100" className="w-7 h-7 text-[#C9A84C] group-hover:text-[#E8C96A] transition-colors">
                  <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                  <path d="M 15 75 Q 50 65 85 75" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  <g transform="translate(10, 0)">
                    <path d="M 26 73 L 28 35 L 30 35 L 32 73 Z" fill="currentColor" opacity="0.8" />
                    <path d="M 27 35 L 26 28 L 32 28 L 31 35 Z" fill="currentColor" />
                    <ellipse cx="29" cy="28" rx="5" ry="2.5" fill="currentColor" />
                    <line x1="29" y1="25" x2="29" y2="10" stroke="currentColor" strokeWidth="1.2" />
                  </g>
                  <g transform="translate(48, 0)">
                    <rect x="15" y="32" width="12" height="42" fill="currentColor" opacity="0.9" />
                    <rect x="13" y="29" width="16" height="3" fill="currentColor" />
                    <rect x="17" y="19" width="8" height="10" fill="currentColor" />
                    <polygon points="17,19 21,11 25,19" fill="currentColor" />
                    <circle cx="21" cy="9" r="1.5" fill="currentColor" />
                  </g>
                </svg>
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#C9A84C] rounded-full flex items-center justify-center">
                  <Sparkles className="w-1.5 h-1.5 text-black" />
                </div>
              </div>
              <div className="flex flex-col select-none">
                <span className="font-serif text-sm font-bold tracking-widest text-[#C9A84C] group-hover:text-[#E8C96A] transition-colors leading-none">SEOH</span>
                <span className="text-[8px] font-mono tracking-[0.25em] text-[#5A5550] uppercase">K-Beauty</span>
              </div>
            </Link>

            {/* Right: Cart */}
            <Link
              href="/cart"
              className="relative p-2 rounded-lg bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)] hover:bg-[rgba(201,168,76,0.15)] hover:border-[rgba(201,168,76,0.4)] text-[#C9A84C] hover:text-[#E8C96A] transition-all"
              id="cart-trigger-btn"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#C9A84C] text-black font-mono font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center border border-[#080808]">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>

          {/* DESKTOP — full nav bar */}
          <div className="hidden md:flex items-center justify-between" style={{ height: 72 }}>
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
              <div className="relative w-11 h-11 bg-black rounded-full border border-[rgba(201,168,76,0.4)] flex items-center justify-center shadow-inner group-hover:border-[#E8C96A] transition-all">
                <svg viewBox="0 0 100 100" className="w-9 h-9 text-[#C9A84C] group-hover:text-[#E8C96A] transition-colors">
                  <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="0.75" />
                  <path d="M 15 75 Q 50 65 85 75" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  <g transform="translate(10, 0)">
                    <path d="M 26 73 L 28 35 L 30 35 L 32 73 Z" fill="currentColor" opacity="0.8" />
                    <path d="M 27 35 L 26 28 L 32 28 L 31 35 Z" fill="currentColor" />
                    <ellipse cx="29" cy="28" rx="5" ry="2.5" fill="currentColor" />
                    <ellipse cx="29" cy="26" rx="3.5" ry="1.5" fill="currentColor" />
                    <line x1="29" y1="25" x2="29" y2="10" stroke="currentColor" strokeWidth="1.2" />
                  </g>
                  <g transform="translate(48, 0)">
                    <rect x="15" y="32" width="12" height="42" fill="currentColor" opacity="0.9" />
                    <rect x="13" y="29" width="16" height="3" fill="currentColor" />
                    <rect x="17" y="19" width="8" height="10" fill="currentColor" />
                    <polygon points="17,19 21,11 25,19" fill="currentColor" />
                    <circle cx="21" cy="9" r="1.5" fill="currentColor" />
                    <circle cx="21" cy="6" r="1" fill="currentColor" />
                  </g>
                  <g transform="translate(73, 52)">
                    <path d="M 5 22 Q 8 10 9 0" fill="none" stroke="currentColor" strokeWidth="1" />
                    <path d="M 9 0 Q 3 -5 -3 -3" fill="none" stroke="currentColor" strokeWidth="0.75" />
                    <path d="M 9 0 Q 15 -4 18 0" fill="none" stroke="currentColor" strokeWidth="0.75" />
                  </g>
                  <path d="M 16 48 Q 24 45 28 40" fill="none" stroke="currentColor" strokeWidth="0.8" />
                  <circle cx="28" cy="40" r="1.8" fill="#ffb7c5" stroke="currentColor" strokeWidth="0.4" />
                  <circle cx="23" cy="45" r="1.2" fill="#ffb7c5" stroke="currentColor" strokeWidth="0.4" />
                </svg>
                <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-[#C9A84C] rounded-full flex items-center justify-center">
                  <Sparkles className="w-2 h-2 text-black animate-pulse" />
                </div>
              </div>
              <div className="flex flex-col select-none">
                <span className="font-serif text-lg font-bold tracking-widest text-[#C9A84C] group-hover:text-[#E8C96A] transition-colors leading-none">SEOH</span>
                <span className="text-[9px] font-mono tracking-[0.25em] text-[#5A5550] uppercase">K-Beauty</span>
              </div>
            </Link>

            {/* Nav Links */}
            <nav className="flex items-center gap-1">
              {navLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616] transition-all tracking-wide"
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* Right: Lang + Admin + Cart */}
            <div className="flex items-center gap-3">
              {/* Language */}
              <div className="relative">
                <button
                  onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                  className="flex items-center gap-1.5 text-[#9A9590] hover:text-[#E8C96A] border border-[#1E1E1E] hover:border-[rgba(201,168,76,0.3)] rounded-full px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all"
                >
                  <Globe className="h-3.5 w-3.5 text-[#C9A84C]" />
                  <span>{locale}</span>
                </button>
                {langDropdownOpen && (
                  <div className="animate-slide-down absolute right-0 mt-2 w-40 rounded-xl shadow-2xl glass-dark ring-1 ring-black/20 z-50 overflow-hidden">
                    {[
                      { code: 'fr', label: 'Français', flag: '🇲🇦' },
                      { code: 'en', label: 'English',  flag: '🇬🇧' },
                      { code: 'ar', label: 'العربية',  flag: '🇲🇦' },
                    ].map(({ code, label, flag }) => (
                      <button
                        key={code}
                        onClick={() => selectLanguage(code)}
                        className={`w-full text-left px-4 py-2.5 text-xs flex justify-between items-center transition-all hover:bg-[#161616] ${
                          locale === code ? 'text-[#E8C96A] font-bold' : 'text-[#9A9590]'
                        }`}
                      >
                        <span className="font-mono">{label}</span>
                        <span>{flag}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Admin */}
              <Link
                href="/admin"
                className="text-[#5A5550] hover:text-[#E8C96A] text-xs font-mono uppercase tracking-wider transition-colors px-2 py-1.5"
                title="Admin"
              >
                Admin
              </Link>

              {/* Cart */}
              <Link
                href="/cart"
                className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(201,168,76,0.10)] border border-[rgba(201,168,76,0.25)] hover:bg-[rgba(201,168,76,0.18)] hover:border-[rgba(201,168,76,0.5)] text-[#C9A84C] hover:text-[#E8C96A] transition-all cursor-pointer shadow-sm"
                id="cart-trigger-btn"
              >
                <ShoppingCart className="h-4.5 w-4.5" />
                <span className="text-xs font-mono font-bold">
                  {totalItems > 0 ? `${totalItems}` : '0'}
                </span>
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#C9A84C] text-black font-mono font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-[#080808]">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ─────────── MOBILE DRAWER OVERLAY ─────────── */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

          {/* Drawer panel — slides in from left */}
          <div
            className="animate-slide-in-right absolute right-0 top-0 h-full w-[82vw] max-w-xs glass-dark flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#1E1E1E]">
              <div>
                <span className="font-serif text-base font-bold text-[#C9A84C] tracking-widest">SEOH</span>
                <p className="text-[9px] font-mono text-[#5A5550] tracking-widest uppercase">K-Beauty</p>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-[#5A5550] hover:text-[#F2EDE4] hover:bg-[#161616] transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Nav Links */}
            <nav className="flex-1 p-5 space-y-1">
              {navLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-4 py-3.5 rounded-xl text-sm font-medium text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#161616] transition-all tracking-wide border border-transparent hover:border-[#1E1E1E]"
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* Bottom: Language + Divider */}
            <div className="p-5 border-t border-[#1E1E1E] space-y-3">
              <p className="section-label mb-2">Langue</p>
              <div className="flex gap-2">
                {[
                  { code: 'fr', flag: '🇲🇦', label: 'FR' },
                  { code: 'en', flag: '🇬🇧', label: 'EN' },
                  { code: 'ar', flag: '🇲🇦', label: 'AR' },
                ].map(({ code, flag, label }) => (
                  <button
                    key={code}
                    onClick={() => { selectLanguage(code); setMobileMenuOpen(false); }}
                    className={`flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl border text-xs font-mono font-bold transition-all ${
                      locale === code
                        ? 'border-[rgba(201,168,76,0.5)] bg-[rgba(201,168,76,0.10)] text-[#E8C96A]'
                        : 'border-[#1E1E1E] text-[#5A5550] hover:border-[#2a2a2a] hover:text-[#9A9590]'
                    }`}
                  >
                    <span className="text-base">{flag}</span>
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
