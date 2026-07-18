'use server';

import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { sendAdminRecoveryCode } from '@/lib/email';
import { consumeRateLimit } from '@/lib/rate-limit';
import { getRequestIp } from '@/lib/request';

const emailSchema = z.string().trim().toLowerCase().email().max(254);
const passwordSchema = z.string()
  .min(12, 'Use at least 12 characters.')
  .max(128)
  .regex(/[a-z]/, 'Add a lowercase letter.')
  .regex(/[A-Z]/, 'Add an uppercase letter.')
  .regex(/[0-9]/, 'Add a number.')
  .regex(/[^A-Za-z0-9]/, 'Add a symbol.');

function recoveryKey() {
  const secret = process.env.RESET_CODE_SECRET || process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('RESET_CODE_SECRET must be configured.');
  return secret;
}

function hashCode(recordId: string, code: string) {
  return createHmac('sha256', recoveryKey()).update(`${recordId}:${code}`).digest();
}

const genericRequestMessage = 'If the email matches the configured recovery account, a code has been sent.';

export async function requestResetCode(formData: FormData) {
  try {
    const email = emailSchema.parse(formData.get('email'));
    const ip = await getRequestIp();
    const [emailLimit, ipLimit] = await Promise.all([
      consumeRateLimit('admin-reset-email', email, 3, 60 * 60),
      consumeRateLimit('admin-reset-ip', ip, 10, 60 * 60),
    ]);
    if (!emailLimit.allowed || !ipLimit.allowed) {
      return { success: false, message: 'Too many requests. Please try again later.' };
    }

    const [settings, admin] = await Promise.all([
      prisma.siteSettings.upsert({
        where: { id: 'default' },
        update: {},
        create: { id: 'default', adminRecoveryEmail: 'sobirjonovdilshodbek1@gmail.com' },
      }),
      prisma.admin.findFirst({ orderBy: { createdAt: 'asc' } }),
    ]);

    if (!admin || settings.adminRecoveryEmail.toLowerCase() !== email) {
      return { success: true, message: genericRequestMessage };
    }

    const id = crypto.randomUUID();
    const code = String(randomInt(100000, 1000000));
    const codeHash = hashCode(id, code).toString('hex');
    await prisma.$transaction([
      prisma.adminRecoveryCode.updateMany({
        where: { adminId: admin.id, consumedAt: null },
        data: { consumedAt: new Date() },
      }),
      prisma.adminRecoveryCode.create({
        data: {
          id,
          adminId: admin.id,
          email,
          codeHash,
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
      }),
    ]);

    try {
      await sendAdminRecoveryCode(email, code);
    } catch (error) {
      await prisma.adminRecoveryCode.delete({ where: { id } });
      console.error('Admin recovery email delivery failed:', error);
      return { success: false, message: 'Recovery email could not be sent. Check the email service configuration.' };
    }

    return { success: true, message: genericRequestMessage };
  } catch (error) {
    console.error('Admin reset request failed:', error);
    return { success: false, message: 'Unable to request a recovery code.' };
  }
}

export async function resetPasswordWithCode(formData: FormData) {
  try {
    const email = emailSchema.parse(formData.get('email'));
    const code = z.string().regex(/^\d{6}$/).parse(formData.get('code'));
    const password = passwordSchema.parse(formData.get('password'));
    if (password !== formData.get('confirmPassword')) {
      return { success: false, message: 'Passwords do not match.' };
    }

    const ip = await getRequestIp();
    const limit = await consumeRateLimit('admin-reset-verify', `${email}:${ip}`, 10, 30 * 60);
    if (!limit.allowed) return { success: false, message: 'Too many attempts. Request a new code later.' };

    const record = await prisma.adminRecoveryCode.findFirst({
      where: { email, consumedAt: null },
      orderBy: { createdAt: 'desc' },
      include: { admin: true },
    });
    if (!record || record.expiresAt <= new Date() || record.attempts >= record.maxAttempts) {
      return { success: false, message: 'The code is invalid or expired.' };
    }

    const expected = Buffer.from(record.codeHash, 'hex');
    const actual = hashCode(record.id, code);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
      await prisma.adminRecoveryCode.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
      return { success: false, message: 'The code is invalid or expired.' };
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.$transaction([
      prisma.admin.update({
        where: { id: record.adminId },
        data: { passwordHash, sessionVersion: { increment: 1 } },
      }),
      prisma.adminRecoveryCode.updateMany({
        where: { adminId: record.adminId, consumedAt: null },
        data: { consumedAt: new Date() },
      }),
    ]);
    (await cookies()).delete('seoh_admin_session');
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, message: error.issues[0]?.message || 'Check the form values.' };
    }
    console.error('Admin password reset failed:', error);
    return { success: false, message: 'Unable to reset the password.' };
  }

  redirect('/admin/login?reset=success');
}
