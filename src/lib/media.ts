import { prisma } from '@/lib/prisma';
import { removeStoredObject } from '@/lib/storage';

export class MediaReferenceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MediaReferenceError';
  }
}

export function mediaIdFromUrl(url: string | null | undefined) {
  const match = url?.match(/^\/api\/media\/([^/?#]+)$/);
  return match?.[1] || null;
}

export async function validateMediaReferences(
  urls: readonly string[],
  options: {
    kind: 'IMAGE' | 'VIDEO';
    legacyUrls?: readonly string[];
    label?: string;
  },
) {
  const legacyUrls = new Set(options.legacyUrls ?? []);
  const managedIds: string[] = [];

  for (const url of urls) {
    const mediaId = mediaIdFromUrl(url);
    if (mediaId) {
      managedIds.push(mediaId);
    } else if (!legacyUrls.has(url)) {
      throw new MediaReferenceError(`Upload ${options.label ?? 'the file'} from this device before saving.`);
    }
  }

  if (!managedIds.length) return;

  const assets = await prisma.mediaAsset.findMany({
    where: { id: { in: [...new Set(managedIds)] }, kind: options.kind },
    select: { id: true },
  });
  const validIds = new Set(assets.map((asset) => asset.id));
  if (managedIds.some((id) => !validIds.has(id))) {
    throw new MediaReferenceError(`One or more ${options.label ?? 'files'} could not be verified. Upload them again.`);
  }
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
