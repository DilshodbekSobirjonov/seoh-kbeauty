import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { consumeRateLimit } from '@/lib/rate-limit';
import { createUploadGrant, StorageConfigurationError, uploadPurposes } from '@/lib/storage';
import { verifyCsrfOrigin } from '@/lib/csrf';

const requestSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.string().trim().min(1).max(100),
  size: z.number().int().positive(),
  purpose: z.enum(uploadPurposes),
});

export async function POST(request: Request) {
  try {
    if (!verifyCsrfOrigin(request)) {
      return Response.json({ error: 'Invalid request origin.' }, { status: 403 });
    }
    const admin = await requireAuth();
    const limit = await consumeRateLimit('media-presign', admin.id, 60, 10 * 60);
    if (!limit.allowed) {
      return Response.json({ error: 'Upload limit reached. Please try again shortly.' }, { status: 429 });
    }

    const input = requestSchema.parse(await request.json());
    const grant = await createUploadGrant({
      adminId: admin.id,
      originalName: input.filename,
      mimeType: input.contentType,
      size: input.size,
      purpose: input.purpose,
    });
    return Response.json(grant);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to prepare upload.';
    const status = message === 'Unauthorized' ? 401 : error instanceof StorageConfigurationError ? 503 : 400;
    return Response.json({ error: message }, { status });
  }
}
