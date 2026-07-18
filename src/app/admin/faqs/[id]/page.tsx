import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import EditFAQForm from './EditFAQForm';
import { requireAuth } from '@/lib/auth';

export default async function EditFAQPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAuth();
  const { id } = await params;
  const faq = await prisma.fAQ.findUnique({ where: { id } });

  if (!faq) {
    notFound();
  }

  return <EditFAQForm faq={faq} />;
}
