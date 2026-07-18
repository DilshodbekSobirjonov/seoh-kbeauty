'use server';

import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { createAdminSession } from '@/lib/session';
import { consumeRateLimit } from '@/lib/rate-limit';
import { getRequestIp } from '@/lib/request';

export async function login(formData: FormData) {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = formData.get('password') as string;

  try {
    const ip = await getRequestIp();
    const limit = await consumeRateLimit('admin-login', `${email}:${ip}`, 8, 15 * 60);
    if (!limit.allowed) return { error: 'Too many sign-in attempts. Please wait 15 minutes.' };

    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      return { error: 'Invalid email or password. Please verify your credentials.' };
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      return { error: 'Invalid email or password. Please verify your credentials.' };
    }

    const token = await createAdminSession({ adminId: admin.id, email: admin.email, sessionVersion: admin.sessionVersion });
    await prisma.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
    
    const cookieStore = await cookies();
    cookieStore.set('seoh_admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      priority: 'high',
      maxAge: 60 * 60 * 24, // 1 day
      path: '/'
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('Login action error:', err);
    return { error: 'Unable to sign in. Please try again.' };
  }
}
