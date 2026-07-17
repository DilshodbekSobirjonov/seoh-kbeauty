'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ShoppingBag, Heart, Star, CheckCircle2 } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useCart } from './CartContext';

type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  images: string[];
  skinConcern?: string | null;
  category: { slug: string };
};

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const t = useTranslations('Index');
  const [added, setAdded] = useState(false);
  const [wished, setWished] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0 || added) return;
    addToCart({
      id: product.id, name: product.name,
      price: product.price, quantity: 1,
      image: product.images?.[0], slug: product.slug
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    setWished(w => !w);
  };

  const getConcernLabel = (concern?: string | null) => {
    const map: Record<string, string> = {
      acne: t('concernAcne'), pigmentation: t('concernPigmentation'),
      dryness: t('concernDryness'), aging: t('concernAging'),
      sensitivity: t('concernSensitivity'), sebum: t('concernSebum'),
    };
    return map[concern ?? ''] ?? t('concernAll');
  };

  const mainImage = product.images?.[0]
    ?? 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80';

  const outOfStock = product.stock <= 0;

  return (
    <div className="product-card-wrapper">
      <Link
        href="/shop"
        className="group relative bg-[#0E0E0E] border border-[#1E1E1E] hover:border-[rgba(201,168,76,0.28)] rounded-[20px] overflow-hidden flex flex-col h-full shadow-lg transition-all duration-300 cursor-pointer z-10"
      >
        {/* ── Image Area ── */}
        <div className="relative aspect-square overflow-hidden bg-[#161616] flex-shrink-0">
          <img
            src={mainImage}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
            loading="lazy"
          />

          {/* Hover overlay — desktop only */}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:flex items-center justify-center gap-3">
            <button
              onClick={handleAddToCart}
              disabled={outOfStock || added}
              className={`p-3 rounded-full transition-all duration-200 hover:scale-110 shadow-xl ${
                outOfStock
                  ? 'bg-[#161616] text-[#5A5550] cursor-not-allowed'
                  : added
                  ? 'bg-emerald-500 text-white'
                  : 'bg-[#C9A84C] hover:bg-[#E8C96A] text-black'
              }`}
              title={t('addToCart')}
            >
              {added
                ? <CheckCircle2 className="h-4 w-4" />
                : <ShoppingBag className="h-4 w-4" />}
            </button>
          </div>

          {/* Top badges */}
          <div className="absolute top-3 left-3 z-20">
            <span className="inline-flex items-center bg-black/80 backdrop-blur-md text-[#E8C96A] border border-[rgba(201,168,76,0.35)] text-[9px] font-mono tracking-wider uppercase py-1 px-2.5 rounded-full">
              {getConcernLabel(product.skinConcern)}
            </span>
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className="absolute top-3 right-3 z-20 p-1.5 rounded-full bg-black/60 backdrop-blur-sm transition-all hover:scale-110"
            aria-label="Wishlist"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                wished ? 'text-red-500 fill-red-500' : 'text-[#9A9590] hover:text-red-400'
              }`}
            />
          </button>

          {/* Out of stock overlay */}
          {outOfStock && (
            <div className="absolute inset-0 bg-black/65 flex items-center justify-center z-10">
              <span className="text-[#F2EDE4] text-[10px] font-mono tracking-widest uppercase border border-white/25 px-3 py-1.5 bg-[#0E0E0E]/90 rounded-full">
                {t('stockOut')}
              </span>
            </div>
          )}
        </div>

        {/* ── Info Area ── */}
        <div className="p-4 sm:p-5 flex flex-col flex-grow">
          {/* Category */}
          <span className="text-[9px] font-mono font-bold tracking-[0.18em] uppercase text-[#C9A84C] mb-1.5">
            {product.category?.slug.toUpperCase()}
          </span>

          {/* Name */}
          <h3 className="font-serif text-sm sm:text-base font-semibold text-[#F2EDE4] group-hover:text-[#C9A84C] transition-colors leading-snug line-clamp-2 mb-2 flex-grow">
            {product.name}
          </h3>

          {/* Stars */}
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-current" />
              ))}
            </div>
            <span className="text-[10px] text-[#9A9590] font-mono">(4.9)</span>
          </div>

          {/* Price + CTA */}
          <div className="flex items-center justify-between pt-3 border-t border-[#1E1E1E] gap-2">
            <div>
              <p className="text-[9px] text-[#5A5550] font-mono uppercase tracking-wider">{t('price')}</p>
              <p className="font-serif text-base sm:text-lg font-bold text-[#E8C96A] leading-none mt-0.5">
                {product.price} <span className="text-xs font-sans text-[#9A9590] font-normal">MAD</span>
              </p>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={outOfStock || added}
              className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-[10px] font-bold font-mono uppercase tracking-wider transition-all duration-200 ${
                outOfStock
                  ? 'bg-[#161616] text-[#5A5550] cursor-not-allowed'
                  : added
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-[rgba(201,168,76,0.12)] border border-[rgba(201,168,76,0.3)] text-[#E8C96A] hover:bg-[rgba(201,168,76,0.22)] hover:border-[rgba(201,168,76,0.55)] hover:scale-105 active:scale-95'
              }`}
            >
              {outOfStock ? t('stockOut') : added ? '✓ Ajouté' : t('addToCart')}
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
}
