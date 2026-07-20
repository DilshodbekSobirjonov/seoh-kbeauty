'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, KeyRound, Loader2, Mail } from 'lucide-react';
import { login } from './actions';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const passwordWasReset = searchParams.get('reset') === 'success';
  const submittingRef = useRef(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    const form = event.currentTarget;
    setError(null);
    setLoading(true);
    try {
      const result = await login(new FormData(form));
      if (result.error) {
        setError(result.error);
      } else if (result.success) {
        router.push('/admin');
        router.refresh();
      }
    } catch {
      setError('Unable to contact the sign-in service. Check your connection and try again.');
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] p-6">
      <div className="pointer-events-none absolute left-[10%] top-[15%] h-[350px] w-[350px] rounded-full bg-[#cca43b]/4 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-[15%] right-[10%] h-[280px] w-[280px] rounded-full bg-amber-950/8 blur-[100px]" />

      <div className="relative z-10 w-full max-w-[420px] rounded-2xl border border-[#1E1E1E] bg-[#0E0E0E] p-8 shadow-[0_24px_80px_-12px_rgba(0,0,0,0.8)] transition-all duration-500 hover:border-[rgba(201,168,76,0.25)] sm:p-10">
        <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(201,168,76,0.25)] bg-[rgba(201,168,76,0.08)]">
          <KeyRound className="h-6 w-6 text-[#C9A84C]" />
        </div>

        <h1 className="mb-1 text-center text-2xl font-bold tracking-wide text-[#F2EDE4]">SEOH</h1>
        <p className="mb-8 text-center text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-[#C9A84C]">Admin Portal</p>

        {error && (
          <div role="alert" className="mb-6 flex items-start space-x-3 rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-xs text-red-400">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="font-semibold leading-relaxed">{error}</span>
          </div>
        )}
        {passwordWasReset && !error && (
          <p role="status" className="mb-6 rounded-xl border border-emerald-900/50 bg-emerald-950/30 p-4 text-xs font-semibold text-emerald-400">
            Password updated. Sign in with your new password.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" aria-busy={loading}>
          <div className="space-y-2">
            <label htmlFor="admin-email" className="flex items-center space-x-2 text-[11px] font-medium text-[#9A9590]">
              <Mail className="h-3 w-3 text-[#C9A84C]" />
              <span>Email address</span>
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              placeholder="admin@example.com"
              className="admin-input"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="admin-password" className="flex items-center space-x-2 text-[11px] font-medium text-[#9A9590]">
                <KeyRound className="h-3 w-3 text-[#C9A84C]" />
                <span>Password</span>
              </label>
              <Link href="/admin/forgot-password" className="text-[11px] text-[#C9A84C] hover:text-[#E8C96A] transition-colors">Forgot?</Link>
            </div>
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              className="admin-input"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="admin-btn-primary w-full justify-center py-3.5 text-[13px] rounded-xl"
            >
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /><span>Authenticating...</span></> : <span>Sign In</span>}
            </button>
          </div>
        </form>

        <div className="mt-8 flex items-center justify-center border-t border-[var(--black-border)] pt-5 text-[10px] text-[#3A3A38]">
          <span>Secure HTTP-only session</span>
        </div>
      </div>
    </div>
  );
}
