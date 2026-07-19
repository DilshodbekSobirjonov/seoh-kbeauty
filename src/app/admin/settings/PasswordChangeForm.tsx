'use client';

import { useRef, useState } from 'react';
import { Check, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { changeAdminPassword } from './actions';

const passwordRequirements = [
  'At least 12 characters',
  'Uppercase and lowercase letters',
  'At least one number',
  'At least one symbol',
] as const;

export default function PasswordChangeForm() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const submittingRef = useRef(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    const form = event.currentTarget;
    setPending(true);
    setResult(null);
    try {
      const response = await changeAdminPassword(new FormData(form));
      setResult(response);
      if (response.success) form.reset();
    } catch {
      setResult({ success: false, message: 'Unable to change the password. Please try again.' });
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="admin-card space-y-6 p-6">
      <div className="flex items-start gap-3 border-b border-[#1E1E1E] pb-5">
        <div className="admin-stat-icon bg-[rgba(99,102,241,0.12)]"><KeyRound className="h-5 w-5 text-indigo-300" /></div>
        <div>
          <h2 className="text-sm font-semibold text-[#F2EDE4]">Password and sessions</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5A5550]">Changing your password keeps this device signed in and revokes every other admin session.</p>
        </div>
      </div>

      {result && (
        <p role={result.success ? 'status' : 'alert'} aria-live="polite" className={`rounded-lg border p-3 text-xs ${result.success ? 'border-emerald-900/50 bg-emerald-950/20 text-emerald-400' : 'border-red-900/50 bg-red-950/30 text-red-400'}`}>
          {result.message}
        </p>
      )}

      <div>
        <label htmlFor="password-current" className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Current password</label>
        <input id="password-current" name="currentPassword" type="password" required maxLength={128} autoComplete="current-password" className="admin-input w-full" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="password-new" className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">New password</label>
          <input id="password-new" name="newPassword" type="password" required minLength={12} maxLength={128} autoComplete="new-password" aria-describedby="password-requirements" className="admin-input w-full" />
        </div>
        <div>
          <label htmlFor="password-confirm" className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Confirm new password</label>
          <input id="password-confirm" name="confirmPassword" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className="admin-input w-full" />
        </div>
      </div>

      <div id="password-requirements" className="grid gap-2 rounded-xl border border-[#1E1E1E] bg-black/20 p-4 sm:grid-cols-2">
        {passwordRequirements.map((requirement) => (
          <span key={requirement} className="flex items-center gap-2 text-[10px] text-[#77716B]">
            <Check className="h-3.5 w-3.5 text-[#C9A84C]" />{requirement}
          </span>
        ))}
      </div>

      <button disabled={pending} className="admin-btn-primary disabled:opacity-50">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
        {pending ? 'Updating password…' : 'Change password'}
      </button>
    </form>
  );
}
