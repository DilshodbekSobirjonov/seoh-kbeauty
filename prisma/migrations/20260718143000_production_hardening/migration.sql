-- This first checked-in migration is intentionally idempotent because the
-- production Railway database predates Prisma migration tracking.

ALTER TABLE "Order"
  ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT,
  ADD COLUMN IF NOT EXISTS "cancelledAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "deliveredAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "stockRestocked" BOOLEAN NOT NULL DEFAULT false;

CREATE UNIQUE INDEX IF NOT EXISTS "Order_idempotencyKey_key" ON "Order"("idempotencyKey");

ALTER TABLE "Admin"
  ADD COLUMN IF NOT EXISTS "sessionVersion" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "lastLoginAt" TIMESTAMP(3);

ALTER TABLE "Testimonial"
  ADD COLUMN IF NOT EXISTS "rating" INTEGER NOT NULL DEFAULT 5;

ALTER TABLE "FAQ"
  ADD COLUMN IF NOT EXISTS "questionEn" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "answerEn" TEXT NOT NULL DEFAULT '';

UPDATE "FAQ" SET "questionEn" = "questionFr" WHERE "questionEn" = '';
UPDATE "FAQ" SET "answerEn" = "answerFr" WHERE "answerEn" = '';

DO $$
BEGIN
  CREATE TYPE "MediaKind" AS ENUM ('IMAGE', 'VIDEO');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "MediaAsset" (
  "id" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "originalName" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "kind" "MediaKind" NOT NULL,
  "uploadedByAdminId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "MediaAsset_storageKey_key" ON "MediaAsset"("storageKey");
CREATE INDEX IF NOT EXISTS "MediaAsset_kind_createdAt_idx" ON "MediaAsset"("kind", "createdAt");

DO $$
BEGIN
  ALTER TABLE "MediaAsset"
    ADD CONSTRAINT "MediaAsset_uploadedByAdminId_fkey"
    FOREIGN KEY ("uploadedByAdminId") REFERENCES "Admin"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "AdminRecoveryCode" (
  "id" TEXT NOT NULL,
  "adminId" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "codeHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "maxAttempts" INTEGER NOT NULL DEFAULT 5,
  "consumedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdminRecoveryCode_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "AdminRecoveryCode_adminId_createdAt_idx" ON "AdminRecoveryCode"("adminId", "createdAt");
CREATE INDEX IF NOT EXISTS "AdminRecoveryCode_expiresAt_idx" ON "AdminRecoveryCode"("expiresAt");

DO $$
BEGIN
  ALTER TABLE "AdminRecoveryCode"
    ADD CONSTRAINT "AdminRecoveryCode_adminId_fkey"
    FOREIGN KEY ("adminId") REFERENCES "Admin"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "SiteSettings" (
  "id" TEXT NOT NULL DEFAULT 'default',
  "adminRecoveryEmail" TEXT NOT NULL DEFAULT 'sobirjonovdilshodbek1@gmail.com',
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "RateLimitBucket" (
  "key" TEXT NOT NULL,
  "count" INTEGER NOT NULL DEFAULT 0,
  "resetAt" TIMESTAMP(3) NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("key")
);

INSERT INTO "SiteSettings" ("id", "adminRecoveryEmail", "updatedAt")
VALUES ('default', 'sobirjonovdilshodbek1@gmail.com', CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- Remove only the known stock-photo review placeholders from the old seed.
DELETE FROM "Testimonial"
WHERE "photoOrVideoUrl" LIKE 'https://images.unsplash.com/%';

UPDATE "Admin"
SET "email" = 'sobirjonovdilshodbek1@gmail.com', "updatedAt" = CURRENT_TIMESTAMP
WHERE "email" = 'admin@seoh.ma'
  AND NOT EXISTS (
    SELECT 1 FROM "Admin" WHERE "email" = 'sobirjonovdilshodbek1@gmail.com'
  );

-- Databases originally created with `prisma db push` may still have the old
-- restrictive foreign-key actions. Recreate them to match the current schema.
ALTER TABLE "Product" DROP CONSTRAINT IF EXISTS "Product_brandId_fkey";
ALTER TABLE "Product" ADD CONSTRAINT "Product_brandId_fkey"
  FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "OrderItem" DROP CONSTRAINT IF EXISTS "OrderItem_orderId_fkey";
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProductVideo" DROP CONSTRAINT IF EXISTS "ProductVideo_productId_fkey";
ALTER TABLE "ProductVideo" ADD CONSTRAINT "ProductVideo_productId_fkey"
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
