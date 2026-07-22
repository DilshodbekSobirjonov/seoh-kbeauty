'use client';
import { useState } from 'react';
import { useCart } from './CartContext';
import { useTranslations } from 'next-intl';
import { Plus, Minus } from 'lucide-react';

type ProductData = {
  id: string;
  name: string;
  price: number;
  slug: string;
  image?: string;
  stock: number;
};

export default function AddToCartButton({ product }: { product: ProductData }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();
  const t = useTranslations('Index');

  const handleAdd = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      slug: product.slug,
      quantity,
      image: product.image,
      stock: product.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleDecrease = () => setQuantity((q) => Math.max(1, q - 1));
  const handleIncrease = () => setQuantity((q) => Math.min(product.stock, q + 1));

  return (
    <div className="flex gap-4 mb-10 items-stretch">
      <div className="flex items-center bg-[#161616] border border-[#262626] rounded-xl p-1.5 shadow-inner">
        <button
          type="button"
          onClick={handleDecrease}
          disabled={quantity <= 1}
          className="w-10 h-10 rounded-lg flex items-center justify-center text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#262626] active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Decrease quantity"
        >
          <Minus className="h-4 w-4" />
        </button>

        <span className="w-12 text-center font-mono text-base font-bold text-[#F2EDE4] select-none">
          {quantity}
        </span>

        <button
          type="button"
          onClick={handleIncrease}
          disabled={quantity >= product.stock}
          className="w-10 h-10 rounded-lg flex items-center justify-center text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#262626] active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Increase quantity"
          title={quantity >= product.stock ? "Max stock reached" : "Increase quantity"}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <button 
        onClick={handleAdd}
        disabled={product.stock < 1}
        className={`flex-1 py-4 rounded-xl uppercase tracking-wider text-xs font-bold transition-all shadow-lg active:scale-[0.98] ${
          added
            ? 'bg-emerald-600 text-white shadow-emerald-600/20'
            : 'bg-[#cca43b] hover:bg-[#cca43b]/90 text-black shadow-[#cca43b]/10'
        }`}
      >
        {product.stock < 1 ? t('stockOut') : added ? `✓ ${t('addedToCart')}` : t('addToCart')}
      </button>
    </div>
  );
}
