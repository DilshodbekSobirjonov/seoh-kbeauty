'use client';

import { useRef, useState } from 'react';
import { Loader2, Save, ShoppingCart } from 'lucide-react';
import { updateOrderLimits } from './actions';

export default function OrderLimitsForm({
  minimumOrderAmount,
  maximumOrderAmount,
}: {
  minimumOrderAmount: number;
  maximumOrderAmount: number;
}) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const submittingRef = useRef(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setPending(true);
    setResult(null);
    try {
      setResult(await updateOrderLimits(new FormData(event.currentTarget)));
    } catch {
      setResult({ success: false, message: 'Unable to update order limits. Please try again.' });
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="admin-card space-y-6 p-6">
      <div className="flex items-start gap-3 border-b border-[#1E1E1E] pb-5">
        <div className="admin-stat-icon bg-[rgba(201,168,76,0.12)]"><ShoppingCart className="h-5 w-5 text-[#C9A84C]" /></div>
        <div>
          <h2 className="text-sm font-semibold text-[#F2EDE4]">Order amount limits</h2>
          <p className="mt-1 text-xs text-[#5A5550]">Customers can place orders only when the product subtotal is within this range.</p>
        </div>
      </div>

      {result && <p role={result.success ? 'status' : 'alert'} aria-live="polite" className={`rounded-lg border p-3 text-xs ${result.success ? 'border-emerald-900/50 bg-emerald-950/20 text-emerald-400' : 'border-red-900/50 bg-red-950/30 text-red-400'}`}>{result.message}</p>}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="minimum-order-amount" className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Minimum order (MAD)</label>
          <input id="minimum-order-amount" name="minimumOrderAmount" type="number" required min="0.01" max="1000000" step="0.01" defaultValue={minimumOrderAmount} inputMode="decimal" className="admin-input w-full" />
        </div>
        <div>
          <label htmlFor="maximum-order-amount" className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Maximum order (MAD)</label>
          <input id="maximum-order-amount" name="maximumOrderAmount" type="number" required min="0.01" max="1000000" step="0.01" defaultValue={maximumOrderAmount} inputMode="decimal" className="admin-input w-full" />
        </div>
      </div>

      <p className="text-[10px] leading-relaxed text-[#5A5550]">Limits apply to the product subtotal. The server recalculates current product prices before accepting every order.</p>

      <button disabled={pending} className="admin-btn-primary disabled:opacity-50">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save order limits
      </button>
    </form>
  );
}
