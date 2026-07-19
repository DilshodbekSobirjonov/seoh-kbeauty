'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { KeyRound, Loader2, Mail } from 'lucide-react';
import { requestResetCode, resetPasswordWithCode } from './actions';

export default function RecoveryForm({
  signedIn,
  maskedRecoveryEmail,
}: {
  signedIn: boolean;
  maskedRecoveryEmail: string | null;
}) {
  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const requestKeyRef = useRef(crypto.randomUUID());
  const submittingRef = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => setCooldown((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function requestCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    const form = event.currentTarget;
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const formData = new FormData(form);
      formData.set('requestKey', requestKeyRef.current);
      const result = await requestResetCode(formData);
      if (result.success) {
        setMessage(result.message);
        if (result.advance) {
          setStep('verify');
          setCooldown(result.retryAfterSeconds ?? 60);
        }
      } else {
        setError(result.message);
        if (result.retryAfterSeconds) setCooldown(result.retryAfterSeconds);
      }
    } catch {
      setError('Unable to contact the recovery service. Check your connection and try again.');
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  async function resetPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    const form = event.currentTarget;
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const result = await resetPasswordWithCode(new FormData(form));
      if (!result.success) setError(result.message);
    } catch {
      setError('Unable to reset the password. Check your connection and try again.');
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  function requestAnotherCode() {
    if (cooldown > 0) return;
    requestKeyRef.current = crypto.randomUUID();
    setMessage(null);
    setError(null);
    setStep('request');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#cca43b]/20 bg-neutral-950 p-8 sm:p-10 shadow-2xl">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#cca43b]/30 bg-[#cca43b]/10">
          <KeyRound className="h-6 w-6 text-[#cca43b]" />
        </div>
        <h1 className="text-center font-serif text-2xl font-bold text-white">Recover admin access</h1>
        <p className="mt-2 text-center text-xs leading-relaxed text-zinc-500">
          {signedIn
            ? 'A six-digit code will be sent only to the recovery address configured in Settings.'
            : 'Enter the configured recovery address. For security, this page cannot confirm whether an address belongs to the admin account.'}
          {' '}Completing recovery signs out all existing admin sessions.
        </p>

        {error && <p role="alert" aria-live="assertive" className="mt-6 rounded-lg border border-red-900/50 bg-red-950/30 p-3 text-xs text-red-400">{error}</p>}
        {message && <p role="status" aria-live="polite" className="mt-6 rounded-lg border border-emerald-900/50 bg-emerald-950/20 p-3 text-xs text-emerald-400">{message}</p>}

        {step === 'request' && (
          <form onSubmit={requestCode} className="mt-7 space-y-4" aria-busy={pending}>
            {signedIn ? (
              <div className="rounded-xl border border-zinc-800 bg-black/25 p-4">
                <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Configured recovery address</p>
                <p className="mt-2 text-sm font-semibold text-zinc-200">{maskedRecoveryEmail || 'Configured address'}</p>
              </div>
            ) : (
              <>
                <label htmlFor="recovery-email" className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400">Recovery email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-4 w-4 text-[#cca43b]" />
                  <input id="recovery-email" name="email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="admin-input w-full pl-10" style={{ paddingLeft: '2.5rem' }} />
                </div>
              </>
            )}
            <SubmitButton pending={pending} disabled={cooldown > 0} label={cooldown > 0 ? `Try again in ${cooldown}s` : 'Send verification code'} />
          </form>
        )}

        {step === 'verify' && (
          <form onSubmit={resetPassword} className="mt-7 space-y-4" aria-busy={pending}>
            {!signedIn && <input type="hidden" name="email" value={email} />}
            <div>
              <label htmlFor="recovery-code" className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-2">Six-digit code</label>
              <input id="recovery-code" name="code" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" maxLength={6} className="admin-input w-full text-center text-xl tracking-[0.5em]" />
              <p className="mt-2 text-[10px] leading-relaxed text-zinc-600">The code expires in 10 minutes. Check the inbox and spam folder.</p>
            </div>
            <div>
              <label htmlFor="new-password" className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-2">New password</label>
              <input id="new-password" name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} className="admin-input w-full" />
              <p className="mt-2 text-[10px] text-zinc-600">12+ characters with upper/lowercase, number, and symbol.</p>
            </div>
            <div>
              <label htmlFor="confirm-password" className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-2">Confirm password</label>
              <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={128} className="admin-input w-full" />
            </div>
            <SubmitButton pending={pending} label="Reset password" />
            <button type="button" disabled={cooldown > 0 || pending} onClick={requestAnotherCode} className="w-full text-xs text-zinc-500 hover:text-[#cca43b] disabled:cursor-not-allowed disabled:opacity-50">
              {cooldown > 0 ? `Request another code in ${cooldown}s` : 'Request another code'}
            </button>
          </form>
        )}

        <div className="mt-7 flex items-center justify-center gap-4 text-xs">
          {signedIn && <><Link href="/admin/settings" className="text-zinc-500 hover:text-[#cca43b]">Back to settings</Link><span className="text-zinc-800">•</span></>}
          <Link href="/admin/login" className="text-zinc-500 hover:text-[#cca43b]">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}

function SubmitButton({ pending, label, disabled = false }: { pending: boolean; label: string; disabled?: boolean }) {
  return (
    <button type="submit" disabled={pending || disabled} className="admin-btn-primary flex w-full justify-center py-3 disabled:opacity-50">
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}{label}
    </button>
  );
}
