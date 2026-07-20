'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ImageIcon } from 'lucide-react';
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

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0 || added) return;
    addToCart({
      id: product.id, name: product.name,
      price: product.price, quantity: 1,
      image: product.images?.[0], slug: product.slug,
      stock: product.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  const getConcernLabel = (concern?: string | null) => {
    const map: Record<string, string> = {
      acne: t('concernAcne'), pigmentation: t('concernPigmentation'), brightening: t('concernPigmentation'),
      dryness: t('concernDryness'), hydration: t('concernDryness'), aging: t('concernAging'), 'anti-aging': t('concernAging'),
      sensitivity: t('concernSensitivity'), sebum: t('concernSebum'),
      soothing: t('concernSensitivity'),
    };
    return map[(concern ?? '').toLowerCase()] ?? t('concernAll');
  };

  const mainImage = product.images?.[0];

  const outOfStock = product.stock <= 0;

  return (
    <article className="product-card-wrapper group relative bg-[#0E0E0E] border border-[#1E1E1E] hover:border-[rgba(201,168,76,0.28)] rounded-[20px] overflow-hidden flex flex-col h-full shadow-lg transition-all duration-300 z-10">
      <Link
        href={`/product/${product.slug}`}
        className="flex flex-col flex-grow"
      >
        {/* Image Area */}
        <div className="relative aspect-square overflow-hidden bg-[#161616] flex-shrink-0">
          {mainImage ? (
            <Image
              src={mainImage}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
              unoptimized={!mainImage.startsWith('/images/')}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#181713] to-[#0E0E0E] text-[#5A5550]">
              <ImageIcon className="h-8 w-8" aria-hidden="true" />
              <span className="text-[9px] font-mono uppercase tracking-[0.18em]">SEOH K-Beauty</span>
            </div>
          )}

          {/* Top badges */}
          <div className="absolute top-3 left-3 z-20">
            <span className="inline-flex items-center bg-black/80 backdrop-blur-md text-[#E8C96A] border border-[rgba(201,168,76,0.35)] text-[9px] font-mono tracking-wider uppercase py-1 px-2.5 rounded-full">
              {getConcernLabel(product.skinConcern)}
            </span>
          </div>

          {/* Out of stock overlay */}
          {outOfStock && (
            <div className="absolute inset-0 bg-black/65 flex items-center justify-center z-10">
              <span className="text-[#F2EDE4] text-[10px] font-mono tracking-widest uppercase border border-white/25 px-3 py-1.5 bg-[#0E0E0E]/90 rounded-full">
                {t('stockOut')}
              </span>
            </div>
          )}
        </div>

        {/* Info Area */}
        <div className="p-4 sm:p-5 flex flex-col flex-grow">
          <span className="text-[9px] font-mono font-bold tracking-[0.18em] uppercase text-[#C9A84C] mb-1.5">
            {product.category?.slug.toUpperCase()}
          </span>
          <h3 className="font-serif text-sm sm:text-base font-semibold text-[#F2EDE4] group-hover:text-[#C9A84C] transition-colors leading-snug line-clamp-2 mb-2 flex-grow">
            {product.name}
          </h3>
          <div className="pt-3 border-t border-[#1E1E1E]">
            <p className="text-[9px] text-[#5A5550] font-mono uppercase tracking-wider">{t('price')}</p>
            <p className="font-serif text-base sm:text-lg font-bold text-[#E8C96A] leading-none mt-0.5">
              {product.price} <span className="text-xs font-sans text-[#9A9590] font-normal">MAD</span>
            </p>
          </div>
        </div>
      </Link>

      {/* Add to cart button outside of the Link */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5">
        <button
          onClick={handleAddToCart}
          disabled={outOfStock || added}
          className={`w-full px-3.5 py-2 rounded-xl text-[10px] font-bold font-mono uppercase tracking-wider transition-all duration-200 ${
            outOfStock
              ? 'bg-[#161616] text-[#5A5550] cursor-not-allowed'
              : added
              ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
              : 'bg-[rgba(201,168,76,0.12)] border border-[rgba(201,168,76,0.3)] text-[#E8C96A] hover:bg-[rgba(201,168,76,0.22)] hover:border-[rgba(201,168,76,0.55)] hover:scale-105 active:scale-95'
          }`}
        >
          {outOfStock ? t('stockOut') : added ? `✓ ${t('addedToCart')}` : t('addToCart')}
        </button>
      </div>
    </article>
  );
}
