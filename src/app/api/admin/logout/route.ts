import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  const cookieStore = await cookies();
  cookieStore.delete('seoh_admin_session');
  return NextResponse.redirect(new URL('/admin/login', req.url), { status: 303 });
}
