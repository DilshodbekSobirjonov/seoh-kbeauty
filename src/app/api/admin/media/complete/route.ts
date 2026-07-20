import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { hasValidFileSignature, inspectStoredObject, removeStoredObject, verifyUploadGrant } from '@/lib/storage';
import { verifyCsrfOrigin } from '@/lib/csrf';

const requestSchema = z.object({ token: z.string().min(20) });

export async function POST(request: Request) {
  try {
    if (!verifyCsrfOrigin(request)) {
      return Response.json({ error: 'Invalid request origin.' }, { status: 403 });
    }
    const admin = await requireAuth();
    const { token } = requestSchema.parse(await request.json());
    const grant = await verifyUploadGrant(token);
    if (grant.adminId !== admin.id) return Response.json({ error: 'Upload grant owner mismatch.' }, { status: 403 });

    const existing = await prisma.mediaAsset.findUnique({ where: { storageKey: grant.storageKey } });
    if (existing) return Response.json({ id: existing.id, url: `/api/media/${existing.id}` });

    const object = await inspectStoredObject(grant.storageKey);
    const actualSize = Number(object.ContentLength ?? 0);
    const actualType = object.ContentType?.split(';')[0]?.trim();
    const validSignature = await hasValidFileSignature(grant.storageKey, grant.mimeType);
    if (actualSize !== grant.size || actualType !== grant.mimeType || !validSignature) {
      await removeStoredObject(grant.storageKey);
      return Response.json({ error: 'Uploaded file did not match the approved file.' }, { status: 400 });
    }

    const asset = await prisma.mediaAsset.create({
      data: {
        storageKey: grant.storageKey,
        originalName: grant.originalName,
        mimeType: grant.mimeType,
        size: grant.size,
        kind: grant.mimeType.startsWith('video/') ? 'VIDEO' : 'IMAGE',
        uploadedByAdminId: admin.id,
      },
    });
    return Response.json({ id: asset.id, url: `/api/media/${asset.id}` });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to complete upload.';
    const status = message === 'Unauthorized' ? 401 : 400;
    return Response.json({ error: message }, { status });
  }
}
