import { NextResponse, type NextRequest } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { decryptAdminSession } from './lib/session';

const intlMiddleware = createIntlMiddleware(routing);

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Handle Admin routes
  if (pathname.startsWith('/admin')) {
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-seoh-admin-public', pathname === '/admin/login' || pathname === '/admin/forgot-password' ? '1' : '0');

    if (pathname === '/admin/login' || pathname === '/admin/forgot-password') {
      return NextResponse.next({ request: { headers: requestHeaders } });
    }
    
    const sessionCookie = req.cookies.get('seoh_admin_session');
    
    if (!sessionCookie) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }

    try {
      // Validate the signed token via jose
      const parsed = await decryptAdminSession(sessionCookie.value);
      if (!parsed || !parsed.adminId) {
        throw new Error('Invalid token payload');
      }
    } catch {
      // If signature validation fails or it is expired, force re-login
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }

    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // Handle storefront routes with next-intl
  return intlMiddleware(req);
}

export const config = {
  matcher: ['/admin/:path*', '/', '/(fr|en|ar)/:path*']
};
