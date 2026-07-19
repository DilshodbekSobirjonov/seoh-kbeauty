import type { Metadata } from 'next';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { maskEmail } from '@/lib/email-address';
import { prisma } from '@/lib/prisma';
import RecoveryForm from './RecoveryForm';

export const metadata: Metadata = { title: 'Recover admin access | SEOH' };

export default async function ForgotPasswordPage() {
  const admin = await getAuthenticatedAdmin();
  let maskedRecoveryEmail: string | null = null;

  if (admin) {
    const settings = await prisma.siteSettings.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default', adminRecoveryEmail: admin.email },
    });
    maskedRecoveryEmail = maskEmail(settings.adminRecoveryEmail);
  }

  return <RecoveryForm signedIn={Boolean(admin)} maskedRecoveryEmail={maskedRecoveryEmail} />;
}
