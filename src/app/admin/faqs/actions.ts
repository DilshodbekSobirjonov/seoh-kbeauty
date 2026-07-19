'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import { z } from 'zod';
import type { AdminActionState } from '@/components/admin/AdminActionForm';

const faqSchema = z.object({
  questionFr: z.string().trim().min(3).max(500),
  answerFr: z.string().trim().min(3).max(5000),
  questionEn: z.string().trim().min(3).max(500),
  answerEn: z.string().trim().min(3).max(5000),
  questionAr: z.string().trim().min(3).max(500),
  answerAr: z.string().trim().min(3).max(5000),
  order: z.coerce.number().int().min(-10_000).max(10_000),
  isActive: z.boolean(),
});

function parseFAQ(formData: FormData) {
  return faqSchema.parse({
    questionFr: formData.get('questionFr'),
    answerFr: formData.get('answerFr'),
    questionEn: formData.get('questionEn'),
    answerEn: formData.get('answerEn'),
    questionAr: formData.get('questionAr'),
    answerAr: formData.get('answerAr'),
    order: formData.get('order') || 0,
    isActive: formData.get('isActive') === 'on',
  });
}

function refreshFAQs() {
  revalidatePath('/admin/faqs');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/ar');
}

export async function createFAQ(formData: FormData) {
  try {
    await requireAuth();
    await prisma.fAQ.create({ data: parseFAQ(formData) });
    refreshFAQs();
    return { success: true as const };
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false as const, error: error.issues[0]?.message || 'Check the FAQ fields.' };
    console.error('Create FAQ failed:', error);
    return { success: false as const, error: 'Unable to create the FAQ.' };
  }
}

export async function updateFAQ(formData: FormData) {
  try {
    await requireAuth();
    const id = z.string().cuid().parse(formData.get('id'));
    await prisma.fAQ.update({ where: { id }, data: parseFAQ(formData) });
    refreshFAQs();
    return { success: true as const };
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false as const, error: error.issues[0]?.message || 'Check the FAQ fields.' };
    console.error('Update FAQ failed:', error);
    return { success: false as const, error: 'Unable to update the FAQ.' };
  }
}

export async function deleteFAQ(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  try {
    await requireAuth();
    const id = z.string().cuid().parse(formData.get('id'));
    await prisma.fAQ.delete({ where: { id } });
    refreshFAQs();
    return { success: true, message: 'FAQ deleted.' };
  } catch (error) {
    if (error instanceof z.ZodError) return { error: 'Invalid FAQ request.' };
    console.error('Delete FAQ failed:', error);
    return { error: 'Unable to delete the FAQ. Refresh and try again.' };
  }
}
