import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { decryptAdminSession } from '@/lib/session';

export async function getAuthenticatedAdmin() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('seoh_admin_session');
  if (!sessionCookie) return null;

  try {
    const payload = await decryptAdminSession(sessionCookie.value);
    const admin = await prisma.admin.findUnique({ where: { id: payload.adminId } });
    if (!admin || admin.sessionVersion !== payload.sessionVersion) return null;
    return admin;
  } catch {
    return null;
  }
}

export async function requireAuth() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) throw new Error('Unauthorized');
  return admin;
}
