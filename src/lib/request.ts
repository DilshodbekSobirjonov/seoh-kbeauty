import { headers } from 'next/headers';

export async function getRequestIp() {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || requestHeaders.get('x-real-ip') || 'unknown';
}
