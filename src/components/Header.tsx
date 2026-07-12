'use client';

import { useTranslations, useLocale } from 'next-intl';
import { ShoppingCart, Menu, X, User, Globe, Sparkles } from 'lucide-react';
import { useState } from 'react';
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

  const selectLanguage = (lang: string) => {
    router.replace(pathname, { locale: lang });
    setLangDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0d0d0d] text-white border-b border-[#cca43b]/20 shadow-md">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#cca43b] via-[#e5c56c] to-[#cca43b] text-black py-1.5 px-4 text-xs font-medium text-center tracking-wide">
        {locale === 'fr' && "Livraison Gratuite partout au Maroc à partir de 500 DH | Paiement à la Livraison (COD)"}
        {locale === 'en' && "Free Shipping across Morocco for orders over 500 DH | Cash on Delivery (COD)"}
        {locale === 'ar' && "شحن مجاني في جميع أنحاء المغرب للطلبات فوق 500 درهم | الدفع عند الاستلام"}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Mobile Menu Icon */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-gray-300 hover:text-[#e5c56c] focus:outline-none"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Logo & Brand Identity */}
          <Link 
            href="/" 
            className="flex items-center space-x-3 cursor-pointer group"
          >
            {/* SVG Logo: Namsan Tower + Moroccan Minaret + Cherry Blossoms */}
            <div className="relative w-12 h-12 flex-shrink-0 bg-black rounded-full border border-[#cca43b]/40 flex items-center justify-center overflow-hidden shadow-inner group-hover:border-[#e5c56c] transition-all">
              <svg viewBox="0 0 100 100" className="w-10 h-10 text-[#cca43b] group-hover:text-[#e5c56c] transition-colors">
                <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="0.75" />
                
                {/* Bridge */}
                <path d="M 15 75 Q 50 65 85 75" fill="none" stroke="currentColor" strokeWidth="1.2" />
                <path d="M 15 78 Q 50 68 85 78" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
                {/* Bridge Pillars */}
                <line x1="30" y1="71" x2="30" y2="76" stroke="currentColor" strokeWidth="0.8" />
                <line x1="40" y1="69" x2="40" y2="75" stroke="currentColor" strokeWidth="0.8" />
                <line x1="60" y1="69" x2="60" y2="75" stroke="currentColor" strokeWidth="0.8" />
                <line x1="70" y1="71" x2="70" y2="76" stroke="currentColor" strokeWidth="0.8" />

                {/* Left: Seoul Namsan Tower */}
                <g transform="translate(10, 0)">
                  <path d="M 26 73 L 28 35 L 30 35 L 32 73 Z" fill="currentColor" opacity="0.8" />
                  <path d="M 27 35 L 26 28 L 32 28 L 31 35 Z" fill="currentColor" />
                  <ellipse cx="29" cy="28" rx="5" ry="2.5" fill="currentColor" />
                  <ellipse cx="29" cy="26" rx="3.5" ry="1.5" fill="currentColor" />
                  <line x1="29" y1="25" x2="29" y2="10" stroke="currentColor" strokeWidth="1.2" />
                </g>

                {/* Right: Moroccan Minaret */}
                <g transform="translate(48, 0)">
                  <rect x="15" y="32" width="12" height="42" fill="currentColor" opacity="0.9" />
                  <path d="M 18 42 H 24 M 18 52 H 24 M 18 62 H 24" stroke="black" strokeWidth="0.8" opacity="0.4" />
                  <rect x="13" y="29" width="16" height="3" fill="currentColor" />
                  <rect x="17" y="19" width="8" height="10" fill="currentColor" />
                  <polygon points="17,19 21,11 25,19" fill="currentColor" />
                  <circle cx="21" cy="9" r="1.5" fill="currentColor" />
                  <circle cx="21" cy="6" r="1" fill="currentColor" />
                </g>

                {/* Palm tree details on the right */}
                <g transform="translate(73, 52)">
                  <path d="M 5 22 Q 8 10 9 0" fill="none" stroke="currentColor" strokeWidth="1" />
                  <path d="M 9 0 Q 3 -5 -3 -3" fill="none" stroke="currentColor" strokeWidth="0.75" />
                  <path d="M 9 0 Q 15 -4 18 0" fill="none" stroke="currentColor" strokeWidth="0.75" />
                  <path d="M 9 0 Q 12 8 16 11" fill="none" stroke="currentColor" strokeWidth="0.75" />
                  <path d="M 9 0 Q -1 3 -2 8" fill="none" stroke="currentColor" strokeWidth="0.75" />
                </g>

                {/* Cherry Blossom Branch (Left) */}
                <path d="M 16 48 Q 24 45 28 40" fill="none" stroke="currentColor" strokeWidth="0.8" />
                <circle cx="28" cy="40" r="1.8" fill="#ffb7c5" stroke="currentColor" strokeWidth="0.4" />
                <circle cx="23" cy="45" r="1.2" fill="#ffb7c5" stroke="currentColor" strokeWidth="0.4" />
                <circle cx="19" cy="47" r="1" fill="#ffb7c5" stroke="currentColor" strokeWidth="0.4" />
              </svg>
              <div className="absolute top-0 right-0 w-3 h-3 bg-[#cca43b] rounded-full flex items-center justify-center">
                <Sparkles className="w-2.5 h-2.5 text-black animate-pulse" />
              </div>
            </div>
            
            <div className="flex flex-col select-none">
              <span className="font-serif text-lg font-bold tracking-widest text-[#cca43b] group-hover:text-[#e5c56c] transition-colors leading-none">
                SEOH
              </span>
              <span className="text-[10px] font-mono tracking-[0.25em] text-gray-400 uppercase">
                K-Beauty
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-6 lg:space-x-8 font-sans font-bold text-sm lg:text-base tracking-wide">
            <Link href="/" className="text-gray-200 hover:text-[#e5c56c] transition-colors py-2 cursor-pointer">
              {t('home')}
            </Link>
            <Link href="/shop" className="text-gray-200 hover:text-[#e5c56c] transition-colors py-2 cursor-pointer">
              {t('shopAll')}
            </Link>
            <Link href="/shop?category=skincare" className="text-gray-200 hover:text-[#e5c56c] transition-colors py-2 cursor-pointer">
              {t('skincare')}
            </Link>
            <Link href="/shop?category=cosmetics" className="text-gray-200 hover:text-[#e5c56c] transition-colors py-2 cursor-pointer">
              {t('cosmetics')}
            </Link>
            <Link href="/story" className="text-gray-200 hover:text-[#e5c56c] transition-colors py-2 cursor-pointer">
              {t('ourStory')}
            </Link>
          </nav>

          {/* Right Accessories */}
          <div className="flex items-center space-x-4">
            
            {/* Language Dropdown Selector */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center space-x-1.5 text-gray-300 hover:text-[#e5c56c] transition-colors focus:outline-none text-xs font-mono py-2 uppercase border border-gray-800 rounded-full px-3"
              >
                <Globe className="h-3.5 w-3.5 text-[#cca43b]" />
                <span>{locale}</span>
              </button>
              
              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-36 rounded-md shadow-lg bg-[#141414] border border-[#cca43b]/30 ring-1 ring-black ring-opacity-5 z-50">
                  <div className="py-1" role="menu">
                    <button
                      onClick={() => selectLanguage('fr')}
                      className={`w-full text-left px-4 py-2 text-xs transition-colors hover:bg-black hover:text-[#e5c56c] flex justify-between items-center ${locale === 'fr' ? 'text-[#e5c56c] font-bold' : 'text-gray-300'}`}
                    >
                      <span>Français (FR)</span>
                      <span>🇲🇦</span>
                    </button>
                    <button
                      onClick={() => selectLanguage('en')}
                      className={`w-full text-left px-4 py-2 text-xs transition-colors hover:bg-black hover:text-[#e5c56c] flex justify-between items-center ${locale === 'en' ? 'text-[#e5c56c] font-bold' : 'text-gray-300'}`}
                    >
                      <span>English (EN)</span>
                      <span>🇬🇧</span>
                    </button>
                    <button
                      onClick={() => selectLanguage('ar')}
                      className={`w-full text-left px-4 py-2 text-xs transition-colors hover:bg-black hover:text-[#e5c56c] flex justify-between items-center ${locale === 'ar' ? 'text-[#e5c56c] font-bold' : 'text-gray-300'}`}
                    >
                      <span>العربية (AR)</span>
                      <span>🇲🇦</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Admin Dashboard Entry */}
            <Link
              href="/admin"
              className="text-gray-400 hover:text-[#e5c56c] transition-colors p-1.5 rounded-full border border-gray-900 hover:border-[#cca43b]/20"
              title="Admin panel"
            >
              <User className="h-4 w-4" />
            </Link>

            {/* Cart Button */}
            <Link
              href="/cart"
              className="relative p-2.5 rounded-full bg-gradient-to-br from-neutral-900 to-black hover:from-[#cca43b] hover:to-[#e5c56c] border border-[#cca43b]/30 hover:border-[#cca43b] text-white hover:text-black transition-all cursor-pointer shadow-lg hover:shadow-[#cca43b]/10 group"
              id="cart-trigger-btn"
            >
              <ShoppingCart className="h-5 w-5 group-hover:scale-105 transition-transform" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white font-mono font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center animate-bounce border border-black shadow">
                  {totalItems}
                </span>
              )}
            </Link>

          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0d0d0d] border-t border-[#cca43b]/10 px-4 pt-2 pb-6 space-y-2">
          <Link onClick={() => setMobileMenuOpen(false)} href="/" className="block w-full text-left px-3 py-2.5 rounded-md text-base font-medium text-gray-300 hover:text-[#e5c56c] hover:bg-neutral-900">
            {t('home')}
          </Link>
          <Link onClick={() => setMobileMenuOpen(false)} href="/shop" className="block w-full text-left px-3 py-2.5 rounded-md text-base font-medium text-gray-300 hover:text-[#e5c56c] hover:bg-neutral-900">
            {t('shopAll')}
          </Link>
          <Link onClick={() => setMobileMenuOpen(false)} href="/shop?category=skincare" className="block w-full text-left px-3 py-2.5 rounded-md text-base font-medium text-gray-300 hover:text-[#e5c56c] hover:bg-neutral-900">
            {t('skincare')}
          </Link>
          <Link onClick={() => setMobileMenuOpen(false)} href="/shop?category=cosmetics" className="block w-full text-left px-3 py-2.5 rounded-md text-base font-medium text-gray-300 hover:text-[#e5c56c] hover:bg-neutral-900">
            {t('cosmetics')}
          </Link>
          <Link onClick={() => setMobileMenuOpen(false)} href="/story" className="block w-full text-left px-3 py-2.5 rounded-md text-base font-medium text-gray-300 hover:text-[#e5c56c] hover:bg-neutral-900">
            {t('ourStory')}
          </Link>
        </div>
      )}
    </header>
  );
}
