import { createHash } from 'node:crypto';
import { prisma } from '@/lib/prisma';

export async function consumeRateLimit(
  scope: string,
  identifier: string,
  limit: number,
  windowSeconds: number,
) {
  if (Math.random() < 0.01) {
    const staleBefore = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await prisma.rateLimitBucket.deleteMany({ where: { resetAt: { lt: staleBefore } } }).catch(() => undefined);
  }

  const digest = createHash('sha256').update(`${scope}:${identifier}`).digest('hex');
  const key = `${scope}:${digest}`;
  const resetAt = new Date(Date.now() + windowSeconds * 1000);

  const rows = await prisma.$queryRaw<Array<{ count: number; resetAt: Date }>>`
    INSERT INTO "RateLimitBucket" ("key", "count", "resetAt", "updatedAt")
    VALUES (${key}, 1, ${resetAt}, CURRENT_TIMESTAMP)
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "RateLimitBucket"."resetAt" <= CURRENT_TIMESTAMP THEN 1
        ELSE "RateLimitBucket"."count" + 1
      END,
      "resetAt" = CASE
        WHEN "RateLimitBucket"."resetAt" <= CURRENT_TIMESTAMP THEN EXCLUDED."resetAt"
        ELSE "RateLimitBucket"."resetAt"
      END,
      "updatedAt" = CURRENT_TIMESTAMP
    RETURNING "count", "resetAt"
  `;

  const bucket = rows[0];
  return {
    allowed: Boolean(bucket && bucket.count <= limit),
    remaining: Math.max(0, limit - (bucket?.count ?? limit)),
    resetAt: bucket?.resetAt ?? resetAt,
  };
}
