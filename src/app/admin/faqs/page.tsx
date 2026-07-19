import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { deleteFAQ } from './actions';
import { requireAuth } from '@/lib/auth';
import ConfirmSubmitButton from '@/components/admin/ConfirmSubmitButton';
import AdminActionForm from '@/components/admin/AdminActionForm';
import SocialLinksForm from '@/app/admin/settings/SocialLinksForm';
import AnnouncementForm from '@/app/admin/settings/AnnouncementForm';
import { DEFAULT_ANNOUNCEMENTS } from '@/lib/announcement';

export default async function AdminFAQs() {
  await requireAuth();
  const [faqs, settings] = await Promise.all([
    prisma.fAQ.findMany({ orderBy: { order: 'asc' } }),
    prisma.siteSettings.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default', adminRecoveryEmail: 'sobirjonovdilshodbek1@gmail.com' },
    }),
  ]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-end border-b border-neutral-900 pb-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Related content</h1>
          <p className="text-xs text-zinc-500">Manage FAQs, footer social links, and the storefront announcement.</p>
        </div>
      </div>

      <section className="space-y-4" aria-labelledby="faqs-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="faqs-heading" className="text-base font-semibold text-zinc-100">Frequently asked questions</h2>
            <p className="mt-1 text-xs text-zinc-500">Questions displayed to shoppers on the storefront.</p>
          </div>
          <Link href="/admin/faqs/new" className="bg-zinc-100 hover:bg-zinc-200 text-zinc-950 px-4 py-2 rounded-md text-xs font-medium transition-colors shadow-sm">
            Add FAQ
          </Link>
        </div>

        <div className="bg-[#0a0a0a] border border-neutral-800 rounded-2xl shadow-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-max">
            <thead>
              <tr className="border-b border-neutral-900 bg-neutral-950 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                <th className="p-5 font-semibold w-16 text-center">Order</th>
                <th className="p-5 font-semibold">Question (Fr)</th>
                <th className="p-5 font-semibold">Question (En)</th>
                <th className="p-5 font-semibold">Question (Ar)</th>
                <th className="p-5 font-semibold text-center">Status</th>
                <th className="p-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900">
              {faqs.map(faq => (
                <tr key={faq.id} className="hover:bg-neutral-900/50 transition-colors text-sm group">
                  <td className="p-5 text-center text-neutral-400 font-mono text-xs">{faq.order}</td>
                  <td className="p-5 text-neutral-200 font-medium max-w-xs truncate">{faq.questionFr}</td>
                  <td className="p-5 text-neutral-200 font-medium max-w-xs truncate">{faq.questionEn}</td>
                  <td className="p-5 text-neutral-200 font-medium max-w-xs truncate" dir="rtl">{faq.questionAr}</td>
                  <td className="p-5 text-center">
                    <span className={`px-2 py-1 text-[9px] font-mono uppercase tracking-widest font-bold rounded-md ${faq.isActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-neutral-800 text-neutral-500 border border-neutral-700'}`}>
                      {faq.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="p-5 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <Link href={`/admin/faqs/${faq.id}`} className="text-xs font-medium text-[#cca43b] hover:text-[#e5c56c] transition-colors">
                        Edit
                      </Link>
                      <AdminActionForm action={deleteFAQ}>
                        <input type="hidden" name="id" value={faq.id} />
                        <ConfirmSubmitButton message="Delete this FAQ?" label="Delete" className="text-xs font-medium text-red-400 hover:text-red-300 transition-colors" />
                      </AdminActionForm>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {faqs.length === 0 && (
            <p className="p-10 text-center text-neutral-600 font-mono text-xs uppercase tracking-widest">No FAQs found.</p>
          )}
        </div>
      </section>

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
  );
}
