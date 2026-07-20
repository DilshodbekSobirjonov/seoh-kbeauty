export function verifyCsrfOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl && new URL(siteUrl).origin === origin) return true;

  if (process.env.NODE_ENV !== 'production') {
    if (origin === 'http://localhost:3000') return true;
    if (origin.startsWith('http://localhost:')) return true;
  }

  return false;
}
