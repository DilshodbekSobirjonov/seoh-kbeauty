ALTER TABLE "SiteSettings"
ADD COLUMN "resendApiKeyEncrypted" TEXT,
ADD COLUMN "resendFromEmail" TEXT;

ALTER TABLE "ContactMessage"
ADD COLUMN "notificationSentAt" TIMESTAMP(3);
