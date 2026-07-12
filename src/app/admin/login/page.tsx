import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { encrypt } from '@/lib/auth';

export default function LoginPage() {
  async function loginAction(formData: FormData) {
    'use server';
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      throw new Error('Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT
    const token = await encrypt({ adminId: admin.id, email: admin.email });
    
    // Set Cookie
    const cookieStore = await cookies();
    cookieStore.set('seoh_admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 1 day
      path: '/'
    });

    redirect('/admin');
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-md bg-cream p-10 border border-brand-black/10 shadow-lg">
        <h1 className="text-3xl font-serif text-brand-black text-center mb-8">Admin Access</h1>
        
        <form action={loginAction} className="space-y-6">
          <div>
            <label className="block text-xs uppercase tracking-widest font-semibold text-brand-black mb-2">Email</label>
            <input name="email" type="email" required className="w-full border border-brand-black/20 bg-transparent p-3 focus:outline-none focus:border-gold transition-colors" />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest font-semibold text-brand-black mb-2">Password</label>
            <input name="password" type="password" required className="w-full border border-brand-black/20 bg-transparent p-3 focus:outline-none focus:border-gold transition-colors" />
          </div>
          
          <button type="submit" className="w-full bg-brand-black text-gold py-4 uppercase tracking-widest font-bold hover:bg-gold hover:text-brand-black transition-colors">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
