'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Loader2, MailCheck, Send } from 'lucide-react';
import { updateEmailDeliverySettings } from './actions';

type Result = { success: boolean; message: string };

export default function EmailDeliveryForm({
  configured,
  storedKey,
  source,
  fromEmail,
  recipient,
}: {
  configured: boolean;
  storedKey: boolean;
  source: string;
  fromEmail: string;
  recipient: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [removeResend, setRemoveResend] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const submittingRef = useRef(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    const form = event.currentTarget;
    setPending(true);
    setResult(null);
    try {
      const response = await updateEmailDeliverySettings(new FormData(form));
      setResult(response);
      if (response.success) {
        (form.elements.namedItem('apiKey') as HTMLInputElement).value = '';
        (form.elements.namedItem('currentPassword') as HTMLInputElement).value = '';
        setRemoveResend(false);
        router.refresh();
      }
    } catch {
      setResult({ success: false, message: 'Unable to contact the email configuration service. Try again.' });
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="admin-card space-y-6 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1E1E1E] pb-5">
        <div className="flex items-start gap-3">
          <div className="admin-stat-icon bg-sky-950/35"><Send className="h-5 w-5 text-sky-300" /></div>
          <div>
            <h2 className="text-sm font-semibold text-[#F2EDE4]">Email delivery with Resend</h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#5A5550]">Send password recovery codes and new contact notifications to the configured Gmail inbox.</p>
          </div>
        </div>
        <span className={`admin-badge ${configured ? 'admin-badge-delivered' : 'admin-badge-cancelled'}`}>
          {configured ? `Active · ${source}` : 'Not configured'}
        </span>
      </div>

      {result && (
        <p role={result.success ? 'status' : 'alert'} aria-live="polite" className={`rounded-lg border p-3 text-xs ${result.success ? 'border-emerald-900/50 bg-emerald-950/20 text-emerald-400' : 'border-red-900/50 bg-red-950/30 text-red-400'}`}>
          {result.message}
        </p>
      )}

      <div className="rounded-lg border border-sky-900/30 bg-sky-950/15 p-4 text-[11px] leading-relaxed text-sky-200/70">
        <p className="flex items-center gap-2 font-semibold text-sky-200"><MailCheck className="h-4 w-4" />A real test email is required before saving.</p>
        <p className="mt-2">Resend must have a verified domain, and the sender below must belong to that domain. The test is sent to <span className="font-mono text-sky-100">{recipient}</span>.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="resend-api-key" className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Resend API key</label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A5550]" />
            <input
              id="resend-api-key"
              name="apiKey"
              type="password"
              autoComplete="new-password"
              spellCheck={false}
              disabled={removeResend}
              placeholder={configured ? 'Saved securely — enter a new key to replace it' : 're_xxxxxxxxxxxxxxxxxxxx'}
              className="admin-input w-full pl-10"
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-[#5A5550]">Leave blank to keep the current key. Saved keys are encrypted and never shown again.</p>
        </div>

        <div>
          <label htmlFor="resend-from-email" className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Verified sender email</label>
          <input
            id="resend-from-email"
            name="fromEmail"
            type="email"
            required={!removeResend}
            disabled={removeResend}
            defaultValue={fromEmail}
            placeholder="notifications@send.yourdomain.com"
            autoComplete="email"
            className="admin-input w-full"
          />
          <p className="mt-2 text-[10px] leading-relaxed text-[#5A5550]">Use an address from the domain you verified in Resend, not a Gmail address.</p>
        </div>
      </div>

      {storedKey && (
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-red-950/60 bg-red-950/10 p-4">
          <input name="removeResend" type="checkbox" checked={removeResend} onChange={(event) => setRemoveResend(event.target.checked)} className="mt-0.5 accent-red-500" />
          <span>
            <span className="block text-xs font-semibold text-red-300">Remove the saved Resend key</span>
            <span className="mt-1 block text-[10px] leading-relaxed text-red-300/55">Email delivery will fall back to Railway environment variables or Gmail SMTP.</span>
          </span>
        </label>
      )}

      <div>
        <label htmlFor="email-settings-password" className="mb-2 block text-[10px] font-mono uppercase tracking-widest text-[#9A9590]">Current password to confirm</label>
        <input id="email-settings-password" name="currentPassword" type="password" required autoComplete="current-password" className="admin-input w-full" />
      </div>

      <button type="submit" disabled={pending} className="admin-btn-primary disabled:opacity-50" aria-busy={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : removeResend ? <KeyRound className="h-4 w-4" /> : <Send className="h-4 w-4" />}
        {pending ? 'Checking email delivery…' : removeResend ? 'Remove saved Resend settings' : 'Save and send test email'}
      </button>
    </form>
  );
}
