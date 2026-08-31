# 13 — Current Starter Code Audit

> Implementation update: the trustworthy resolution-contract work in items 1–8 and 11 below has now been implemented in the starter. The numbered findings remain as historical acceptance criteria; `docs/contracts/openapi.yaml`, migration `0002_resolution_contract_v2.sql`, and the resolver tests describe the current behavior. Live-provider benchmarking, real-device builds, production rate limiting, and account-backed cloud sync remain open.

The current repository is useful scaffolding, but it should not be treated as production-ready. The next coding agent should fix these items before broad feature work.

## Good foundations already present

- Expo Router mobile shell for iOS/Android.
- Guest-friendly Decode/Saved/Profile navigation.
- Screenshot/text/link input path.
- Cloudflare Worker + Hono.
- D1/R2/Workers AI bindings.
- AMap structured POI search adapter.
- Clerk backend verifier scaffold.
- Provider-neutral entitlement table.
- Raw image storage disabled by default.
- Basic smoke configuration.

## Required refactors

### 1. Replace old verification model

Current code uses:

- `verified-poi`
- `candidate`
- `ai-only`

Target contract uses:

- `verified`
- `likely`
- `ambiguous`
- `unverified`

And separates `verificationStatus` from numeric `confidence`.

Do this as an explicit migration across API, mobile, DB and tests.

### 2. Do not auto-verify a single AMap candidate

Current `rankAmapCandidates()` can assign ~0.92 when a single candidate contains the extracted name. This is unsafe for chain branches and weak searches.

Implement deterministic feature scoring + branch/city contradiction logic. A single provider result is not automatically a verified exact branch.

### 3. Add ambiguity response

Current response returns one `PlaceResult`. It cannot represent 2–5 plausible branches.

Implement the draft OpenAPI `PlaceResult` with candidate list and `ambiguous` status.

### 4. Place ID vs resolution ID

Current mobile navigates using `place.id` and the API loses the first-class resolution ID in the success body. Feedback/quality work needs a stable `resolutionId` distinct from canonical `place.id`.

### 5. URL preview needs SSRF protection

Current `fetchPagePreview()` checks only `http/https` and follows redirects. It needs protection against:

- localhost/private/link-local addresses;
- redirect into private networks;
- excessive content/redirects;
- unexpected DNS/IP behavior.

If robust URL fetching is not ready for P0, degrade link input to extracting useful text from the URL and ask user for a screenshot.

### 6. Raw input retention

Current `persistResolution()` can store full non-image input text. Product privacy direction is to minimize raw content. Store derived/redacted clues unless raw input retention has a defined purpose/policy.

### 7. AI model declaration drift

`ARCHITECTURE.md` previously referenced one Workers AI model while code uses another. Do not hard-code product docs around one model. Choose the actual model via benchmark and keep it configurable.

### 8. Evidence/provenance structure

Current response has `sourceSummary` prose. Replace/augment with structured evidence:

- structured provider verified boolean;
- match reasons;
- warnings;
- last checked timestamp.

### 9. Save architecture

Current P0 local save is fine. Server saved route exists but guest-to-Clerk migration and DTO normalization need implementation before enabling cloud sync.

### 10. Analytics consistency

Current backend records some decode events. Add stable event taxonomy from `08_ANALYTICS_VALIDATION.md`, request/session IDs and action events from mobile.

### 11. API error model

Current errors are mostly freeform strings. Add stable error codes (`INVALID_INPUT`, `TOO_LARGE`, `RATE_LIMITED`, `PROVIDER_UNAVAILABLE`, `RESOLUTION_FAILED`) while preserving friendly user-facing messages in the client.

### 12. Production dependency verification

Because the original execution environment could not complete npm registry installation, the next agent must first:

```bash
npm install
npm run check
npm run smoke
npm run verify:api
```

Then run Expo development builds on iOS/Android and fix any SDK/API mismatch before feature expansion.

## Suggested first PR/commit from next agent

Title:

`refactor: align resolver with trustworthy resolution contract`

Contents:

1. migrate types/statuses;
2. add resolution ID to result;
3. add candidate array and ambiguity UI;
4. deterministic ranker;
5. DB migration 0002;
6. resolver unit fixtures;
7. SSRF-safe URL behavior or disable server fetch temporarily;
8. tests.
