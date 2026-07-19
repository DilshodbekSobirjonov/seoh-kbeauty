'use client';

import { useRef, useState } from 'react';
import { Loader2, Save, UserRoundCog } from 'lucide-react';
import { updateSecuritySettings } from './actions';

export default function SettingsForm({ loginEmail, recoveryEmail }: { loginEmail: string; recoveryEmail: string }) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const submittingRef = useRef(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    const form = event.currentTarget;
    setPending(true); setResult(null);
    try {
      const response = await updateSecuritySettings(new FormData(form));
      setResult(response);
      if (response.success) (form.elements.namedItem('currentPassword') as HTMLInputElement).value = '';
    } catch {
      setResult({ success: false, message: 'Unable to update account settings. Please try again.' });
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="admin-card space-y-6 p-6">
      <div className="flex items-start gap-3 border-b border-[#1E1E1E] pb-5">
        <div className="admin-stat-icon bg-[rgba(201,168,76,0.12)]"><UserRoundCog className="h-5 w-5 text-[#C9A84C]" /></div>
        <div>
          <h2 className="text-sm font-semibold text-[#F2EDE4]">Account identity</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5A5550]">Manage the sign-in address and the separate email used for secure account recovery.</p>
        </div>
      </div>

      {result && <p role={result.success ? 'status' : 'alert'} aria-live="polite" className={`rounded-lg border p-3 text-xs ${result.success ? 'border-emerald-900/50 bg-emerald-950/20 text-emerald-400' : 'border-red-900/50 bg-red-950/30 text-red-400'}`}>{result.message}</p>}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
        <label className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Admin sign-in email</label>
        <input name="loginEmail" type="email" required defaultValue={loginEmail} autoComplete="email" className="admin-input w-full" />
        </div>
        <div>
        <label className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Password recovery email</label>
        <input name="recoveryEmail" type="email" required defaultValue={recoveryEmail} autoComplete="email" className="admin-input w-full" />
        <p className="mt-2 text-[10px] leading-relaxed text-[#5A5550]">One-time reset codes are sent only to this address.</p>
        </div>
      </div>
      <div>
        <label className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Current password to confirm</label>
        <input name="currentPassword" type="password" required autoComplete="current-password" className="admin-input w-full" />
      </div>
      <button disabled={pending} className="admin-btn-primary disabled:opacity-50">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save account settings
      </button>
    </form>
  );
}
