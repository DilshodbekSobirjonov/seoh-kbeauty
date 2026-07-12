'use client';
import { useCart } from '@/components/CartContext';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, items, totalAmount: total })
      });
      const data = await res.json();
      if (data.success) {
        clearCart();
        setSuccessId(data.orderId);
      } else {
        alert('Failed to place order: ' + data.error);
      }
    } catch (err) {
      alert('An error occurred. Please try again.');
    }
    setIsSubmitting(false);
  };

  if (successId) {
    return (
      <div className="max-w-2xl mx-auto px-8 py-32 text-center space-y-8">
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
        </div>
        <div className="space-y-3">
          <h1 className="text-4xl font-bold text-white tracking-tight">Order Confirmed!</h1>
          <p className="text-zinc-400">Thank you for your purchase. Your order has been received.</p>
          <p className="text-sm font-mono text-zinc-500">Order ID: <span className="text-[#cca43b] font-semibold">{successId}</span></p>
        </div>
        <div className="bg-zinc-950 p-6 border border-zinc-900 rounded-xl text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
          We will contact you shortly via phone to confirm your delivery details. Payment will be collected upon delivery (Cash on Delivery).
        </div>
        <a href="./shop" className="bg-white hover:bg-zinc-200 text-black px-8 py-3.5 rounded-md uppercase tracking-wider text-xs font-semibold transition-colors inline-block">
          Return to Shop
        </a>
      </div>
    );
  }

  if (items.length === 0) {
    return <div className="text-center py-32 text-zinc-500 font-mono text-sm">Your cart is empty.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-8 py-16 flex flex-col lg:flex-row gap-16">
      {/* Checkout Form */}
      <div className="w-full lg:w-3/5 space-y-8">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide">Checkout</h1>
          <p className="text-zinc-500 text-xs mt-1">Complete your order details below</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-zinc-950 border border-zinc-900 rounded-xl p-8 space-y-6 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-400">Full Name *</label>
              <input required type="text" placeholder="e.g. Dilshod Sobir" className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-400">Phone Number *</label>
              <input required type="tel" placeholder="e.g. +212 600-000000" className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-medium text-zinc-400">Delivery Address *</label>
              <input required type="text" placeholder="Street Name, Building, Apartment" className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-400">City *</label>
              <input required type="text" placeholder="e.g. Casablanca" className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-400">Order Notes (Optional)</label>
            <textarea placeholder="Any delivery instructions, preferred contact time, etc..." className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all h-24 resize-none" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}></textarea>
          </div>

          <div className="pt-4">
            <button disabled={isSubmitting} type="submit" className="w-full bg-[#cca43b] hover:bg-[#cca43b]/90 text-black py-4 rounded-md uppercase tracking-wider text-xs font-bold transition-all disabled:opacity-50 shadow-lg shadow-[#cca43b]/10 active:scale-[0.98]">
              {isSubmitting ? 'Processing...' : 'Place Order (Cash on Delivery)'}
            </button>
          </div>
        </form>
      </div>

      {/* Order Summary */}
      <div className="w-full lg:w-2/5">
        <div className="bg-zinc-950 p-8 border border-zinc-900 rounded-xl sticky top-10 space-y-6 shadow-xl">
          <h2 className="text-lg font-semibold text-white tracking-tight border-b border-zinc-900 pb-4">Order Summary</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2 divide-y divide-zinc-900">
            {items.map(item => (
              <div key={item.id} className="flex justify-between items-center text-sm pt-4 first:pt-0">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[#cca43b] font-semibold">{item.quantity}x</span>
                  <span className="text-zinc-300 truncate max-w-[220px]">{item.name}</span>
                </div>
                <span className="font-mono text-zinc-400">{item.price * item.quantity} MAD</span>
              </div>
            ))}
          </div>
          <div className="border-t border-zinc-900 pt-6 flex justify-between items-center">
            <span className="text-xs uppercase tracking-widest font-semibold text-zinc-400">Total</span>
            <span className="text-2xl font-bold text-[#cca43b] font-mono">{total} MAD</span>
          </div>
        </div>
      </div>
    </div>
  );
}
