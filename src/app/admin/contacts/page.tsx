import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import type { AdminActionState } from '@/components/admin/AdminActionForm';
import ContactMessagesList from '@/components/admin/ContactMessagesList';

async function markAsRead(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
  'use server';
  void _state; void _formData;
  try {
    await requireAuth();
    await prisma.contactMessage.update({ where: { id }, data: { isRead: true } });
    revalidatePath('/admin/contacts');
    return { success: true, message: 'Message marqué comme lu.' };
  } catch (error) {
    console.error('Mark contact read failed:', error);
    return { error: 'Impossible de mettre à jour le message.' };
  }
}

async function deleteMessage(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
  'use server';
  void _state; void _formData;
  try {
    await requireAuth();
    await prisma.contactMessage.delete({ where: { id } });
    revalidatePath('/admin/contacts');
    return { success: true, message: 'Message supprimé.' };
  } catch (error) {
    console.error('Delete contact failed:', error);
    return { error: 'Impossible de supprimer le message.' };
  }
}

export default async function AdminContactsPage() {
  await requireAuth();
  const rawMessages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } });

  const messages = rawMessages.map((msg) => ({
    ...msg,
    createdAt: msg.createdAt.toISOString(),
  }));

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-[#F2EDE4]">Messages</h1>
        <p className="text-sm font-mono text-[#9A9590] mt-1 tracking-wider uppercase">Gestion des contacts clients</p>
      </div>

      <ContactMessagesList
        messages={messages}
        markAsReadAction={markAsRead}
        deleteMessageAction={deleteMessage}
      />
    </div>
  );
}
