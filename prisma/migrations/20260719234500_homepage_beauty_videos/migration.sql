ALTER TABLE "ProductVideo"
ADD COLUMN "submissionKey" TEXT;

ALTER TABLE "ProductVideo"
DROP CONSTRAINT IF EXISTS "ProductVideo_productId_fkey";

ALTER TABLE "ProductVideo"
ALTER COLUMN "productId" DROP NOT NULL;

ALTER TABLE "ProductVideo"
ADD CONSTRAINT "ProductVideo_productId_fkey"
FOREIGN KEY ("productId") REFERENCES "Product"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

CREATE UNIQUE INDEX "ProductVideo_submissionKey_key"
ON "ProductVideo"("submissionKey");
