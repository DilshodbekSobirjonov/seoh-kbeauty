import { prisma } from '@/lib/prisma';
import HomePageClient from './HomePageClient';

export default async function HomePage() {
  const products = await prisma.product.findMany({ include: { category: true } });
  const testimonials = await prisma.testimonial.findMany();
  const productVideos = await prisma.productVideo.findMany({ include: { product: { include: { category: true } } } });
  const faqs = await prisma.fAQ.findMany({ where: { isActive: true }, orderBy: { order: 'asc' } });

  return <HomePageClient 
    products={products} 
    testimonials={testimonials} 
    productVideos={productVideos} 
    faqs={faqs}
  />;
}
