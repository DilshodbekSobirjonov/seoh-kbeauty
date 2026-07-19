'use client';

import { useRef, useState } from 'react';
import { Loader2, Megaphone, Save } from 'lucide-react';
import type { AnnouncementSettings } from '@/lib/announcement';
import { updateAnnouncement } from './actions';

const fields = [
  { name: 'announcementEn', label: 'English', direction: 'ltr' },
  { name: 'announcementFr', label: 'French', direction: 'ltr' },
  { name: 'announcementAr', label: 'Arabic', direction: 'rtl' },
] as const;

export default function AnnouncementForm({ announcements }: { announcements: AnnouncementSettings }) {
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
      setResult(await updateAnnouncement(new FormData(event.currentTarget)));
    } catch {
      setResult({ success: false, message: 'Unable to update the announcement. Please try again.' });
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="admin-card space-y-6 p-6">
      <div className="flex items-start gap-3 border-b border-[#1E1E1E] pb-5">
        <div className="admin-stat-icon bg-[rgba(201,168,76,0.12)]"><Megaphone className="h-5 w-5 text-[#C9A84C]" /></div>
        <div>
          <h2 className="text-sm font-semibold text-[#F2EDE4]">Announcement bar</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5A5550]">Edit the gold message above the storefront navigation for each language.</p>
        </div>
      </div>

      {result && <p role={result.success ? 'status' : 'alert'} aria-live="polite" className={`rounded-lg border p-3 text-xs ${result.success ? 'border-emerald-900/50 bg-emerald-950/20 text-emerald-400' : 'border-red-900/50 bg-red-950/30 text-red-400'}`}>{result.message}</p>}

      <div className="space-y-5">
        {fields.map(({ name, label, ...field }) => (
          <div key={name}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label htmlFor={name} className="text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">{label} announcement</label>
              <span className="text-[9px] font-mono text-[#4A4642]">Maximum 180 characters</span>
            </div>
            <textarea id={name} name={name} required rows={2} maxLength={180} dir={field.direction} defaultValue={announcements[name]} className="admin-input min-h-20 w-full resize-y leading-relaxed" />
          </div>
        ))}
      </div>

      <p className="text-[10px] leading-relaxed text-[#5A5550]">Text is displayed as plain content and safely escaped. Keep the message short so it remains easy to scan on mobile.</p>

      <button disabled={pending} className="admin-btn-primary disabled:opacity-50">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save announcement
      </button>
    </form>
  );
}
