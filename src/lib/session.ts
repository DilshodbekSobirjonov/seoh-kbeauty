import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { cookies } from 'next/headers';

export type AdminSessionPayload = JWTPayload & {
  adminId: string;
  email: string;
  sessionVersion: number;
};

function getSessionKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.');
  }
  return new TextEncoder().encode(secret);
}

export async function createAdminSession(payload: { adminId: string; email: string; sessionVersion: number }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(getSessionKey());
}

export async function persistAdminSession(payload: { adminId: string; email: string; sessionVersion: number }) {
  const token = await createAdminSession(payload);
  (await cookies()).set('seoh_admin_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    priority: 'high',
    maxAge: 60 * 60 * 24,
    path: '/',
  });
}

export async function clearAdminSession() {
  (await cookies()).delete('seoh_admin_session');
}

export async function decryptAdminSession(input: string): Promise<AdminSessionPayload> {
  const { payload } = await jwtVerify(input, getSessionKey(), { algorithms: ['HS256'] });
  if (
    typeof payload.adminId !== 'string' ||
    typeof payload.email !== 'string' ||
    typeof payload.sessionVersion !== 'number'
  ) {
    throw new Error('Invalid admin session.');
  }
  return payload as AdminSessionPayload;
}
