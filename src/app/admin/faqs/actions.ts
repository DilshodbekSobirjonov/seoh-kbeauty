'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import { z } from 'zod';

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
  await requireAuth();
  await prisma.fAQ.create({ data: parseFAQ(formData) });
  refreshFAQs();
}

export async function updateFAQ(formData: FormData) {
  await requireAuth();
  const id = z.string().cuid().parse(formData.get('id'));
  await prisma.fAQ.update({ where: { id }, data: parseFAQ(formData) });
  refreshFAQs();
}

export async function deleteFAQ(formData: FormData) {
  await requireAuth();
  const id = z.string().cuid().parse(formData.get('id'));
  await prisma.fAQ.delete({ where: { id } });
  refreshFAQs();
}
