import { prisma } from '@/lib/prisma';
import HomePageClient from './HomePageClient';

export const revalidate = 60;

export default async function HomePage() {
  const [products, testimonials, storedBeautyVideos, faqs] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
      take: 12,
    }),
    prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      take: 8,
    }),
    prisma.productVideo.findMany({
      where: { isActive: true },
      select: {
        id: true,
        videoUrl: true,
        product: {
          select: { id: true, name: true, slug: true, price: true, images: true, isActive: true },
        },
      },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      take: 6,
    }),
    prisma.fAQ.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      take: 10,
    }),
  ]);
  const beautyVideos = storedBeautyVideos.map((video) => ({
    id: video.id,
    videoUrl: video.videoUrl,
    product: video.product?.isActive ? {
      id: video.product.id,
      name: video.product.name,
      slug: video.product.slug,
      price: Number(video.product.price),
      images: video.product.images,
    } : null,
  }));

  const serializedProducts = products.map((p) => ({ ...p, price: Number(p.price) }));

  return <HomePageClient
    products={serializedProducts}
    testimonials={testimonials}
    beautyVideos={beautyVideos}
    faqs={faqs}
  />;
}
