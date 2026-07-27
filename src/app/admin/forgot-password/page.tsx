'use client';

import { useState } from 'react';
import Link from 'next/link';
import { KeyRound, Loader2, Mail } from 'lucide-react';
import { requestResetCode, resetPasswordWithCode } from './actions';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function requestCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true); setError(null); setMessage(null);
    const result = await requestResetCode(new FormData(event.currentTarget));
    setPending(false);
    if (result.success) { setMessage(result.message); setStep('verify'); }
    else setError(result.message);
  }

  async function resetPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true); setError(null); setMessage(null);
    const result = await resetPasswordWithCode(new FormData(event.currentTarget));
    setPending(false);
    setError(result.message);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#cca43b]/20 bg-neutral-950 p-8 sm:p-10 shadow-2xl">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#cca43b]/30 bg-[#cca43b]/10">
          <KeyRound className="h-6 w-6 text-[#cca43b]" />
        </div>
        <h1 className="text-center font-serif text-2xl font-bold text-white">Recover admin access</h1>
        <p className="mt-2 text-center text-xs leading-relaxed text-zinc-500">A six-digit code will be sent to the recovery email configured in Settings. Completing recovery signs out all existing admin sessions.</p>

        {error && <p role="alert" className="mt-6 rounded-lg border border-red-900/50 bg-red-950/30 p-3 text-xs text-red-400">{error}</p>}
        {message && <p className="mt-6 rounded-lg border border-emerald-900/50 bg-emerald-950/20 p-3 text-xs text-emerald-400">{message}</p>}

        {step === 'request' && (
          <form onSubmit={requestCode} className="mt-7 space-y-4">
            <label htmlFor="recovery-email" className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400">Recovery email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 h-4 w-4 text-[#cca43b]" />
              <input id="recovery-email" name="email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="admin-input w-full pl-10" />
            </div>
            <SubmitButton pending={pending} label="Send verification code" />
          </form>
        )}

        {step === 'verify' && (
          <form onSubmit={resetPassword} className="mt-7 space-y-4">
            <input type="hidden" name="email" value={email} />
            <div>
              <label htmlFor="recovery-code" className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-2">Six-digit code</label>
              <input id="recovery-code" name="code" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" maxLength={6} className="admin-input w-full text-center text-xl tracking-[0.5em]" />
            </div>
            <div>
              <label htmlFor="new-password" className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-2">New password</label>
              <input id="new-password" name="password" type="password" autoComplete="new-password" required minLength={12} className="admin-input w-full" />
              <p className="mt-2 text-[10px] text-zinc-600">12+ characters with upper/lowercase, number, and symbol.</p>
            </div>
            <div>
              <label htmlFor="confirm-password" className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-2">Confirm password</label>
              <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} className="admin-input w-full" />
            </div>
            <SubmitButton pending={pending} label="Reset password" />
            <button type="button" onClick={() => setStep('request')} className="w-full text-xs text-zinc-500 hover:text-[#cca43b]">Request another code</button>
          </form>
        )}

        <div className="mt-7 flex items-center justify-center gap-4 text-xs">
          <Link href="/admin/settings" className="text-zinc-500 hover:text-[#cca43b]">Back to settings</Link>
          <span className="text-zinc-800">•</span>
          <Link href="/admin/login" className="text-zinc-500 hover:text-[#cca43b]">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}

function SubmitButton({ pending, label }: { pending: boolean; label: string }) {
  return (
    <button disabled={pending} className="admin-btn-primary flex w-full justify-center py-3 disabled:opacity-50">
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}{label}
    </button>
  );
}
