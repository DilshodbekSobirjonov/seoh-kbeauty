import { prisma } from '@/lib/prisma';
import HomePageClient from './HomePageClient';

export default async function HomePage() {
  const products = await prisma.product.findMany({ where: { isActive: true }, include: { category: true }, orderBy: { createdAt: 'desc' } });
  const testimonials = await prisma.testimonial.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] });
  const beautyVideos = await prisma.productVideo.findMany({
    where: { isActive: true },
    select: { id: true, videoUrl: true },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  });
  const faqs = await prisma.fAQ.findMany({ where: { isActive: true }, orderBy: { order: 'asc' } });

  return <HomePageClient 
    products={products} 
    testimonials={testimonials} 
    beautyVideos={beautyVideos}
    faqs={faqs}
  />;
}
