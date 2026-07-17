import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

const secretKey = process.env.JWT_SECRET || 'seoh-kbeauty-super-secret-key-replace-in-production';
const key = new TextEncoder().encode(secretKey);

export async function encrypt(payload: JWTPayload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(key);
}

export async function decrypt(input: string): Promise<JWTPayload> {
  const { payload } = await jwtVerify(input, key, {
    algorithms: ['HS256'],
  });
  return payload;
}

import { cookies } from 'next/headers';

export async function requireAuth() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('seoh_admin_session');
  
  if (!sessionCookie) {
    throw new Error('Unauthorized');
  }

  try {
    const payload = await decrypt(sessionCookie.value);
    if (!payload || !payload.adminId) {
      throw new Error('Unauthorized');
    }
    return payload;
  } catch {
    throw new Error('Unauthorized');
  }
}

