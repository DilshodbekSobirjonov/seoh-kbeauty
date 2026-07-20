'use client';
import { useCart } from '@/components/CartContext';
import { useRef, useState } from 'react';
import { Link } from '@/i18n/routing';
import { useLocale, useTranslations } from 'next-intl';
import { getOrderLimitViolation, type OrderLimitViolation } from '@/lib/order-limits';

export default function CheckoutPage() {
  const { items, total, clearCart, orderLimits } = useCart();
  const t = useTranslations('Index');
  const locale = useLocale();
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const idempotencyKey = useRef<string | null>(null);
  const submittingRef = useRef(false);

  const formatAmount = (amount: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(amount);
  const amountViolation = getOrderLimitViolation(total, orderLimits);
  const formatViolation = (violation: OrderLimitViolation) => violation.code === 'ORDER_BELOW_MINIMUM'
    ? t('orderBelowMinimum', { limit: formatAmount(violation.limit), difference: formatAmount(violation.difference) })
    : t('orderAboveMaximum', { limit: formatAmount(violation.limit), difference: formatAmount(violation.difference) });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    if (amountViolation) {
      setError(formatViolation(amountViolation));
      return;
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    setError(null);
    try {
      idempotencyKey.current ||= crypto.randomUUID();
      const checkoutItems = items.map((item) => ({ id: item.id, quantity: item.quantity }));
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, items: checkoutItems, idempotencyKey: idempotencyKey.current })
      });
      const data = await res.json();
      if (data.success) {
        clearCart();
        setSuccessId(data.orderId);
      } else {
        if ((data.code === 'ORDER_BELOW_MINIMUM' || data.code === 'ORDER_ABOVE_MAXIMUM') && typeof data.limit === 'number' && typeof data.difference === 'number') {
          setError(formatViolation({ code: data.code, limit: data.limit, difference: data.difference }));
        } else {
          setError(typeof data.error === 'string' ? data.error : t('checkoutError'));
        }
        if (res.status === 409) idempotencyKey.current = null;
      }
    } catch {
      setError(t('checkoutError'));
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (successId) {
    return (
      <div className="max-w-2xl mx-auto px-8 py-32 text-center space-y-8">
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
        </div>
        <div className="space-y-3">
          <h1 className="text-4xl font-bold text-white tracking-tight">{t('orderSuccessTitle')}</h1>
          <p className="text-zinc-400">{t('thankYou')}</p>
          <p className="text-sm font-mono text-zinc-500">{t('orderNumber')}: <span className="text-[#cca43b] font-semibold">{successId}</span></p>
        </div>
        <div className="bg-zinc-950 p-6 border border-zinc-900 rounded-xl text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
          {t('orderSuccessDesc')}
        </div>
        <Link href="/shop" className="bg-white hover:bg-zinc-200 text-black px-8 py-3.5 rounded-md uppercase tracking-wider text-xs font-semibold transition-colors inline-block">
          {t('returnToShop')}
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return <div className="text-center py-32 text-zinc-500 font-mono text-sm">{t('cartEmpty')}</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-8 py-16 flex flex-col lg:flex-row gap-16">
      {/* Checkout Form */}
      <div className="w-full lg:w-3/5 space-y-8">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide">{t('checkoutTitle')}</h1>
          <p className="text-zinc-500 text-xs mt-1">{t('checkoutSubtitle')}</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-zinc-950 border border-zinc-900 rounded-xl p-8 space-y-6 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label htmlFor="checkout-name" className="block text-xs font-medium text-zinc-400">{t('fullName')} *</label>
              <input id="checkout-name" name="name" required minLength={2} maxLength={120} autoComplete="name" type="text" className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="checkout-phone" className="block text-xs font-medium text-zinc-400">{t('phone')} *</label>
              <input id="checkout-phone" name="phone" required minLength={9} maxLength={30} pattern="^\+?[0-9()\-\s.]+$" title={t('phonePatternHint')} autoComplete="tel" inputMode="tel" type="tel" placeholder="+212 600-000000" className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono invalid:[&:not(:placeholder-shown)]:border-red-500/50" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="checkout-address" className="block text-xs font-medium text-zinc-400">{t('deliveryAddress')} *</label>
              <input id="checkout-address" name="address" required minLength={8} maxLength={500} autoComplete="street-address" type="text" className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="checkout-city" className="block text-xs font-medium text-zinc-400">{t('city')} *</label>
              <input id="checkout-city" name="city" required minLength={2} maxLength={100} autoComplete="address-level2" type="text" className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="checkout-notes" className="block text-xs font-medium text-zinc-400">{t('optionalNotes')}</label>
            <textarea id="checkout-notes" name="notes" maxLength={1000} placeholder={t('orderNotesPlaceholder')} className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all h-24 resize-none" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}></textarea>
          </div>

          <div className="rounded-lg border border-[#cca43b]/20 bg-[#cca43b]/5 p-4 text-xs leading-relaxed text-zinc-300">
            <strong className="mb-1 block text-[#cca43b]">{t('paymentMethodTitle')}</strong>
            {t('codDesc')}
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>
          )}

          {amountViolation && !error && (
            <p role="alert" className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">{formatViolation(amountViolation)}</p>
          )}

          <div className="pt-4">
            <button disabled={isSubmitting || Boolean(amountViolation)} aria-busy={isSubmitting} type="submit" className="w-full bg-[#cca43b] hover:bg-[#cca43b]/90 text-black py-4 rounded-md uppercase tracking-wider text-xs font-bold transition-all disabled:cursor-not-allowed disabled:opacity-50 shadow-lg shadow-[#cca43b]/10 active:scale-[0.98]">
              {isSubmitting ? t('placingOrder') : t('placeOrder')}
            </button>
          </div>
        </form>
      </div>

      {/* Order Summary */}
      <div className="w-full lg:w-2/5">
        <div className="bg-zinc-950 p-8 border border-zinc-900 rounded-xl sticky top-10 space-y-6 shadow-xl">
          <h2 className="text-lg font-semibold text-white tracking-tight border-b border-zinc-900 pb-4">{t('orderSummary')}</h2>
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
            <span className="text-xs uppercase tracking-widest font-semibold text-zinc-400">{t('total')}</span>
            <span className="text-2xl font-bold text-[#cca43b] font-mono">{total} MAD</span>
          </div>
        </div>
      </div>
    </div>
  );
}
