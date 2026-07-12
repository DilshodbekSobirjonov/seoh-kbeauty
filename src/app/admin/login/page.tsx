'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login } from './actions';
import { KeyRound, Mail, AlertCircle, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await login(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else if (result.success) {
      router.push('/admin');
      router.refresh();
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6 bg-[#050505] relative overflow-hidden">
      {/* Background Decorative Glows */}
      <div className="absolute top-[10%] left-[10%] w-[300px] h-[300px] rounded-full bg-[#cca43b]/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[10%] w-[250px] h-[250px] rounded-full bg-amber-950/10 blur-[80px] pointer-events-none" />

      <div className="w-full max-w-md bg-neutral-950/80 backdrop-blur-md p-10 border border-[#cca43b]/20 hover:border-[#cca43b]/40 rounded-2xl shadow-2xl transition-all duration-300 relative z-10">
        
        {/* Shield Icon Accent */}
        <div className="mx-auto w-16 h-16 bg-[#cca43b]/10 border border-[#cca43b]/30 rounded-full flex items-center justify-center mb-6">
          <KeyRound className="h-7 w-7 text-[#cca43b] animate-pulse" />
        </div>

        <h1 className="text-3xl font-serif font-bold text-white text-center tracking-widest uppercase mb-1">
          SEOH
        </h1>
        <p className="text-[10px] font-mono tracking-[0.3em] text-[#cca43b] text-center uppercase mb-8 font-extrabold">
          Admin Portal
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-950/30 border border-red-900/50 rounded-xl flex items-start space-x-3 text-red-400 text-xs">
            <AlertCircle className="h-4.5 w-4.5 flex-shrink-0 mt-0.5" />
            <span className="leading-relaxed font-semibold">{error}</span>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-[10px] uppercase tracking-widest font-mono font-bold text-gray-400">
              <Mail className="h-3 w-3 text-[#cca43b]" />
              <span>Email Address</span>
            </label>
            <input 
              name="email" 
              type="email" 
              required 
              placeholder="admin@seoh.ma"
              className="w-full border border-neutral-800 bg-black/40 text-white rounded-xl p-3.5 text-sm placeholder-gray-600 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono" 
            />
          </div>
          
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-[10px] uppercase tracking-widest font-mono font-bold text-gray-400">
              <KeyRound className="h-3 w-3 text-[#cca43b]" />
              <span>Password</span>
            </label>
            <input 
              name="password" 
              type="password" 
              required 
              placeholder="••••••••••••"
              className="w-full border border-neutral-800 bg-black/40 text-white rounded-xl p-3.5 text-sm placeholder-gray-600 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono" 
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="cursor-pointer w-full bg-gradient-to-r from-[#cca43b] to-[#e5c56c] text-black py-4 rounded-xl uppercase tracking-widest font-mono font-bold text-xs hover:brightness-110 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-[#cca43b]/10 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Authenticate</span>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-neutral-900 flex items-center justify-center space-x-2 text-[10px] text-gray-500 font-mono">
          <span>Secure AES/HMAC Session</span>
        </div>
      </div>
    </div>
  );
}
