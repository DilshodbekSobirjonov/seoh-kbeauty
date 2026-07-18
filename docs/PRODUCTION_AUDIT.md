# Production audit

Audit date: 2026-07-18

## Corrected defects

- Removed the hard-coded fallback JWT secret and added session version checks.
- Added login, recovery, contact, checkout, and upload rate limits backed by PostgreSQL.
- Added single-use email recovery codes, expiry, attempt limits, password policy, and session invalidation.
- Made the default admin/recovery email configurable in the admin settings page.
- Removed seeded stock-photo client testimonials and fabricated review totals.
- Added a dedicated review screenshot page and file-upload workflow.
- Replaced URL-entry upload forms with verified Cloudflare R2 file uploads for products, brand logos, reviews, and videos.
- Added file-size/type allowlists, short-lived upload grants, server-side object verification, and file-signature checks.
- Fixed product cards that linked to the shop instead of the selected product.
- Added product editing, visibility, archive/delete safety, multi-image uploads, and validation.
- Added brand/category editing and safe deletion rules.
- Added video/review visibility and deletion controls.
- Added missing mobile admin navigation and removed the admin link from public navigation.
- Made checkout totals authoritative on the server, validated quantities, merged duplicate cart rows, reserved stock atomically, and added idempotency.
- Added valid order-state transitions, automatic COD payment status, and stock restoration on cancellation.
- Corrected dashboard revenue and pending-order metrics to use all authoritative records.
- Added English FAQ fields instead of showing French answers to English visitors.
- Added a database-aware health check, a standard Next.js Node server build compatible with Railway Railpack, pre-deploy migrations, secure response headers, and Railway restart policy.
- Removed global text-selection blocking and added reduced-motion support.
- Localized previously hard-coded storefront copy in French, English, and Arabic, fixed locale-preserving links, and added accessible form labels and control names.
- Replaced decorative product thumbnails with a keyboard-accessible image gallery and removed duplicate add-to-cart controls.
- Prevented a signed but database-invalid or session-revoked admin token from rendering protected admin content.
- Made production seeding non-destructive: existing admin credentials, settings, FAQs, brands, categories, and inventory are preserved, and demo inventory is opt-in only.
- Added a guarded Railway migration bootstrap that fingerprints the exact legacy `db push` schema before baselining it, refuses unknown non-empty schemas, and otherwise uses normal Prisma migration deployment.

## Production storefront UX research applied

The implementation was checked against current Moroccan K-beauty storefront patterns, including [K-Beauty Maroc](https://kbeauty-maroc.com/pages/livraison-paiement), [Beautizshop](https://beautizshop.com/en/collections/livraison-rapide-k-beauty-maroc), [Epeul](https://epeul.com/en/), and [Tofitri](https://www.tofitri.ma/).

Patterns applied where they fit SEOH's real operating model:

- A prominent authenticity, Morocco delivery, COD, and support trust bar.
- Guest checkout without a forced customer account.
- Brand, category, and skin-concern discovery filters.
- Category spotlights, direct product-card add-to-cart, visible stock handling, and a usable multi-image product gallery.
- Clear delivery/COD reassurance on product and checkout pages.
- FAQ, contact, story, and verified review-screenshot content that does not invent ratings, sales, or customer claims.
- A free-shipping threshold announcement consistent with the configured SEOH offer.

Account creation, fabricated best-seller rankings, discount claims, and fake review totals were deliberately not copied.

## Runtime verification completed

- Applied every Prisma migration to a fresh PostgreSQL 17 database, reran deployment with no pending migrations, and verified repeat seeding preserves production edits and credentials.
- Rendered every storefront and admin route from the optimized production build.
- Exercised admin login, settings changes, product/cart/checkout, order transitions, cancellation restocking, and logout behavior through the browser UI.
- Verified checkout idempotency returns one order, server pricing rejects client price spoofing, insufficient stock returns `409`, and cancellation restores stock only once.
- Exercised recovery against an isolated SMTP server: unknown emails received the generic response, invalid codes failed, the valid six-digit code rotated the password, consumed all codes, invalidated the old session, rejected the old password, and accepted the new password.
- Verified a correctly signed session for an invalid database admin is redirected from protected admin content.
- Verified R2 presigning produces a ten-minute AWS Signature V4 URL for bucket `seohk` on the configured account host. A live object PUT/HEAD/signature test still requires the deployment-only R2 access key and secret.
- Passed ESLint, TypeScript/Next.js production build, Prisma validation/generation, dependency audit, translation-key parity, configuration parsing, and whitespace checks.

## Operational configuration still required

These values cannot safely be committed and must be supplied in Railway:

- PostgreSQL `DATABASE_URL`.
- Independent `JWT_SECRET` and `RESET_CODE_SECRET` values.
- Cloudflare R2 Access Key ID and Secret Access Key scoped to bucket `seohk`.
- Gmail SMTP credentials (or another authenticated relay).
- The final `NEXT_PUBLIC_SITE_URL`.

Cloudflare R2 must also have the production origin added to its CORS policy. These are deployment credentials/settings, not missing application code.

## Release acceptance checklist

- Apply migrations to a staging copy of the Railway database.
- Sign in with the configured admin email.
- Request and use a real recovery code from Gmail.
- Upload one product image, one review screenshot, and one MP4; verify each after a redeploy.
- Create/edit/archive a product and verify storefront visibility.
- Place a cash-on-delivery order, retry the same request, and verify only one order exists.
- Move the order through Confirmed → Shipped → Delivered and verify payment becomes Paid.
- Cancel a separate pending order and verify stock is restored once.
- Verify French, English, and Arabic navigation, checkout, FAQs, and RTL layout on the final domain.
- Configure Railway health check `/api/health`, backups, staging, and production alerts.
