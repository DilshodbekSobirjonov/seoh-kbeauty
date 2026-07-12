'use client';
import { useCart } from '@/components/CartContext';

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, total } = useCart();

  return (
    <div className="max-w-4xl mx-auto px-8 py-16">
      <h1 className="text-3xl font-serif text-white mb-10 border-b border-zinc-900 pb-4">Your Cart</h1>
      
      {items.length === 0 ? (
        <div className="text-center py-20 space-y-6">
          <p className="text-zinc-500 text-xl mb-6">Your cart is currently empty.</p>
          <a href="./shop" className="bg-[#cca43b] hover:bg-[#cca43b]/90 text-black px-8 py-3.5 rounded-md uppercase tracking-wider text-xs font-semibold transition-all inline-block shadow-lg shadow-[#cca43b]/10">
            Continue Shopping
          </a>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          <div className="divide-y divide-zinc-900 border-y border-zinc-900">
            {items.map(item => (
              <div key={item.id} className="py-6 flex items-center gap-6">
                <div className="w-24 h-24 bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800 shrink-0">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-600 font-mono">No Image</div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-zinc-100 text-base truncate">{item.name}</h3>
                  <p className="text-[#cca43b] font-mono text-sm mt-1">{item.price} MAD</p>
                </div>
                <div className="flex items-center gap-4">
                  <input 
                    type="number" 
                    min="1" 
                    value={item.quantity} 
                    onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                    className="bg-zinc-900 border border-zinc-800 rounded-md w-16 text-center py-1.5 text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-colors"
                  />
                  <button onClick={() => removeFromCart(item.id)} className="text-xs text-zinc-500 hover:text-red-400 uppercase tracking-wider underline transition-colors">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4">
            <div className="w-full md:w-1/2 bg-zinc-950 p-8 border border-zinc-900 rounded-xl space-y-6 shadow-xl">
              <div className="flex justify-between items-center">
                <span className="uppercase tracking-widest text-xs font-semibold text-zinc-400">Subtotal</span>
                <span className="font-mono text-xl text-[#cca43b] font-bold">{total} MAD</span>
              </div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wide leading-relaxed">Shipping and taxes calculated at checkout.</p>
              <a href="./checkout" className="block w-full bg-[#cca43b] hover:bg-[#cca43b]/90 text-black text-center py-4 rounded-md uppercase tracking-wider text-xs font-bold transition-all shadow-lg shadow-[#cca43b]/10 active:scale-[0.98]">
                Proceed to Checkout
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
