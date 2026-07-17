import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import EditFAQForm from './EditFAQForm';

export default async function EditFAQPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const faq = await prisma.fAQ.findUnique({ where: { id } });

  if (!faq) {
    notFound();
  }

  return <EditFAQForm faq={faq} />;
}
