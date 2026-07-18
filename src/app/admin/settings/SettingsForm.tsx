'use client';

import { useState } from 'react';
import { Loader2, Save, ShieldCheck } from 'lucide-react';
import { updateSecuritySettings } from './actions';

export default function SettingsForm({ loginEmail, recoveryEmail }: { loginEmail: string; recoveryEmail: string }) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true); setResult(null);
    const response = await updateSecuritySettings(new FormData(form));
    setResult(response);
    setPending(false);
    if (response.success) (form.elements.namedItem('currentPassword') as HTMLInputElement).value = '';
  }

  return (
    <form onSubmit={submit} className="admin-card max-w-2xl p-6 space-y-6">
      <div className="flex items-start gap-3 border-b border-[#1E1E1E] pb-5">
        <div className="admin-stat-icon bg-[rgba(201,168,76,0.12)]"><ShieldCheck className="h-5 w-5 text-[#C9A84C]" /></div>
        <div>
          <h2 className="text-sm font-semibold text-[#F2EDE4]">Admin security</h2>
          <p className="mt-1 text-xs text-[#5A5550]">The recovery code is sent only to the configured recovery address.</p>
        </div>
      </div>

      {result && <p role="status" className={`rounded-lg border p-3 text-xs ${result.success ? 'border-emerald-900/50 bg-emerald-950/20 text-emerald-400' : 'border-red-900/50 bg-red-950/30 text-red-400'}`}>{result.message}</p>}

      <div>
        <label className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Admin sign-in email</label>
        <input name="loginEmail" type="email" required defaultValue={loginEmail} autoComplete="email" className="admin-input w-full" />
      </div>
      <div>
        <label className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Password recovery email</label>
        <input name="recoveryEmail" type="email" required defaultValue={recoveryEmail} className="admin-input w-full" />
        <p className="mt-2 text-[10px] text-[#5A5550]">Temporary default: sobirjonovdilshodbek1@gmail.com</p>
      </div>
      <div>
        <label className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Current password to confirm</label>
        <input name="currentPassword" type="password" required autoComplete="current-password" className="admin-input w-full" />
      </div>
      <button disabled={pending} className="admin-btn-primary disabled:opacity-50">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save settings
      </button>
    </form>
  );
}
