-- AlterTable: Convert money columns from Float to Decimal(12,2)
ALTER TABLE "Product"
ALTER COLUMN "price" TYPE DECIMAL(12,2)
USING ROUND("price"::numeric, 2);

ALTER TABLE "Order"
ALTER COLUMN "totalAmount" TYPE DECIMAL(12,2)
USING ROUND("totalAmount"::numeric, 2);

ALTER TABLE "OrderItem"
ALTER COLUMN "priceAtOrder" TYPE DECIMAL(12,2)
USING ROUND("priceAtOrder"::numeric, 2);

ALTER TABLE "SiteSettings"
ALTER COLUMN "minimumOrderAmount" TYPE DECIMAL(12,2)
USING ROUND("minimumOrderAmount"::numeric, 2);

ALTER TABLE "SiteSettings"
ALTER COLUMN "maximumOrderAmount" TYPE DECIMAL(12,2)
USING ROUND("maximumOrderAmount"::numeric, 2);

-- AlterTable: Add requestHash to Order for idempotency verification
ALTER TABLE "Order" ADD COLUMN "requestHash" TEXT;

-- AlterTable: Remove hardcoded default from adminRecoveryEmail
ALTER TABLE "SiteSettings" ALTER COLUMN "adminRecoveryEmail" SET DEFAULT '';

-- CreateIndex: Order indexes for pagination and filtering
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");

-- CreateIndex: OrderItem index for product lookups
CREATE INDEX "OrderItem_productId_idx" ON "OrderItem"("productId");

-- CreateIndex: Product indexes for category and brand filtering
CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");
CREATE INDEX "Product_brandId_idx" ON "Product"("brandId");

-- CreateIndex: Product composite index for storefront queries (isActive + createdAt)
CREATE INDEX "Product_isActive_createdAt_idx" ON "Product"("isActive", "createdAt");
