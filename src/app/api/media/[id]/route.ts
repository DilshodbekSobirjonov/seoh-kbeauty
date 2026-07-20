import { prisma } from '@/lib/prisma';
import { readStoredObject } from '@/lib/storage';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) return new Response('Not found', { status: 404 });

  const requestedRange = request.headers.get('range');
  const rangeMatch = requestedRange?.match(/^bytes=(?:(\d+)-(\d*)|-(\d+))$/);
  if (requestedRange && !rangeMatch) {
    return new Response('Invalid range', {
      status: 416,
      headers: { 'Content-Range': `bytes */${asset.size}` },
    });
  }
  if (rangeMatch?.[1]) {
    const start = Number(rangeMatch[1]);
    const end = rangeMatch[2] ? Number(rangeMatch[2]) : undefined;
    if (start >= asset.size || (end !== undefined && end < start)) {
      return new Response('Range not satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${asset.size}` },
      });
    }
  }
  const range = rangeMatch ? requestedRange! : undefined;

  try {
    const object = await readStoredObject(asset.storageKey, range);
    if (!object.Body) return new Response('Not found', { status: 404 });

    const headers = new Headers({
      'Content-Type': object.ContentType || asset.mimeType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Accept-Ranges': 'bytes',
      'X-Content-Type-Options': 'nosniff',
    });
    if (object.ContentLength != null) headers.set('Content-Length', String(object.ContentLength));
    if (object.ContentRange) headers.set('Content-Range', object.ContentRange);
    if (object.ETag) headers.set('ETag', object.ETag);

    const body = (asset.mimeType.startsWith('image/') 
      ? await object.Body.transformToByteArray()
      : object.Body.transformToWebStream()) as BodyInit;

    return new Response(body, {
      status: object.ContentRange ? 206 : 200,
      headers,
    });
  } catch {
    return new Response('Media unavailable', { status: 502 });
  }
}
