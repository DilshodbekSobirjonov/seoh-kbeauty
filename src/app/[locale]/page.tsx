import { prisma } from '@/lib/prisma';
import HomePageClient from './HomePageClient';

export default async function HomePage() {
  const products = await prisma.product.findMany({ where: { isActive: true }, include: { category: true }, orderBy: { createdAt: 'desc' } });
  const testimonials = await prisma.testimonial.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] });
  const storedBeautyVideos = await prisma.productVideo.findMany({
    where: { isActive: true },
    select: {
      id: true,
      videoUrl: true,
      product: {
        select: { id: true, name: true, slug: true, price: true, images: true, isActive: true },
      },
    },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  });
  const beautyVideos = storedBeautyVideos.map((video) => ({
    id: video.id,
    videoUrl: video.videoUrl,
    product: video.product?.isActive ? {
      id: video.product.id,
      name: video.product.name,
      slug: video.product.slug,
      price: video.product.price,
      images: video.product.images,
    } : null,
  }));
  const faqs = await prisma.fAQ.findMany({ where: { isActive: true }, orderBy: { order: 'asc' } });

  return <HomePageClient 
    products={products} 
    testimonials={testimonials} 
    beautyVideos={beautyVideos}
    faqs={faqs}
  />;
}
