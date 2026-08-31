# 10 — Deployment Runbook

## Environments

Use at least:

- local;
- preview/staging;
- production.

Avoid pointing development builds at production by default.

## Cloudflare resources

Production target:

- Worker: `chinago-api`;
- D1: `chinago`;
- R2: `chinago-media` only if media retention is enabled/needed;
- Workers AI binding: `AI`;
- environment secrets for AMap and Clerk backend configuration.

Consider separate staging names:

- `chinago-api-staging`;
- `chinago-staging` D1;
- `chinago-media-staging`.

## Initial Cloudflare setup

From `apps/api` after authenticating Wrangler:

```bash
npm install
npx wrangler whoami
npx wrangler d1 create chinago
npx wrangler r2 bucket create chinago-media
```

Insert returned D1 ID into the production environment config rather than committing account secrets.

Set secrets through Wrangler/Cloudflare dashboard, never `.env` committed to git.

Example categories:

- `AMAP_WEB_KEY`
- Clerk backend/JWKS configuration as required by the implemented verifier
- optional external model keys later

Apply migrations:

```bash
npx wrangler d1 migrations apply chinago --remote
```

Deploy:

```bash
npm run deploy
```

Verify:

- `/health` returns healthy;
- test guest text resolution;
- verify D1 row;
- confirm no raw image persisted when storage flag is false.

## Mobile environments

Suggested Expo env values:

```env
EXPO_PUBLIC_API_URL=https://api.example.com
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
```

Only publishable/non-secret values may use `EXPO_PUBLIC_`.

## EAS

Keep `eas.json` profiles for:

- development;
- preview/internal;
- production.

Before production:

- final iOS bundle identifier;
- final Android package;
- app icons/splash;
- Apple/Google signing handled through EAS/account setup;
- Clerk native application identifiers match the final IDs.

## CI

Minimum CI should:

1. install dependencies with lockfile;
2. typecheck mobile/API;
3. run unit/smoke tests;
4. apply D1 migrations to local test DB;
5. dry-run Worker deploy;
6. optionally build Expo preview on release branches.

Do not require production secrets for pull-request CI.

## Secrets management

Never commit:

- Cloudflare API tokens;
- Clerk secret keys;
- Apple private keys;
- Google service account keys;
- AMap server key;
- Paddle API keys/webhook secrets.

Commit `.env.example` only.

## Domain/API

A future custom domain is recommended for stability, e.g. `api.<brand-domain>` instead of hard-coding a workers.dev URL into production clients.

## Migrations in production

Deployment order for backward-compatible schema changes:

1. deploy additive migration;
2. deploy API compatible with old/new clients;
3. deploy mobile update;
4. only later remove deprecated fields if truly needed.

Mobile clients update slowly, so never deploy a breaking API/schema assumption without compatibility.

## Rollback

- Worker: redeploy previous known-good commit/build.
- D1: prefer forward-fix migration; do not assume destructive migration rollback is safe.
- mobile: backend should tolerate prior app versions; store binary rollback is slow.

