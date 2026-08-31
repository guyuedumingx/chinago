# Implementation Plan — Ordered Work Packages

The coding agent should execute these in order. Do not skip to later product features while an earlier gate is red.

## WP0 — Reproducible workspace

**Goal:** install/run current starter.

Deliverables:

- package lock committed;
- dependency versions compatible;
- mobile boots on iOS;
- mobile boots on Android;
- Worker local dev starts;
- D1 migration applies from zero;
- smoke/typecheck pass.

Gate: no unresolved build/type/runtime blockers.

## WP1 — Resolution domain v2

Deliverables:

- `Place`, `PlaceResult`, `Candidate`, `Evidence`, `ResolutionStatus` types;
- OpenAPI-aligned API response;
- resolution ID separate from place ID;
- stable API error codes;
- DB migration for v2 resolution fields;
- fixtures/tests.

Gate: mobile can render four status states from fixtures.

## WP2 — Deterministic resolver

Deliverables:

- extractor strict JSON;
- query generator;
- AMap provider adapter;
- normalization;
- deterministic candidate scorer;
- contradiction logic;
- ambiguity margin;
- optional LLM reranker;
- structured evidence.

Gate: resolver unit tests including chain branches pass.

## WP3 — P0 mobile UX

Deliverables:

- final Decode screen;
- image/text/link flow;
- city hint;
- resolver progress;
- candidate chooser;
- result detail;
- taxi fullscreen;
- copy/map/save;
- feedback;
- local recents;
- offline/errors;
- accessibility.

Gate: full guest E2E smoke on iOS/Android.

## WP4 — Backend hardening

Deliverables:

- input size/mime validation;
- SSRF-safe URL preview or remote preview disabled;
- rate limit policy;
- structured logging;
- idempotency;
- provider timeouts/retries;
- raw media retention off by default;
- privacy-safe DB storage.

Gate: security acceptance list in `09_TEST_ACCEPTANCE.md` passes.

## WP5 — Benchmark

Deliverables:

- benchmark JSONL schema;
- minimum 50 curated cases;
- offline fixture runner;
- live provider runner;
- metrics report.

Gate: exact branch top-1 >= 85% on resolvable benchmark or scope is reduced until achieved.

## WP6 — Cloudflare staging/production

Deliverables:

- staging resources;
- production D1/Worker bindings;
- migrations;
- secrets;
- health check;
- production smoke;
- rollback notes.

Gate: deployed API successful on real device.

## WP7 — Analytics validation

Deliverables:

- event taxonomy implemented;
- decode funnel query/report;
- action rate;
- second decode;
- feedback/correction dashboard/query.

Gate: owner can inspect whether P0 is working without reading raw logs.

## WP8 — Clerk cloud sync (P1)

Only after WP0–WP7 are stable.

Deliverables:

- hosted/native sign-in;
- Worker auth;
- guest migration;
- cloud saved sync;
- account/data deletion.

Gate: guest flow remains fully usable.

## WP9 — Monetization experiment

Only after behavioral validation.

Deliverables first:

- fake-door offer;
- price/benefit event tracking;
- manual willingness-to-pay test.

Do not implement IAP/Paddle until owner decides from data.

