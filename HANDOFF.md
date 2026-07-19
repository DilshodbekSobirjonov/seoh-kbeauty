# Video upload/admin/homepage investigation handoff

## User request

- Videos uploaded from the phone admin panel appear missing on the laptop admin panel.
- The one video visible in the laptop admin panel is not appearing on the website homepage.
- Find all related admin-panel/data/storage/rendering problems and fix them.
- Keep this file updated after every major step so another AI can continue safely.

## Current status

- Investigation started on 2026-07-19 (Asia/Seoul).
- Source/docs and live-production inspection are complete; the scoped application fix is deployed and verified in production.
- Initial worktree was clean (`git status --short` returned no entries).
- Project uses Next.js `16.2.10`, React `19.2.4`, Prisma `7.8.0`, PostgreSQL, and Cloudflare R2 through the AWS S3 SDK.
- The bundled Next.js 16 docs for forms, Server Actions, `revalidatePath`, and Route Handlers were read before editing application code.
- User explicitly authorized committing and pushing the completed fix to GitHub so Railway could auto-deploy it.
- Functional commit `81806c2` (`Fix mobile video publishing recovery`) was pushed to `origin/main`.
- Railway deployment `5b538850-9e07-42d2-b3f5-4e2c4a7d7716` became Active and reports `Deployment successful`.

## Working plan

1. Read the relevant bundled Next.js 16 documentation before modifying code.
2. Trace video upload, object storage, database writes, admin queries, and homepage queries/rendering.
3. Compare production state from the signed-in admin/store pages with code and available infrastructure tooling.
4. Implement scoped fixes and regression tests.
5. Run tests, lint, and build; then verify the affected UI/data path.

## Important constraints

- Preserve any pre-existing user changes; none were present at investigation start.
- Do not expose secrets from `.env.local`, Railway, R2, or the database in logs or this file.
- Use `apply_patch` for manual file edits.

## Findings

- Uploading a file and publishing it are separate operations:
  - `MediaUploadField` obtains an R2 signed URL, uploads the bytes, and calls `/api/admin/media/complete`, which creates a `MediaAsset` row.
  - Only a later `Post video` Server Action creates a `ProductVideo` row. The admin list and homepage query only `ProductVideo`.
- The admin and homepage both query the same `ProductVideo` table, so different lists are likely caused by deployment/data/cache state rather than separate intended data sources.
- Successful create/update/toggle/delete actions already revalidate `/admin/videos`, `/fr`, `/en`, and `/ar`.
- The local `.env.local` database URL points to `127.0.0.1:55432`; the required tunnel/service is not running, so direct production DB inspection failed with `ECONNREFUSED` and made no changes.
- The homepage hides the entire Beauty in Motion section when there are no active `ProductVideo` rows. It renders active rows regardless of whether a product is linked.
- Uploaded video assets can become orphaned if the upload completes but the user never presses `Post video`, closes the phone page, loses connectivity during the Server Action, or the action fails. The current admin UI does not show/recover these completed-but-unpublished uploads.
- Live production was inspected through the signed-in Railway, Cloudflare R2, admin, and storefront pages:
  - PostgreSQL has exactly one `ProductVideo` row: active, linked to Anua Peach 70 Niacin Serum, created `2026-07-19 07:46:13` UTC.
  - PostgreSQL has exactly one `MediaAsset` with `kind = VIDEO`, created three seconds earlier for `FF5B5203-2FA6-4026-9ED5-8BE0A12BB2F5.mov` (463,736 bytes).
  - R2 contains exactly one object under `video/2026/07/`, matching that database asset. There are no recoverable phone-upload video objects or unreferenced video asset rows in production.
  - R2 CORS correctly allows `PUT` from `https://seoh-kbeauty-production.up.railway.app` with the `Content-Type` header.
  - The production media endpoint returns correct `206 Partial Content` responses for both `Range: bytes=0-1` and Safari-style suffix ranges (`bytes=-500`).
  - The laptop storefront tab was stale and still displayed three earlier videos. A hard reload immediately changed it to the same single Anua video shown in admin. The current published video is present on the website and its media endpoint works.
- Actual user-visible problems to fix:
  1. The two-phase UI makes “upload complete” look finished even though the user must still press `Post video`; leaving the phone page can strand a completed asset.
  2. The admin page provides no view or recovery action for completed video assets that were not published.
  3. Mobile browsers can report camera video MIME types as blank, generic, or `video/x-m4v`; the current exact MIME allowlist can reject otherwise valid MP4/MOV files before upload.
  4. Cross-device/open-tab data looks inconsistent until the page is refreshed; the panel gives no explicit refresh affordance or explanation.

## Changes made

- Added `src/lib/upload-file.ts` to normalize mobile camera MIME aliases and infer MP4/MOV/WebM MIME types when a browser reports a blank or generic type.
- Updated `MediaUploadField` to use the normalized MIME type consistently for the presign request and R2 `PUT` header.
- Added a before-unload warning after a file reaches storage but before its containing form is successfully saved/reset.
- Added a prominent configurable completion message; the video panel now says that `Post video` is still required and warns not to close the page.
- Updated the video file picker to accept `.m4v` and common mobile MIME aliases.
- Added an `Uploaded but not posted` recovery section to `/admin/videos`. It finds unreferenced `MediaAsset` video rows and lets an admin preview, optionally link a product, post, or delete each file.
- Added a `Refresh list` client button and cross-device refresh guidance to the video admin header.
- Replaced three hard-coded locale revalidations with `revalidatePath('/[locale]', 'page')`, matching the Next.js 16 dynamic route API.
- Added focused MIME-normalization regression tests in `tests/upload-file.test.ts`.

## Verification

- `git diff --check`: passed.
- `npm test`: passed, 38 tests / 0 failures.
- `npm run lint`: passed with no warnings/errors.
- `npm run build`: passed on Next.js `16.2.10`; TypeScript passed and `/[locale]`, `/admin/videos`, and all media routes are dynamic server-rendered routes.
- Production read-only verification completed before code changes:
  - Admin and store show the same single Anua video after the store is reloaded.
  - `/api/media/cmrrhrsyt00000pnxzd6pl4f6` returned valid partial-content responses for normal and suffix byte ranges.
- Post-deployment verification:
  - `GET https://seoh-kbeauty-production.up.railway.app/api/health` returned HTTP `200` with `{"status":"ok","version":"81806c2"}`.
  - Reloading production `/admin/videos` showed the new `Refresh list` button and cross-device guidance.
  - The existing active Anua video remained present in the production admin list.

## Next action

- Re-upload each missing phone video in production and wait for `Upload stored`; then tap `Post video` before leaving the page. Refresh any already-open storefront tab. If a future upload reaches storage without being posted, use the new `Uploaded but not posted` recovery section.
