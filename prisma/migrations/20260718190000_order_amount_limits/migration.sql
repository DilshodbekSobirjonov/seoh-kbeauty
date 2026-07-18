ALTER TABLE "SiteSettings"
  ADD COLUMN IF NOT EXISTS "minimumOrderAmount" DOUBLE PRECISION NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS "maximumOrderAmount" DOUBLE PRECISION NOT NULL DEFAULT 50000;

DO $$
BEGIN
  ALTER TABLE "SiteSettings"
    ADD CONSTRAINT "SiteSettings_order_amount_limits_check"
    CHECK (
      "minimumOrderAmount" >= 0.01
      AND "maximumOrderAmount" >= "minimumOrderAmount"
      AND "maximumOrderAmount" <= 1000000
    );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
