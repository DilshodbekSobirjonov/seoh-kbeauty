import { NextResponse, type NextRequest } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { decrypt } from './lib/auth';

const intlMiddleware = createIntlMiddleware(routing);

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Handle Admin routes
  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login') {
      return NextResponse.next();
    }
    
    const sessionCookie = req.cookies.get('seoh_admin_session');
    
    if (!sessionCookie) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }

    try {
      // Validate the signed token via jose
      const parsed = await decrypt(sessionCookie.value);
      if (!parsed || !parsed.adminId) {
        throw new Error('Invalid token payload');
      }
    } catch (err) {
      // If signature validation fails or it is expired, force re-login
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }

    return NextResponse.next();
  }

  // Handle storefront routes with next-intl
  return intlMiddleware(req);
}

export const config = {
  matcher: ['/admin/:path*', '/', '/(fr|en|ar)/:path*']
};
