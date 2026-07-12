'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ShoppingBag, Eye, Star } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useCart } from './CartContext';

type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  images: string[];
  skinConcern?: string;
  category: { slug: string };
};

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const t = useTranslations('Index');
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.images?.[0],
      slug: product.slug
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const getConcernLabel = (concern?: string) => {
    switch (concern) {
      case 'acne': return t('concernAcne');
      case 'pigmentation': return t('concernPigmentation');
      case 'dryness': return t('concernDryness');
      case 'aging': return t('concernAging');
      case 'sensitivity': return t('concernSensitivity');
      case 'sebum': return t('concernSebum');
      default: return t('concernAll');
    }
  };

  const mainImage = product.images && product.images.length > 0 
    ? product.images[0] 
    : 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80';

  return (
    <Link 
      href={`/shop`}
      className="group bg-[#0d0d0d] border border-[#cca43b]/15 hover:border-[#cca43b]/60 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col h-full shadow-lg hover:shadow-[#cca43b]/5 cursor-pointer relative"
    >
      {/* Skin Concern Tag */}
      <span className="absolute top-3 left-3 z-10 bg-black/80 backdrop-blur-md text-[#e5c56c] border border-[#cca43b]/40 text-[9px] font-mono tracking-wider uppercase py-1 px-2.5 rounded-full">
        {getConcernLabel(product.skinConcern)}
      </span>

      {/* Product Image Area */}
      <div className="relative aspect-square overflow-hidden bg-neutral-950 flex-shrink-0">
        <img
          src={mainImage}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        
        {/* Dark Hover overlay with buttons */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
            className="p-3 bg-white hover:bg-[#e5c56c] text-black rounded-full transition-all hover:scale-110 shadow-lg"
            title="Détails du produit"
          >
            <Eye className="h-4.5 w-4.5" />
          </button>
          
          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className={`p-3 rounded-full transition-all hover:scale-110 shadow-lg ${
              product.stock <= 0 
                ? 'bg-neutral-800 text-gray-500 cursor-not-allowed'
                : 'bg-[#cca43b] hover:bg-[#e5c56c] text-black'
            }`}
            title="Ajouter au panier"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Out of Stock Ribbon */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white text-xs font-mono tracking-widest uppercase border border-white/40 px-3 py-1.5 bg-neutral-900/90 rounded">
              {t('stockOut')}
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-5 flex flex-col flex-grow bg-gradient-to-b from-[#0d0d0d] to-black">
        <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest uppercase text-[#cca43b] mb-1.5">
          {product.category?.slug.toUpperCase()}
        </span>

        <h3 className="font-serif text-base sm:text-lg font-bold text-white group-hover:text-[#cca43b] transition-colors leading-snug line-clamp-2 mb-2 flex-grow">
          {product.name}
        </h3>

        <div className="flex items-center space-x-1.5 mb-3.5">
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current" />
            ))}
          </div>
          <span className="text-xs text-gray-300 font-mono font-semibold">(4.9)</span>
        </div>

        <div className="flex items-center justify-between mt-auto pt-3.5 border-t border-neutral-900/60">
          <div className="flex flex-col">
            <span className="text-[10px] sm:text-xs text-gray-400 font-serif font-medium uppercase tracking-wider">{t('price')}</span>
            <span className="font-serif text-lg sm:text-xl font-bold text-[#e5c56c]">
              {product.price} <span className="text-xs font-sans text-gray-300 font-medium">MAD</span>
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0 || added}
            className={`cursor-pointer px-4.5 py-2.5 rounded-full text-xs font-bold font-serif uppercase tracking-widest transition-all duration-200 ${
              product.stock <= 0
                ? 'bg-neutral-800 text-gray-600 cursor-not-allowed'
                : added
                ? 'bg-green-600 text-white font-bold'
                : 'bg-gradient-to-r from-amber-950 to-[#cca43b]/40 border border-[#cca43b]/50 hover:border-[#e5c56c] text-[#e5c56c] hover:text-white hover:scale-105'
            }`}
          >
            {product.stock <= 0 ? t('stockOut') : added ? t('addedToCart') : t('addToCart')}
          </button>
        </div>
      </div>
    </Link>
  );
}
