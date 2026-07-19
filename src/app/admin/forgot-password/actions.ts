'use server';

import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { adminPasswordSchema } from '@/lib/admin-password';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { maskEmail } from '@/lib/email-address';
import { prisma } from '@/lib/prisma';
import { sendAdminRecoveryCode } from '@/lib/email';
import { consumeRateLimit } from '@/lib/rate-limit';
import { getRequestIp } from '@/lib/request';
import { clearAdminSession } from '@/lib/session';
import { idempotencyKeySchema } from '@/lib/idempotency';
import { isExistingPassword, isRecoveryCodeUsable, PUBLIC_RECOVERY_MESSAGE } from '@/lib/recovery';

const emailSchema = z.string().trim().toLowerCase().email().max(254);
function recoveryKey() {
  const secret = process.env.RESET_CODE_SECRET || process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('RESET_CODE_SECRET must be configured.');
  return secret;
}

function hashCode(recordId: string, code: string) {
  return createHmac('sha256', recoveryKey()).update(`${recordId}:${code}`).digest();
}

type RequestCodeResult = {
  success: boolean;
  message: string;
  advance?: boolean;
  retryAfterSeconds?: number;
};

async function recoveryContext(formData: FormData) {
  const signedInAdmin = await getAuthenticatedAdmin();
  const [settings, defaultAdmin] = await Promise.all([
    prisma.siteSettings.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default', adminRecoveryEmail: signedInAdmin?.email || 'sobirjonovdilshodbek1@gmail.com' },
    }),
    signedInAdmin ? Promise.resolve(signedInAdmin) : prisma.admin.findFirst({ orderBy: { createdAt: 'asc' } }),
  ]);
  const email = signedInAdmin
    ? settings.adminRecoveryEmail.trim().toLowerCase()
    : emailSchema.parse(formData.get('email'));
  return {
    admin: defaultAdmin,
    email,
    signedIn: Boolean(signedInAdmin),
    matches: Boolean(defaultAdmin && settings.adminRecoveryEmail.trim().toLowerCase() === email),
  };
}

function successfulRequest(signedIn: boolean, email: string): RequestCodeResult {
  return {
    success: true,
    advance: true,
    retryAfterSeconds: 60,
    message: signedIn
      ? `The mail provider accepted the recovery message for ${maskEmail(email)}. Check the inbox and spam folder.`
      : PUBLIC_RECOVERY_MESSAGE,
  };
}

async function cleanOldRecoveryCodes() {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await prisma.adminRecoveryCode.deleteMany({
    where: {
      OR: [
        { expiresAt: { lt: cutoff } },
        { consumedAt: { lt: cutoff } },
      ],
    },
  });
}

export async function requestResetCode(formData: FormData): Promise<RequestCodeResult> {
  try {
    const requestKey = idempotencyKeySchema.parse(formData.get('requestKey'));
    const context = await recoveryContext(formData);
    const { admin, email, matches, signedIn } = context;

    if (admin && matches) {
      const duplicate = await prisma.adminRecoveryCode.findUnique({ where: { requestKey } });
      if (duplicate?.adminId === admin.id && duplicate.email === email) return successfulRequest(signedIn, email);
    }

    const ip = await getRequestIp();
    const [emailLimit, ipLimit] = await Promise.all([
      consumeRateLimit('admin-reset-email', email, 3, 60 * 60),
      consumeRateLimit('admin-reset-ip', ip, 10, 60 * 60),
    ]);
    if (!emailLimit.allowed || !ipLimit.allowed) {
      return { success: false, message: 'Too many requests. Please try again later.', retryAfterSeconds: 60 };
    }

    if (!admin || !matches) {
      return { success: true, advance: true, retryAfterSeconds: 60, message: PUBLIC_RECOVERY_MESSAGE };
    }

    await cleanOldRecoveryCodes();

    const recent = await prisma.adminRecoveryCode.findFirst({
      where: {
        adminId: admin.id,
        consumedAt: null,
        createdAt: { gt: new Date(Date.now() - 60_000) },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (recent) {
      return signedIn
        ? { success: false, message: 'A code was already requested recently. Wait before requesting another.', retryAfterSeconds: 60 }
        : { success: true, advance: true, message: PUBLIC_RECOVERY_MESSAGE, retryAfterSeconds: 60 };
    }

    const id = crypto.randomUUID();
    const code = String(randomInt(100000, 1000000));
    const codeHash = hashCode(id, code).toString('hex');
    await prisma.adminRecoveryCode.create({
      data: {
        id,
        requestKey,
        adminId: admin.id,
        email,
        codeHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    try {
      await sendAdminRecoveryCode(email, code, requestKey);
    } catch (error) {
      await prisma.adminRecoveryCode.delete({ where: { id } });
      console.error('Admin recovery email delivery failed:', error);
      return signedIn
        ? { success: false, message: 'The mail provider did not accept the recovery email. Check the email service configuration and try again.' }
        : { success: true, advance: true, retryAfterSeconds: 60, message: PUBLIC_RECOVERY_MESSAGE };
    }

    try {
      await prisma.adminRecoveryCode.updateMany({
        where: { adminId: admin.id, id: { not: id }, consumedAt: null },
        data: { consumedAt: new Date() },
      });
    } catch (error) {
      // The newly emailed code remains the newest valid record even if cleanup
      // of the older record temporarily fails.
      console.error('Unable to invalidate older admin recovery codes:', error);
    }

    return successfulRequest(signedIn, email);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, message: error.issues[0]?.message || 'Check the recovery form.' };
    }
    console.error('Admin reset request failed:', error);
    return { success: false, message: 'Unable to request a recovery code.' };
  }
}

export async function resetPasswordWithCode(formData: FormData) {
  try {
    const context = await recoveryContext(formData);
    const email = context.email;
    const code = z.string().regex(/^\d{6}$/).parse(formData.get('code'));
    const password = adminPasswordSchema.parse(formData.get('password'));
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
    if (!record || !isRecoveryCodeUsable(record)) {
      return { success: false, message: 'The code is invalid or expired.' };
    }

    const expected = Buffer.from(record.codeHash, 'hex');
    const actual = hashCode(record.id, code);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
      await prisma.adminRecoveryCode.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
      return { success: false, message: 'The code is invalid or expired.' };
    }

    if (await isExistingPassword(password, record.admin.passwordHash)) {
      return { success: false, message: 'Choose a new password that is different from the current password.' };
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
    await clearAdminSession();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, message: error.issues[0]?.message || 'Check the form values.' };
    }
    console.error('Admin password reset failed:', error);
    return { success: false, message: 'Unable to reset the password.' };
  }

  redirect('/admin/login?reset=success');
}
