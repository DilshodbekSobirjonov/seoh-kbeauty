export function verifyCsrfOrigin(request: Request): boolean {
  const originHeader = request.headers.get('origin');
  const refererHeader = request.headers.get('referer');

  let origin = originHeader;
  if (!origin && refererHeader) {
    try {
      origin = new URL(refererHeader).origin;
    } catch {
      // ignore invalid URL
    }
  }

  if (!origin) return false;

  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      // ignore invalid URL
    }
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl) {
    try {
      if (new URL(siteUrl).origin === origin) return true;
    } catch {
      // ignore invalid URL
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    if (origin === 'http://localhost:3000' || origin.startsWith('http://localhost:')) return true;
  }

  return false;
}
