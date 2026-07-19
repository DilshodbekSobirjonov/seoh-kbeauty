'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { consumeRateLimit } from '@/lib/rate-limit';
import { getRequestIp } from '@/lib/request';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { createIdempotently, idempotencyKeySchema } from '@/lib/idempotency';

export async function submitContactMessage(formData: FormData) {
  let submissionKey: string | undefined;
  try {
    submissionKey = idempotencyKeySchema.parse(formData.get('submissionKey'));
    const firstName = String(formData.get('firstName') || '').trim().slice(0, 80);
    const lastName = String(formData.get('lastName') || '').trim().slice(0, 80);
    const phone = String(formData.get('phone') || '').trim().slice(0, 30);
    const email = String(formData.get('email') || '').trim().toLowerCase().slice(0, 254) || null;
    const message = String(formData.get('message') || '').trim().slice(0, 3000);

    if (!firstName || !lastName || !phone || !message) {
      return { success: false, errorCode: 'REQUIRED' as const };
    }

    const existing = await prisma.contactMessage.findUnique({ where: { submissionKey }, select: { id: true } });
    if (existing) return { success: true as const };

    const limit = await consumeRateLimit('contact', await getRequestIp(), 5, 60 * 60);
    if (!limit.allowed) return { success: false, errorCode: 'RATE_LIMIT' as const };
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, errorCode: 'INVALID_EMAIL' as const };
    }

    // Basic phone validation (Moroccan format or generic international)
    // allowing +212, 06, 07, spaces, dashes
    const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
    if (!phoneRegex.test(phone) || phone.replace(/\D/g, '').length < 9) {
      return { success: false, errorCode: 'INVALID_PHONE' as const };
    }

    await createIdempotently({
      findExisting: () => prisma.contactMessage.findUnique({ where: { submissionKey }, select: { id: true } }),
      create: () => prisma.contactMessage.create({
        data: { submissionKey, firstName, lastName, phone, email: email || null, message },
        select: { id: true },
      }),
      isUniqueConflict: (error) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002',
    });

    revalidatePath('/admin/contacts');

    return { success: true as const };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002' && submissionKey) {
      const existing = await prisma.contactMessage.findUnique({ where: { submissionKey }, select: { id: true } });
      if (existing) return { success: true as const };
    }
    if (error instanceof z.ZodError) return { success: false, errorCode: 'INTERNAL' as const };
    console.error('Failed to submit contact message:', error);
    return { success: false, errorCode: 'INTERNAL' as const };
  }
}
