# ChinaGo — AI Implementation Handoff

This repository is a product + implementation handoff. The next coding agent should treat the documents in this repository as the source of truth.

## Read in this order

1. `PRODUCT.md` — product positioning and hard scope boundary.
2. `docs/01_PRODUCT_STRATEGY.md` — user, problem, value proposition, business model and flywheel.
3. `docs/02_SCOPE_ROADMAP.md` — P0/P1/P2 features and what must not be built yet.
4. `docs/03_UX_INFORMATION_ARCHITECTURE.md` — navigation, screens and user flows.
5. `docs/design/DESIGN_SYSTEM.md` and `docs/design/tokens.json` — visual rules.
6. `docs/04_TECH_ARCHITECTURE.md` — mobile/backend architecture and engineering principles.
7. `docs/05_AI_RESOLUTION_PIPELINE.md` — the core product algorithm.
8. `docs/contracts/openapi.yaml` and `docs/contracts/place-result.schema.json` — API contracts.
9. `docs/06_DATA_MODEL.md` — database model and migrations.
10. `docs/07_AUTH_BILLING_PRIVACY.md` — Clerk, guest mode, billing and privacy.
11. `docs/08_ANALYTICS_VALIDATION.md` — metrics and market validation.
12. `docs/09_TEST_ACCEPTANCE.md` — release gates and acceptance criteria.
13. `docs/10_DEPLOYMENT_RUNBOOK.md` — Cloudflare + Expo/EAS deployment.
14. `docs/handoff/IMPLEMENTATION_PROMPT.md` — direct prompt for a coding agent.

## Product sentence

> **ChinaGo turns a place discovered online into an exact, usable place in China.**

The first wedge is not a generic travel planner. A traveler pastes a link/text or uploads a screenshot. ChinaGo identifies the exact Chinese POI/branch, returns the Chinese name/address and lets the traveler save or open it in a China-usable map.

## P0 goal

Ship a reliable iOS + Android beta in which a guest user can:

1. upload a screenshot OR paste text/link;
2. get an exact/likely/ambiguous China place result;
3. see provenance and confidence;
4. copy the Chinese place name/address/taxi text;
5. open the place in AMap (and fall back safely);
6. save it locally;
7. optionally sign in with Clerk and sync saved places;
8. send correction feedback when the match is wrong.

## Hard engineering rules

- React Native + Expo + TypeScript for iOS/Android.
- Cloudflare owns the backend surface: Workers + Hono, D1, R2, Workers AI; external AI may later go through Cloudflare AI Gateway.
- Clerk handles identity. Core decode must work without an account.
- Never expose provider secrets in the mobile bundle.
- Never let an LLM alone claim an exact physical place. Structured POI verification is required for high-confidence results.
- Separate `confidence` from `verificationStatus`.
- Do not persist raw user screenshots by default.
- Billing must be provider-agnostic. iOS digital functionality uses Apple IAP; Android uses Play Billing; web can use Paddle.
- Do not implement billing before the core usage metrics justify it.
- Do not build a full map, booking engine, train system, general translator, generic chatbot or full itinerary planner in P0.

## P0 release gate

A build is not P0-complete until:

- iOS and Android development builds install and launch;
- `POST /v1/resolve` works against a deployed Cloudflare Worker;
- D1 migrations run remotely;
- 50 curated benchmark inputs are tested;
- exact-branch top-1 accuracy on the benchmark is at least 85% for resolvable cases;
- ambiguous cases are surfaced instead of silently guessed;
- guest save/copy/map actions work;
- no secrets are present in git or app assets;
- core analytics events arrive in the backend;
- deletion/retention behavior is documented and testable.

## Current code status

The repository already contains a starter Expo mobile app and Cloudflare Worker API. Treat it as scaffolding, not finished product. The next agent should first run dependency installation, typecheck and smoke tests, then repair incompatibilities before adding features.

