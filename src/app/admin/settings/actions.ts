'use server';

import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

const settingsSchema = z.object({
  loginEmail: z.string().trim().toLowerCase().email().max(254),
  recoveryEmail: z.string().trim().toLowerCase().email().max(254),
  currentPassword: z.string().min(1).max(128),
});

export async function updateSecuritySettings(formData: FormData) {
  try {
    const admin = await requireAuth();
    const input = settingsSchema.parse({
      loginEmail: formData.get('loginEmail'),
      recoveryEmail: formData.get('recoveryEmail'),
      currentPassword: formData.get('currentPassword'),
    });
    if (!await bcrypt.compare(input.currentPassword, admin.passwordHash)) {
      return { success: false, message: 'Current password is incorrect.' };
    }

    await prisma.$transaction([
      prisma.admin.update({ where: { id: admin.id }, data: { email: input.loginEmail } }),
      prisma.siteSettings.upsert({
        where: { id: 'default' },
        update: { adminRecoveryEmail: input.recoveryEmail },
        create: { id: 'default', adminRecoveryEmail: input.recoveryEmail },
      }),
    ]);
    return { success: true, message: 'Security settings updated.' };
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, message: error.issues[0]?.message || 'Invalid settings.' };
    if (error instanceof Error && error.message === 'Unauthorized') return { success: false, message: 'Your session expired. Sign in again.' };
    console.error('Security settings update failed:', error);
    return { success: false, message: 'Unable to update settings. The email may already be in use.' };
  }
}
