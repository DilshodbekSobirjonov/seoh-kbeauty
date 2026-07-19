'use client';

import { useRef, useState } from 'react';
import { Loader2, Save, Share2 } from 'lucide-react';
import type { SocialLinks } from '@/lib/social-links';
import { updateSocialLinks } from './actions';

const fields = [
  { name: 'instagramUrl', label: 'Instagram', placeholder: 'https://instagram.com/your-profile' },
  { name: 'facebookUrl', label: 'Facebook', placeholder: 'https://facebook.com/your-page' },
  { name: 'tiktokUrl', label: 'TikTok', placeholder: 'https://tiktok.com/@your-profile' },
  { name: 'youtubeUrl', label: 'YouTube', placeholder: 'https://youtube.com/@your-channel' },
  { name: 'whatsappUrl', label: 'WhatsApp', placeholder: 'https://wa.me/212600000000' },
] as const;

export default function SocialLinksForm({ socialLinks }: { socialLinks: SocialLinks }) {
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
      setResult(await updateSocialLinks(new FormData(event.currentTarget)));
    } catch {
      setResult({ success: false, message: 'Unable to update social links. Please try again.' });
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="admin-card space-y-6 p-6">
      <div className="flex items-start gap-3 border-b border-[#1E1E1E] pb-5">
        <div className="admin-stat-icon bg-[rgba(201,168,76,0.12)]"><Share2 className="h-5 w-5 text-[#C9A84C]" /></div>
        <div>
          <h2 className="text-sm font-semibold text-[#F2EDE4]">Footer social links</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5A5550]">Add the official profiles shown in the storefront footer. Leave a field blank to hide that platform.</p>
        </div>
      </div>

      {result && <p role={result.success ? 'status' : 'alert'} aria-live="polite" className={`rounded-lg border p-3 text-xs ${result.success ? 'border-emerald-900/50 bg-emerald-950/20 text-emerald-400' : 'border-red-900/50 bg-red-950/30 text-red-400'}`}>{result.message}</p>}

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map(({ name, label, placeholder }) => (
          <div key={name} className={name === 'whatsappUrl' ? 'sm:col-span-2' : undefined}>
            <label htmlFor={name} className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">{label} profile link</label>
            <input id={name} name={name} type="url" inputMode="url" autoComplete="url" defaultValue={socialLinks[name] ?? ''} placeholder={placeholder} maxLength={2048} className="admin-input w-full" />
          </div>
        ))}
      </div>

      <p className="text-[10px] leading-relaxed text-[#5A5550]">Only secure links to the selected social platform are accepted. Changes appear in every language.</p>

      <button disabled={pending} className="admin-btn-primary disabled:opacity-50">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save social links
      </button>
    </form>
  );
}
