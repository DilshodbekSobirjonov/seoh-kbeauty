'use client';
import { useState } from 'react';
import { useCart } from './CartContext';

type ProductData = {
  id: string;
  name: string;
  price: number;
  slug: string;
  image?: string;
};

export default function AddToCartButton({ product }: { product: ProductData }) {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  const handleAdd = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      slug: product.slug,
      quantity,
      image: product.image
    });
  };

  return (
    <div className="flex gap-4 mb-10">
      <input 
        type="number" 
        min="1" 
        value={quantity}
        onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
        className="bg-zinc-900 border border-zinc-800 rounded-md w-24 text-center text-lg text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-colors" 
      />
      <button 
        onClick={handleAdd}
        className="flex-1 bg-[#cca43b] hover:bg-[#cca43b]/90 text-black py-4 rounded-md uppercase tracking-wider text-xs font-bold transition-all shadow-lg shadow-[#cca43b]/10 active:scale-[0.98]"
      >
        Add to Cart
      </button>
    </div>
  );
}
