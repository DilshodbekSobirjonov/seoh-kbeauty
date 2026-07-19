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
      <div className="pointer-events-none absolute left-[10%] top-[10%] h-[300px] w-[300px] rounded-full bg-[#cca43b]/5 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-[10%] right-[10%] h-[250px] w-[250px] rounded-full bg-amber-950/10 blur-[80px]" />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#cca43b]/20 bg-neutral-950/80 p-8 shadow-2xl backdrop-blur-md transition-colors duration-300 hover:border-[#cca43b]/40 sm:p-10">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#cca43b]/30 bg-[#cca43b]/10">
          <KeyRound className="h-7 w-7 text-[#cca43b]" />
        </div>

        <h1 className="mb-1 text-center font-serif text-3xl font-bold uppercase tracking-widest text-white">SEOH</h1>
        <p className="mb-8 text-center font-mono text-[10px] font-extrabold uppercase tracking-[0.3em] text-[#cca43b]">Admin Portal</p>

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

        <form onSubmit={handleSubmit} className="space-y-6" aria-busy={loading}>
          <div className="space-y-2">
            <label htmlFor="admin-email" className="flex items-center space-x-2 font-mono text-[10px] font-bold uppercase tracking-widest text-gray-400">
              <Mail className="h-3 w-3 text-[#cca43b]" />
              <span>Email address</span>
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              placeholder="sobirjonovdilshodbek1@gmail.com"
              className="w-full rounded-xl border border-neutral-800 bg-black/40 p-3.5 font-mono text-sm text-white placeholder-gray-600 transition-all focus:border-[#cca43b] focus:outline-none focus:ring-1 focus:ring-[#cca43b]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="admin-password" className="flex items-center space-x-2 font-mono text-[10px] font-bold uppercase tracking-widest text-gray-400">
                <KeyRound className="h-3 w-3 text-[#cca43b]" />
                <span>Password</span>
              </label>
              <Link href="/admin/forgot-password" className="text-[10px] text-[#cca43b] hover:text-[#e5c56c]">Forgot password?</Link>
            </div>
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-neutral-800 bg-black/40 p-3.5 font-mono text-sm text-white placeholder-gray-600 transition-all focus:border-[#cca43b] focus:outline-none focus:ring-1 focus:ring-[#cca43b]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full cursor-pointer items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-[#cca43b] to-[#e5c56c] py-4 font-mono text-xs font-bold uppercase tracking-widest text-black shadow-lg shadow-[#cca43b]/10 transition-all duration-200 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /><span>Authenticating...</span></> : <span>Authenticate</span>}
          </button>
        </form>

        <div className="mt-8 flex items-center justify-center space-x-2 border-t border-neutral-900 pt-6 font-mono text-[10px] text-gray-500">
          <span>Signed, HTTP-only admin session</span>
        </div>
      </div>
    </div>
  );
}
