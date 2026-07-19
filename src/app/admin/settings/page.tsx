import Link from 'next/link';
import { CheckCircle2, Clock3, KeyRound, LockKeyhole, MailCheck, ShieldCheck } from 'lucide-react';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import SettingsForm from './SettingsForm';
import OrderLimitsForm from './OrderLimitsForm';
import PasswordChangeForm from './PasswordChangeForm';
import SocialLinksForm from './SocialLinksForm';
import AnnouncementForm from './AnnouncementForm';
import { DEFAULT_ANNOUNCEMENTS } from '@/lib/announcement';
import EmailDeliveryForm from './EmailDeliveryForm';

function maskEmail(email: string) {
  const [local, domain] = email.split('@');
  if (!local || !domain) return 'Configured';
  return `${local.slice(0, 2)}${'*'.repeat(Math.max(2, Math.min(6, local.length - 2)))}@${domain}`;
}

export default async function AdminSettingsPage() {
  const admin = await requireAuth();
  const settings = await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default', adminRecoveryEmail: 'sobirjonovdilshodbek1@gmail.com' },
  });
  const resendFromEmail = settings.resendFromEmail || process.env.RESEND_FROM_EMAIL?.trim().toLowerCase() || '';
  const hasStoredResendKey = Boolean(settings.resendApiKeyEncrypted);
  const hasEnvironmentResendKey = Boolean(process.env.RESEND_API_KEY);
  const resendConfigured = Boolean((hasStoredResendKey || hasEnvironmentResendKey) && resendFromEmail);
  const resendSource = hasStoredResendKey ? 'Admin settings' : hasEnvironmentResendKey ? 'Railway' : 'Unavailable';

  return (
    <div className="mx-auto max-w-6xl space-y-6 lg:space-y-8">
      <div className="border-b border-[#1E1E1E] pb-5">
        <div className="flex items-center gap-3">
          <div className="admin-stat-icon bg-[rgba(201,168,76,0.12)]"><ShieldCheck className="h-5 w-5 text-[#C9A84C]" /></div>
          <div>
            <h1 className="text-xl font-semibold text-[#F2EDE4] lg:text-2xl">System settings</h1>
            <p className="mt-1 text-xs font-mono text-[#5A5550]">Account security, recovery, sessions, and store controls</p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Account status', value: 'Active', detail: 'Authenticated administrator', icon: CheckCircle2, color: 'text-emerald-400', background: 'bg-emerald-950/25' },
          { label: 'Recovery email', value: maskEmail(settings.adminRecoveryEmail), detail: 'Verification codes enabled', icon: MailCheck, color: 'text-[#C9A84C]', background: 'bg-[rgba(201,168,76,0.12)]' },
          { label: 'Session lifetime', value: '24 hours', detail: 'Secure HTTP-only cookie', icon: LockKeyhole, color: 'text-indigo-300', background: 'bg-indigo-950/30' },
          { label: 'Last sign-in', value: admin.lastLoginAt ? admin.lastLoginAt.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'Not recorded', detail: 'Current account activity', icon: Clock3, color: 'text-sky-300', background: 'bg-sky-950/30' },
        ].map(({ label, value, detail, icon: Icon, color, background }) => (
          <div key={label} className="admin-card flex min-w-0 items-start gap-3 p-4">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${background}`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <div className="min-w-0">
              <p className="text-[9px] font-mono uppercase tracking-widest text-[#5A5550]">{label}</p>
              <p className="mt-1 truncate text-xs font-semibold text-[#F2EDE4]" title={value}>{value}</p>
              <p className="mt-1 text-[9px] text-[#3F3B37]">{detail}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <EmailDeliveryForm
            configured={resendConfigured}
            storedKey={hasStoredResendKey}
            source={resendSource}
            fromEmail={resendFromEmail}
            recipient={maskEmail(settings.adminRecoveryEmail)}
          />
          <SettingsForm loginEmail={admin.email} recoveryEmail={settings.adminRecoveryEmail} />
          <PasswordChangeForm />
          <OrderLimitsForm minimumOrderAmount={settings.minimumOrderAmount} maximumOrderAmount={settings.maximumOrderAmount} />
          <SocialLinksForm socialLinks={{
            instagramUrl: settings.instagramUrl,
            facebookUrl: settings.facebookUrl,
            tiktokUrl: settings.tiktokUrl,
            youtubeUrl: settings.youtubeUrl,
            whatsappUrl: settings.whatsappUrl,
          }} />
          <AnnouncementForm announcements={{
            announcementEn: settings.announcementEn ?? DEFAULT_ANNOUNCEMENTS.en,
            announcementFr: settings.announcementFr ?? DEFAULT_ANNOUNCEMENTS.fr,
            announcementAr: settings.announcementAr ?? DEFAULT_ANNOUNCEMENTS.ar,
          }} />
        </div>

        <aside className="space-y-4 xl:sticky xl:top-24">
          <section className="admin-card overflow-hidden border-[rgba(201,168,76,0.22)] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[rgba(201,168,76,0.12)]"><KeyRound className="h-5 w-5 text-[#C9A84C]" /></div>
              <div>
                <h2 className="text-sm font-semibold text-[#F2EDE4]">Forgot current password?</h2>
                <p className="mt-0.5 text-[10px] text-[#5A5550]">You can recover access while signed in.</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#77716B]">Send a six-digit code to the configured recovery email, choose a new password, and sign out all existing sessions.</p>
            <Link href="/admin/forgot-password" className="admin-btn-primary mt-5 w-full justify-center">
              <MailCheck className="h-4 w-4" />Start password recovery
            </Link>
          </section>

          <section className="admin-card p-5">
            <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[#9A9590]">Security behavior</h2>
            <ul className="mt-4 space-y-3 text-[10px] leading-relaxed text-[#5A5550]">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />Password changes revoke every other signed-in session.</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />Changing recovery email invalidates unused reset codes.</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />Sensitive actions require re-authentication or email verification.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
