# SEOH K-Beauty

Production-oriented multilingual K-Beauty storefront for Morocco. The application uses Next.js 16, PostgreSQL/Prisma, cash on delivery, a secured admin panel, Cloudflare R2 uploads, and Gmail-based admin password recovery.

Customer accounts and online payments are intentionally not part of this product. Checkout is guest-only and payment is collected on delivery.

## Local setup

Requirements: Node.js 20+ and PostgreSQL.

1. Run `npm ci`.
2. Copy `.env.example` to `.env` and replace every placeholder.
3. Run `npm run db:migrate`.
4. For a new database only, set a strong `ADMIN_INITIAL_PASSWORD` and run `npm run db:seed`. Demo products are skipped unless `SEED_DEMO_CATALOG=true` is explicitly set for local or staging use.
5. Run `npm run dev` and open `http://localhost:3000`.

Never commit `.env`, Gmail App Passwords, R2 secrets, or database credentials.

## Cloudflare R2 uploads

The account ID and bucket name are set via environment variables (`R2_ACCOUNT_ID`, `R2_BUCKET_NAME`). The S3 client endpoint must not include the bucket path:

`https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com`

In Cloudflare, create an R2 API token with Object Read & Write permission scoped only to your bucket. Add the generated Access Key ID and Secret Access Key to Railway using the `R2_*` variables in `.env.example`.

Direct browser uploads use short-lived, content-type-restricted presigned PUT URLs. In the R2 bucket settings, add a CORS policy based on `cloudflare-r2-cors.example.json` and replace the example production origin with the exact deployed domain. Keep `http://localhost:3000` only if local upload testing is needed.

The R2 S3 API remains private. Public media is streamed through `/api/media/:id`, which provides immutable cache headers and byte-range support for video playback.

## Admin recovery email

The initial sign-in address is set via the `ADMIN_EMAIL` environment variable during seed. Both the login and recovery addresses can be changed under Admin → Settings after confirming the current password.

For Gmail SMTP:

1. Enable two-step verification on the sending Google account.
2. Create a Google App Password.
3. Set `SMTP_USER` and `SMTP_APP_PASSWORD` in Railway. Do not use the normal Gmail password.

Recovery codes are single-use, expire after 10 minutes, have attempt limits, are rate-limited by email/IP, and invalidate existing admin sessions after a password reset.

## Railway deployment

1. Attach a Railway PostgreSQL service and set `DATABASE_URL` using its reference variable.
2. Add all production variables listed in `.env.example`.
3. Configure the R2 CORS production origin before testing uploads.
4. Deploy. `railway.json` builds the standalone Next.js server, runs the guarded `db:deploy` migration workflow before release, starts on Railway's injected `PORT`, and checks `/api/health`. The migration workflow verifies and baselines the exact legacy `db push` schema once; empty and already-migrated databases use normal Prisma migrations.
5. Run `npm run db:seed` once if the production database has no admin. The production seed does not create or overwrite product inventory unless the demo flag is explicitly enabled.

Use separate Railway environments and databases for staging and production. Enable PostgreSQL backups and alerting before accepting real orders.

## Verification

- `npm run lint`
- `npm run build`
- `npm audit --omit=dev`

Known transitive advisories in framework-pinned PostCSS and Hono packages are resolved with narrow `overrides` in `package.json`. Re-run the audit during every dependency update and do not use `npm audit fix --force` without reviewing its proposed framework changes.

See `docs/PRODUCTION_AUDIT.md` for the project audit and the operational acceptance checklist.
