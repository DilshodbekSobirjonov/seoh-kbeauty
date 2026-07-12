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
      <div className="max-w-2xl mx-auto px-8 py-32 text-center">
        <h1 className="text-4xl font-serif text-brand-black mb-6">Order Confirmed!</h1>
        <p className="text-brand-black/70 mb-2">Thank you for your purchase.</p>
        <p className="text-brand-black mb-10 font-medium">Your Order ID is: <span className="text-gold font-serif">{successId}</span></p>
        <div className="bg-cream p-6 border border-gold/20 mb-8 text-sm text-brand-black/80">
          We will contact you shortly via phone to confirm your delivery details. Payment will be collected upon delivery (Cash on Delivery).
        </div>
        <a href="./shop" className="bg-brand-black text-cream px-8 py-3 uppercase tracking-widest font-semibold hover:bg-gold transition-colors inline-block">
          Return to Shop
        </a>
      </div>
    );
  }

  if (items.length === 0) {
    return <div className="text-center py-32 text-brand-black/50">Your cart is empty.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-8 py-16 flex flex-col md:flex-row gap-16">
      {/* Checkout Form */}
      <div className="w-full md:w-1/2">
        <h1 className="text-3xl font-serif text-brand-black mb-8 border-b border-brand-black/10 pb-4">Checkout</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs uppercase tracking-widest font-semibold text-brand-black mb-2">Full Name *</label>
            <input required type="text" className="w-full border border-brand-black/20 bg-transparent p-3 focus:outline-none focus:border-gold transition-colors" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest font-semibold text-brand-black mb-2">Phone Number *</label>
            <input required type="tel" className="w-full border border-brand-black/20 bg-transparent p-3 focus:outline-none focus:border-gold transition-colors" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest font-semibold text-brand-black mb-2">Delivery Address *</label>
            <input required type="text" className="w-full border border-brand-black/20 bg-transparent p-3 focus:outline-none focus:border-gold transition-colors" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest font-semibold text-brand-black mb-2">City *</label>
            <input required type="text" className="w-full border border-brand-black/20 bg-transparent p-3 focus:outline-none focus:border-gold transition-colors" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest font-semibold text-brand-black mb-2">Order Notes (Optional)</label>
            <textarea className="w-full border border-brand-black/20 bg-transparent p-3 focus:outline-none focus:border-gold transition-colors h-24" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}></textarea>
          </div>

          <button disabled={isSubmitting} type="submit" className="w-full bg-gold text-brand-black py-4 uppercase tracking-widest font-bold hover:bg-brand-black hover:text-gold transition-colors disabled:opacity-50">
            {isSubmitting ? 'Processing...' : 'Place Order (Cash on Delivery)'}
          </button>
        </form>
      </div>

      {/* Order Summary */}
      <div className="w-full md:w-1/2">
        <div className="bg-cream p-8 border border-brand-black/10 sticky top-10">
          <h2 className="text-xl font-serif text-brand-black mb-6 border-b border-brand-black/10 pb-4">Order Summary</h2>
          <div className="space-y-4 mb-6 max-h-96 overflow-y-auto pr-2">
            {items.map(item => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{item.quantity}x</span>
                  <span className="text-brand-black/80 truncate max-w-[200px]">{item.name}</span>
                </div>
                <span className="font-serif text-gold">{item.price * item.quantity} MAD</span>
              </div>
            ))}
          </div>
          <div className="border-t border-brand-black/10 pt-4 flex justify-between items-center">
            <span className="uppercase tracking-widest font-semibold">Total</span>
            <span className="text-2xl font-serif text-gold">{total} MAD</span>
          </div>
        </div>
      </div>
    </div>
  );
}
