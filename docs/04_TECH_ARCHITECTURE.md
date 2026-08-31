# 04 — Technical Architecture

## 1. Target stack

### Mobile

- React Native
- Expo
- TypeScript
- Expo Router
- iOS + Android
- system-native UI patterns where possible
- local persistence with Expo SQLite or a thin storage abstraction
- Clerk for optional sign-in

### Backend

- Cloudflare Workers
- Hono
- Cloudflare D1
- Cloudflare R2
- Cloudflare Workers AI
- Cloudflare observability/logging
- optional Cloudflare AI Gateway for future external-model routing

### External structured provider

- AMap Web Service for China POI candidate lookup/verification in the initial implementation.
- Provider must be wrapped behind an interface so a second data source can be introduced later.

## 2. High-level topology

```text
                  ┌──────────────────────┐
                  │ React Native Mobile  │
                  │ iOS / Android        │
                  └──────────┬───────────┘
                             │ HTTPS
                             ▼
                  ┌──────────────────────┐
                  │ Cloudflare Worker    │
                  │ Hono API             │
                  └───┬──────┬──────┬───┘
                      │      │      │
             ┌────────┘      │      └─────────┐
             ▼               ▼                ▼
        ┌─────────┐      ┌─────────┐     ┌───────────┐
        │ D1      │      │ R2      │     │ Workers AI│
        │ domain  │      │ optional│     │ extraction│
        │ data    │      │ source  │     │ / ranking │
        └─────────┘      └─────────┘     └─────┬─────┘
                                               │
                                               ▼
                                         ┌──────────┐
                                         │ AMap POI │
                                         │ provider │
                                         └──────────┘
```

## 3. Architecture principles

### Monorepo, not microservices

Keep mobile + API in one repository. Do not split services until operational pressure exists.

### Domain-first contracts

The mobile app consumes normalized domain DTOs. It must not know AMap response shapes or Workers AI output formats.

### Provider adapters

Use interfaces for:

- `VisionExtractor`
- `PoiSearchProvider`
- `CandidateRanker`
- `AuthVerifier`
- `EntitlementProvider`
- `MediaStore`

This keeps Cloudflare as the infrastructure owner without coupling domain logic to one model/provider.

### Guest-first identity

Every installation gets a random `clientId` stored locally. Anonymous events/resolutions can reference that client ID. When the user signs in, saved data can be migrated/linked to Clerk `userId`.

Do not use device fingerprinting.

### Local-first saved place UX

P0 saves locally immediately. P1 syncs in the background when authenticated. Network failure must not prevent a save action.

### Secrets

Provider keys exist only as Worker secrets or Cloudflare-managed bindings. Never use `EXPO_PUBLIC_*` for secrets.

## 4. Suggested source layout

```text
apps/
  mobile/
    app/
    src/
      components/
      features/
        decode/
        places/
        saved/
        auth/
      lib/
      store/
      theme/
      types/
  api/
    src/
      routes/
      domain/
      services/
      providers/
      repositories/
      middleware/
      lib/
    migrations/
packages/
  contracts/          # optional once shared schemas become stable
  domain/             # optional, pure TS types only
```

Avoid premature shared packages if they complicate Expo bundling. A small duplicated DTO type is acceptable until contracts stabilize.

## 5. API boundaries

Core public/guest routes:

- `GET /health`
- `POST /v1/resolve`
- `GET /v1/resolutions/:id`
- `POST /v1/resolutions/:id/feedback`
- `POST /v1/events` only if event batching is separated from domain actions

Authenticated routes:

- `GET /v1/me`
- `GET /v1/saved`
- `POST /v1/saved`
- `DELETE /v1/saved/:placeId`
- `GET /v1/trips` (P1)
- `POST /v1/trips` (P1)

Admin/ops should not be exposed in the mobile API without explicit protection.

## 6. Performance targets

P0 targets, not hard SLAs:

- API health p95 < 300ms.
- Text-only resolution ideal p50 < 3s, p95 < 8s.
- Screenshot resolution ideal p50 < 5s, p95 < 12s.
- Return useful timeout state rather than keeping users on indefinite loading.
- Place detail screen opens from local saved data instantly.

## 7. Reliability and retries

- Generate idempotency key for each resolution request from client request UUID.
- Do not double-charge quota or duplicate DB rows on network retries.
- Provider network calls use bounded retries with jitter for retryable failures only.
- Circuit-breaker behavior can be simple: fail structured verification and downgrade status rather than fail the entire request where useful.

## 8. Rate limiting and abuse

Initial controls:

- anonymous per-client and per-IP rate limits;
- body/image size limit;
- accepted image mime types only;
- URL fetch allowlist/SSRF protection if server-side previews are supported;
- timeout external fetches;
- no arbitrary remote file proxying;
- authenticated higher quotas later.

## 9. Observability

Log structured events with:

- request ID;
- resolution ID;
- anonymous client/user ID hash/reference;
- input type;
- provider latency;
- candidate count;
- status;
- confidence;
- error code;
- total latency.

Never log raw screenshots, auth tokens or full private input by default.

## 10. Versioning

Use `/v1` API. Avoid versioning every internal service. Backward-compatible response additions are allowed; breaking changes require `/v2` or a negotiated client version.

