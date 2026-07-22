'use client';
import { useState } from 'react';
import { useCart } from '@/components/CartContext';
import { Link } from '@/i18n/routing';
import { useLocale, useTranslations } from 'next-intl';
import { getOrderLimitViolation } from '@/lib/order-limits';

import { Plus, Minus, Trash2 } from 'lucide-react';

function QuantityInput({ defaultValue, max, onCommit, ariaLabel }: { defaultValue: number; max: number; onCommit: (value: number) => void; ariaLabel?: string }) {
  const [val, setVal] = useState(defaultValue);

  const handleDecrease = () => {
    if (val > 1) {
      const next = val - 1;
      setVal(next);
      onCommit(next);
    }
  };

  const handleIncrease = () => {
    if (val < max) {
      const next = val + 1;
      setVal(next);
      onCommit(next);
    }
  };

  return (
    <div className="flex items-center bg-[#161616] border border-[#262626] rounded-xl p-1 shadow-inner" aria-label={ariaLabel}>
      <button
        type="button"
        onClick={handleDecrease}
        disabled={val <= 1}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#262626] active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>

      <span className="w-9 text-center font-mono text-sm font-bold text-[#F2EDE4] select-none">
        {val}
      </span>

      <button
        type="button"
        onClick={handleIncrease}
        disabled={val >= max}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9A9590] hover:text-[#F2EDE4] hover:bg-[#262626] active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        aria-label="Increase quantity"
        title={val >= max ? "Max stock reached" : "Increase quantity"}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, total, orderLimits } = useCart();
  const t = useTranslations('Index');
  const locale = useLocale();
  const violation = getOrderLimitViolation(total, orderLimits);
  const formatAmount = (amount: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(amount);
  const limitMessage = violation?.code === 'ORDER_BELOW_MINIMUM'
    ? t('orderBelowMinimum', { limit: formatAmount(violation.limit), difference: formatAmount(violation.difference) })
    : violation?.code === 'ORDER_ABOVE_MAXIMUM'
      ? t('orderAboveMaximum', { limit: formatAmount(violation.limit), difference: formatAmount(violation.difference) })
      : null;

  return (
    <div className="max-w-4xl mx-auto px-8 py-16">
      <h1 className="text-3xl font-serif text-white mb-10 border-b border-zinc-900 pb-4">{t('cartTitle')}</h1>
      
      {items.length === 0 ? (
        <div className="text-center py-20 space-y-6">
          <p className="text-zinc-500 text-xl mb-6">{t('cartEmpty')}</p>
          <Link href="/shop" className="bg-[#cca43b] hover:bg-[#cca43b]/90 text-black px-8 py-3.5 rounded-md uppercase tracking-wider text-xs font-semibold transition-all inline-block shadow-lg shadow-[#cca43b]/10">
            {t('continueShopping')}
          </Link>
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
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-600 font-mono">{t('noImage')}</div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-zinc-100 text-base truncate">{item.name}</h3>
                  <p className="text-[#cca43b] font-mono text-sm mt-1">{item.price} MAD</p>
                </div>
                <div className="flex items-center gap-4">
                  <QuantityInput
                    key={`${item.id}-${item.quantity}`}
                    defaultValue={item.quantity}
                    max={Math.min(item.stock ?? 20, 20)}
                    onCommit={(value) => updateQuantity(item.id, value)}
                    ariaLabel={`${t('quantity')}: ${item.name}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-200"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline uppercase tracking-wider">{t('remove')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4">
            <div className="w-full md:w-1/2 bg-zinc-950 p-8 border border-zinc-900 rounded-xl space-y-6 shadow-xl">
              <div className="flex justify-between items-center">
                <span className="uppercase tracking-widest text-xs font-semibold text-zinc-400">{t('subtotal')}</span>
                <span className="font-mono text-xl text-[#cca43b] font-bold">{total} MAD</span>
              </div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wide leading-relaxed">{t('shippingCalculated')}</p>
              <p className="text-[10px] text-zinc-500 leading-relaxed">{t('orderAllowedRange', { minimum: formatAmount(orderLimits.minimumOrderAmount), maximum: formatAmount(orderLimits.maximumOrderAmount) })}</p>
              {limitMessage && <p role="alert" className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">{limitMessage}</p>}
              {violation ? (
                <span aria-disabled="true" className="block w-full cursor-not-allowed rounded-md bg-zinc-800 py-4 text-center text-xs font-bold uppercase tracking-wider text-zinc-500">
                  {t('checkoutBtn')}
                </span>
              ) : (
                <Link href="/checkout" className="block w-full bg-[#cca43b] hover:bg-[#cca43b]/90 text-black text-center py-4 rounded-md uppercase tracking-wider text-xs font-bold transition-all shadow-lg shadow-[#cca43b]/10 active:scale-[0.98]">
                  {t('checkoutBtn')}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
