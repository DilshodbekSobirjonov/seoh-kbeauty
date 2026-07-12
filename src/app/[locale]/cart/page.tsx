'use client';
import { useCart } from '@/components/CartContext';

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, total } = useCart();

  return (
    <div className="max-w-4xl mx-auto px-8 py-16">
      <h1 className="text-4xl font-serif text-brand-black mb-10 border-b border-brand-black/10 pb-4">Your Cart</h1>
      
      {items.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-brand-black/50 text-xl font-serif mb-6">Your cart is currently empty.</p>
          <a href="./shop" className="bg-gold text-brand-black px-8 py-3 uppercase tracking-widest font-semibold hover:bg-brand-black hover:text-gold transition-colors inline-block">
            Continue Shopping
          </a>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          <div className="divide-y divide-brand-black/10 border-y border-brand-black/10">
            {items.map(item => (
              <div key={item.id} className="py-6 flex items-center gap-6">
                <div className="w-24 h-24 bg-[#E8E8E8] shrink-0">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-brand-black/20 font-serif">Img</div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-brand-black text-lg truncate">{item.name}</h3>
                  <p className="text-gold font-serif">{item.price} MAD</p>
                </div>
                <div className="flex items-center gap-4">
                  <input 
                    type="number" 
                    min="1" 
                    value={item.quantity} 
                    onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                    className="border border-brand-black/20 w-16 text-center py-1 bg-transparent focus:outline-none focus:border-gold"
                  />
                  <button onClick={() => removeFromCart(item.id)} className="text-sm text-brand-black/50 hover:text-brand-black uppercase tracking-widest underline">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4">
            <div className="w-full md:w-1/2 bg-cream p-8 border border-gold/20">
              <div className="flex justify-between items-center mb-6">
                <span className="uppercase tracking-widest font-semibold text-brand-black">Subtotal</span>
                <span className="font-serif text-2xl text-gold">{total} MAD</span>
              </div>
              <p className="text-xs text-brand-black/50 mb-8 uppercase tracking-wide">Shipping and taxes calculated at checkout.</p>
              <a href="./checkout" className="block w-full bg-brand-black text-cream text-center py-4 uppercase tracking-widest font-semibold hover:bg-gold transition-colors duration-300">
                Proceed to Checkout
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
