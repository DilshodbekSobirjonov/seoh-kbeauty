'use server';

import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { encrypt } from '@/lib/auth';

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  try {
    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      return { error: 'Invalid email or password. Please verify your credentials.' };
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      return { error: 'Invalid email or password. Please verify your credentials.' };
    }

    const token = await encrypt({ adminId: admin.id, email: admin.email });
    
    const cookieStore = await cookies();
    cookieStore.set('seoh_admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 1 day
      path: '/'
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('Login action error:', err);
    return { error: err instanceof Error ? err.message : 'An unexpected error occurred. Please verify your database connection.' };
  }
}
