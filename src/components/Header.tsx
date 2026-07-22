'use client';

import { useTranslations, useLocale } from 'next-intl';
import { ShoppingCart, Menu, X, Globe } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useRouter, usePathname } from '@/i18n/routing';
import { useCart } from './CartContext';

export default function Header({ announcement }: { announcement?: string | null }) {
  const t = useTranslations('Index');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { items } = useCart();
  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);

  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDialogElement>(null);
  const mobileMenuScrollRef = useRef(0);
  const mobileMenuRestoreScrollRef = useRef(true);
  const mobileMenuBodyStylesRef = useRef<{ position: string; top: string; left: string; right: string; width: string } | null>(null);

  const unlockMobileScroll = () => {
    const styles = mobileMenuBodyStylesRef.current;
    if (!styles) return;

    const body = document.body;
    body.style.position = styles.position;
    body.style.top = styles.top;
    body.style.left = styles.left;
    body.style.right = styles.right;
    body.style.width = styles.width;
    mobileMenuBodyStylesRef.current = null;

    if (mobileMenuRestoreScrollRef.current) {
      window.scrollTo({ top: mobileMenuScrollRef.current, left: 0, behavior: 'auto' });
    }
    mobileMenuRestoreScrollRef.current = true;
  };

  const openMobileMenu = () => {
    const dialog = mobileMenuRef.current;
    if (!dialog || dialog.open) return;

    mobileMenuScrollRef.current = window.scrollY;
    const body = document.body;
    mobileMenuBodyStylesRef.current = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
    };
    body.style.position = 'fixed';
    body.style.top = `-${mobileMenuScrollRef.current}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    dialog.showModal();
  };
  const closeMobileMenu = () => mobileMenuRef.current?.close();
  const navigateFromMobileMenu = () => {
    mobileMenuRestoreScrollRef.current = false;
    closeMobileMenu();
  };

  const selectLanguage = (lang: string) => {
    router.replace(pathname, { locale: lang });
    setLangDropdownOpen(false);
  };

  const navLinks = [
    { href: '/',                    label: t('home')      },
    { href: '/shop',                label: t('shopAll')   },
    { href: '/shop?category=skincare',  label: t('skincare')  },
    { href: '/shop?category=cosmetics', label: t('cosmetics') },
    { href: '/marques',             label: t('brandsNav')  },
    { href: '/contact',             label: t('contact')    },
  ];

  return (
    <>
      {/* ─────────── HEADER SHELL ─────────── */}
      <header className="storefront-glass-nav sticky top-0 z-50 border-b border-[rgba(201,168,76,0.15)] shadow-[0_8px_28px_rgba(0,0,0,0.28)]">
        {/* Announcement Banner */}
        <div className="flex min-h-8 items-center justify-center overflow-hidden bg-gradient-to-r from-[#C9A84C] via-[#E8C96A] to-[#C9A84C] px-4 py-1.5 text-center text-[#080808]">
          <p className="text-[10px] sm:text-xs font-mono font-bold tracking-[0.18em] uppercase leading-relaxed">
            {announcement || t('announcement')}
          </p>
        </div>

        {/* ── Main Nav Bar ── */}
        <div className="container-seoh">
          {/* MOBILE  — 3-column: [menu] [logo] [cart] */}
          <div className="flex h-[60px] items-center justify-between md:hidden">
            {/* Left: Hamburger */}
            <button
              type="button"
              onClick={openMobileMenu}
              className="-ml-1 rounded-lg p-2 text-[#9A9590] transition-colors duration-150 hover:bg-[#161616] hover:text-[#E8C96A]"
              aria-label={t('toggleMenu')}
              aria-haspopup="dialog"
              aria-controls="mobile-navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Center: Logo */}
            <Link href="/" scroll={false} className="group absolute left-1/2 flex -translate-x-1/2 items-center gap-2.5">
              <div className="relative w-9 h-9 flex-shrink-0 bg-black rounded-full border border-[rgba(201,168,76,0.4)] flex items-center justify-center shadow-inner group-hover:border-[#E8C96A] transition-all overflow-hidden">
                <img src="/images/logo-icon.png" alt="SEOH Logo" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col select-none">
                <span className="font-serif text-sm font-bold tracking-widest text-[#C9A84C] group-hover:text-[#E8C96A] transition-colors leading-none">SEOH</span>
                <span className="text-[8px] font-mono tracking-[0.25em] text-[#5A5550] uppercase">K-Beauty</span>
              </div>
            </Link>

            {/* Right: Cart */}
            <Link
              href="/cart"
              scroll={false}
              aria-label={t('cartItems', { count: totalItems })}
              className="relative p-2 rounded-lg bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)] hover:bg-[rgba(201,168,76,0.15)] hover:border-[rgba(201,168,76,0.4)] text-[#C9A84C] hover:text-[#E8C96A] transition-all"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 bg-red-600 text-white font-mono font-bold text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center border border-red-900 shadow-md shadow-red-600/50">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>

          {/* DESKTOP — full nav bar */}
          <div className="hidden md:flex items-center justify-between" style={{ height: 72 }}>
            {/* Logo */}
            <Link href="/" scroll={false} className="group flex flex-shrink-0 items-center gap-3">
              <div className="relative w-11 h-11 bg-black rounded-full border border-[rgba(201,168,76,0.4)] flex items-center justify-center shadow-inner group-hover:border-[#E8C96A] transition-all overflow-hidden">
                <img src="/images/logo-icon.png" alt="SEOH Logo" className="w-full h-full object-cover" />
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
                  scroll={false}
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
                  <div className="storefront-glass-nav animate-slide-down absolute right-0 z-50 mt-2 w-40 overflow-hidden rounded-xl shadow-2xl ring-1 ring-black/20">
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

              {/* Cart */}
              <Link
                href="/cart"
                scroll={false}
                aria-label={t('cartItems', { count: totalItems })}
                className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(201,168,76,0.10)] border border-[rgba(201,168,76,0.25)] hover:bg-[rgba(201,168,76,0.18)] hover:border-[rgba(201,168,76,0.5)] text-[#C9A84C] hover:text-[#E8C96A] transition-all cursor-pointer shadow-sm"
              >
                <ShoppingCart className="h-4.5 w-4.5" />
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full transition-all ${
                  totalItems > 0
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/40'
                    : 'bg-zinc-800 text-[#9A9590]'
                }`}>
                  {totalItems}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ─────────── MOBILE DRAWER OVERLAY ─────────── */}
      <dialog
        ref={mobileMenuRef}
        id="mobile-navigation"
        aria-labelledby="mobile-navigation-title"
        onClick={(event) => { if (event.target === event.currentTarget) closeMobileMenu(); }}
        onClose={unlockMobileScroll}
        className="fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-black/70 md:hidden"
      >

          {/* Drawer panel — slides in from left */}
          <div className="storefront-glass-drawer animate-mobile-drawer absolute right-0 top-0 flex h-[100dvh] w-[84vw] max-w-xs flex-col border-l border-[#242424] shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#1E1E1E]">
              <div>
                <span id="mobile-navigation-title" className="font-serif text-base font-bold text-[#C9A84C] tracking-widest">SEOH</span>
                <p className="text-[9px] font-mono text-[#5A5550] tracking-widest uppercase">K-Beauty</p>
              </div>
              <button
                type="button"
                onClick={closeMobileMenu}
                className="rounded-lg p-2 text-[#5A5550] transition-colors duration-150 hover:bg-[#161616] hover:text-[#F2EDE4]"
                aria-label={t('closeMenu')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Nav Links */}
            <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain p-5">
              {navLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  scroll={false}
                  onClick={navigateFromMobileMenu}
                  className="flex items-center rounded-xl border border-transparent px-4 py-3.5 text-sm font-medium tracking-wide text-[#9A9590] transition-colors duration-150 hover:border-[#1E1E1E] hover:bg-[#161616] hover:text-[#F2EDE4]"
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* Bottom: Language + Divider */}
            <div className="space-y-3 border-t border-[#1E1E1E] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <p className="section-label mb-2">{t('language')}</p>
              <div className="flex gap-2">
                {[
                  { code: 'fr', flag: '🇲🇦', label: 'FR' },
                  { code: 'en', flag: '🇬🇧', label: 'EN' },
                  { code: 'ar', flag: '🇲🇦', label: 'AR' },
                ].map(({ code, flag, label }) => (
                  <button
                    type="button"
                    key={code}
                    onClick={() => { selectLanguage(code); closeMobileMenu(); }}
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
      </dialog>
    </>
  );
}
