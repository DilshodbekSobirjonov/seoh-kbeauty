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
        className="border border-brand-black w-24 text-center text-lg font-serif text-brand-black bg-transparent focus:outline-none focus:border-gold" 
      />
      <button 
        onClick={handleAdd}
        className="flex-1 bg-brand-black text-cream py-4 uppercase tracking-widest font-semibold hover:bg-gold transition-colors duration-300"
      >
        Add to Cart
      </button>
    </div>
  );
}
