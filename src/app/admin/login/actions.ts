'use server';

import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { persistAdminSession } from '@/lib/session';
import { consumeRateLimit } from '@/lib/rate-limit';
import { getRequestIp } from '@/lib/request';
import { adminLoginRateLimitTargets } from '@/lib/admin-login';

const DUMMY_PASSWORD_HASH = '$2b$12$w4yTxesO/UXFq1vq/.E9B.XtYLJRe3BRd4Og4KC4DvEsTfx.g1LLW';

export async function login(formData: FormData) {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = formData.get('password') as string;

  try {
    const ip = await getRequestIp();
    const targets = adminLoginRateLimitTargets(email, ip);
    const [accountLimit, ipLimit] = await Promise.all([
      consumeRateLimit(targets.account.scope, targets.account.identifier, 8, 15 * 60),
      consumeRateLimit(targets.ip.scope, targets.ip.identifier, 30, 15 * 60),
    ]);
    if (!accountLimit.allowed || !ipLimit.allowed) return { error: 'Too many sign-in attempts. Please wait 15 minutes.' };

    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      await bcrypt.compare(password || '', DUMMY_PASSWORD_HASH);
      return { error: 'Invalid email or password. Please verify your credentials.' };
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      return { error: 'Invalid email or password. Please verify your credentials.' };
    }

    await prisma.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
    await persistAdminSession({ adminId: admin.id, email: admin.email, sessionVersion: admin.sessionVersion });

    return { success: true };
  } catch (err: unknown) {
    console.error('Login action error:', err);
    return { error: 'Unable to sign in. Please try again.' };
  }
}
