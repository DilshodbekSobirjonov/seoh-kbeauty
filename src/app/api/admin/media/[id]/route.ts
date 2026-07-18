import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { removeStoredObject } from '@/lib/storage';

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireAuth();
    const { id } = await context.params;
    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) return new Response(null, { status: 204 });

    const url = `/api/media/${asset.id}`;
    const [products, brands, reviews, videos] = await Promise.all([
      prisma.product.count({ where: { images: { has: url } } }),
      prisma.brand.count({ where: { logoUrl: url } }),
      prisma.testimonial.count({ where: { photoOrVideoUrl: url } }),
      prisma.productVideo.count({ where: { videoUrl: url } }),
    ]);
    if (products + brands + reviews + videos > 0) {
      return Response.json({ error: 'This file is currently in use.' }, { status: 409 });
    }

    await removeStoredObject(asset.storageKey);
    await prisma.mediaAsset.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch (error) {
    const status = error instanceof Error && error.message === 'Unauthorized' ? 401 : 500;
    return Response.json({ error: 'Unable to delete media.' }, { status });
  }
}
