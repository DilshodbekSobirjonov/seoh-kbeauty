import { prisma } from '@/lib/prisma';
import { CheckCircle } from 'lucide-react';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import ConfirmSubmitButton from '@/components/admin/ConfirmSubmitButton';
import PendingIconButton from '@/components/admin/PendingIconButton';
import AdminActionForm, { type AdminActionState } from '@/components/admin/AdminActionForm';

async function markAsRead(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
  'use server';
  void _state; void _formData;
  try {
    await requireAuth();
    await prisma.contactMessage.update({ where: { id }, data: { isRead: true } });
    revalidatePath('/admin/contacts');
    return { success: true, message: 'Message marked as read.' };
  } catch (error) {
    console.error('Mark contact read failed:', error);
    return { error: 'Unable to update the message. Refresh and try again.' };
  }
}

async function deleteMessage(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
  'use server';
  void _state; void _formData;
  try {
    await requireAuth();
    await prisma.contactMessage.delete({ where: { id } });
    revalidatePath('/admin/contacts');
    return { success: true, message: 'Message deleted.' };
  } catch (error) {
    console.error('Delete contact failed:', error);
    return { error: 'Unable to delete the message. Refresh and try again.' };
  }
}

export default async function AdminContactsPage() {
  await requireAuth();
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#F2EDE4]">Messages</h1>
          <p className="text-sm font-mono text-[#9A9590] mt-1 tracking-wider uppercase">Gestion des contacts clients</p>
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#1E1E1E] bg-[rgba(255,255,255,0.02)]">
              <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em]">Statut</th>
              <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em]">Contact</th>
              <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em]">Message</th>
              <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E1E1E]">
            {messages.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-[#5A5550] font-mono text-xs uppercase tracking-wider">
                  Aucun message
                </td>
              </tr>
            ) : messages.map((msg) => (
              <tr key={msg.id} className={`admin-table-row ${!msg.isRead ? 'bg-[rgba(201,168,76,0.03)]' : ''}`}>
                <td className="px-6 py-4 whitespace-nowrap">
                  {msg.isRead ? (
                    <span className="admin-badge admin-badge-delivered">Lu</span>
                  ) : (
                    <span className="admin-badge admin-badge-pending">Nouveau</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="font-bold text-[#F2EDE4] text-sm">{msg.firstName} {msg.lastName}</div>
                  <div className="text-xs text-[#9A9590] mt-1 font-mono">{msg.phone}</div>
                  {msg.email && <div className="text-xs text-[#9A9590] mt-0.5 font-mono">{msg.email}</div>}
                  <div className="text-[10px] text-[#5A5550] mt-1">{new Date(msg.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                </td>
                <td className="px-6 py-4 max-w-xs">
                  <p className="text-sm text-[#9A9590] line-clamp-3">{msg.message}</p>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    {!msg.isRead && (
                      <AdminActionForm action={markAsRead.bind(null, msg.id)}>
                        <PendingIconButton className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors" title="Marquer comme lu">
                          <CheckCircle className="h-4 w-4" />
                        </PendingIconButton>
                      </AdminActionForm>
                    )}
                    <AdminActionForm action={deleteMessage.bind(null, msg.id)}><ConfirmSubmitButton message="Supprimer définitivement ce message ?" label="Supprimer" /></AdminActionForm>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
