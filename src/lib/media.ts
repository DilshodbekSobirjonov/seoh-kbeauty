import { prisma } from '@/lib/prisma';
import { removeStoredObject } from '@/lib/storage';

export function mediaIdFromUrl(url: string | null | undefined) {
  const match = url?.match(/^\/api\/media\/([^/?#]+)$/);
  return match?.[1] || null;
}

export async function deleteMediaIfOrphaned(url: string | null | undefined) {
  const id = mediaIdFromUrl(url);
  if (!id) return;
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) return;

  const stableUrl = `/api/media/${id}`;
  const [products, brands, reviews, videos] = await Promise.all([
    prisma.product.count({ where: { images: { has: stableUrl } } }),
    prisma.brand.count({ where: { logoUrl: stableUrl } }),
    prisma.testimonial.count({ where: { photoOrVideoUrl: stableUrl } }),
    prisma.productVideo.count({ where: { videoUrl: stableUrl } }),
  ]);
  if (products + brands + reviews + videos > 0) return;

  await removeStoredObject(asset.storageKey);
  await prisma.mediaAsset.delete({ where: { id } });
}
