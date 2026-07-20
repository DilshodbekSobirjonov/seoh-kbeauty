import { NextResponse } from 'next/server';
import { verifyCsrfOrigin } from '@/lib/csrf';

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return Response.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  // Railway's request URL can contain its internal 0.0.0.0:3000 origin. A
  // relative Location keeps the browser on the real public domain.
  const response = new NextResponse(null, {
    status: 303,
    headers: {
      Location: '/admin/login',
      'Cache-Control': 'no-store',
    },
  });
  response.cookies.set({
    name: 'seoh_admin_session',
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    priority: 'high',
    maxAge: 0,
    expires: new Date(0),
    path: '/',
  });
  return response;
}
