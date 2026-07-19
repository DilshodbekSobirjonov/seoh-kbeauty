ALTER TABLE "Testimonial"
ADD COLUMN IF NOT EXISTS "submissionKey" TEXT;

ALTER TABLE "ContactMessage"
ADD COLUMN IF NOT EXISTS "submissionKey" TEXT;

ALTER TABLE "AdminRecoveryCode"
ADD COLUMN IF NOT EXISTS "requestKey" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "Testimonial_submissionKey_key"
ON "Testimonial"("submissionKey");

CREATE UNIQUE INDEX IF NOT EXISTS "ContactMessage_submissionKey_key"
ON "ContactMessage"("submissionKey");

CREATE UNIQUE INDEX IF NOT EXISTS "AdminRecoveryCode_requestKey_key"
ON "AdminRecoveryCode"("requestKey");

CREATE INDEX IF NOT EXISTS "RateLimitBucket_resetAt_idx"
ON "RateLimitBucket"("resetAt");
