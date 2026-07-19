import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await Promise.all([
      prisma.$queryRaw`SELECT 1`,
      prisma.siteSettings.findUnique({
        where: { id: 'default' },
        select: { resendApiKeyEncrypted: true, resendFromEmail: true },
      }),
      prisma.productVideo.findFirst({
        select: { submissionKey: true, productId: true },
      }),
    ]);
    return Response.json({
      status: 'ok',
      version: process.env.RAILWAY_GIT_COMMIT_SHA?.slice(0, 7) || 'local',
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ status: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
