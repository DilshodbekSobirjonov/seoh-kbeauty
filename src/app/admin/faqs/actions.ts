'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';

export async function createFAQ(formData: FormData) {
  await requireAuth();
  const questionFr = formData.get('questionFr') as string;
  const answerFr = formData.get('answerFr') as string;
  const questionAr = formData.get('questionAr') as string;
  const answerAr = formData.get('answerAr') as string;
  const order = parseInt(formData.get('order') as string) || 0;
  const isActive = formData.get('isActive') === 'on';

  await prisma.fAQ.create({
    data: {
      questionFr,
      answerFr,
      questionAr,
      answerAr,
      order,
      isActive,
    }
  });

  revalidatePath('/admin/faqs');
  revalidatePath('/');
  revalidatePath('/ar');
  revalidatePath('/fr');
}

export async function updateFAQ(formData: FormData) {
  await requireAuth();
  const id = formData.get('id') as string;
  const questionFr = formData.get('questionFr') as string;
  const answerFr = formData.get('answerFr') as string;
  const questionAr = formData.get('questionAr') as string;
  const answerAr = formData.get('answerAr') as string;
  const order = parseInt(formData.get('order') as string) || 0;
  const isActive = formData.get('isActive') === 'on';

  await prisma.fAQ.update({
    where: { id },
    data: {
      questionFr,
      answerFr,
      questionAr,
      answerAr,
      order,
      isActive,
    }
  });

  revalidatePath('/admin/faqs');
  revalidatePath('/');
  revalidatePath('/ar');
  revalidatePath('/fr');
}

export async function deleteFAQ(formData: FormData) {
  await requireAuth();
  const id = formData.get('id') as string;
  
  await prisma.fAQ.delete({
    where: { id }
  });

  revalidatePath('/admin/faqs');
  revalidatePath('/');
  revalidatePath('/ar');
  revalidatePath('/fr');
}
