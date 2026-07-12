import { prisma } from '@/lib/prisma';
import HomePageClient from './HomePageClient';

export default async function HomePage() {
  const products = await prisma.product.findMany({ include: { category: true } });
  const testimonials = await prisma.testimonial.findMany();
  const productVideos = await prisma.productVideo.findMany({ include: { product: true } });

  return <HomePageClient 
    products={products} 
    testimonials={testimonials} 
    productVideos={productVideos} 
  />;
}
