# Implementation Prompt for Codex / Claude / Other Coding Agent

Copy everything below this line into the coding agent after giving it access to the repository.

---

You are the lead engineer implementing **ChinaGo**, a React Native iOS/Android app with a Cloudflare backend.

Your task is to take the existing starter repository to a working P0 beta. Do not redesign the product into a generic travel app.

## First: read the product/engineering source of truth

Read these files before editing code:

1. `START_HERE.md`
2. `PRODUCT.md`
3. `docs/01_PRODUCT_STRATEGY.md`
4. `docs/02_SCOPE_ROADMAP.md`
5. `docs/03_UX_INFORMATION_ARCHITECTURE.md`
6. `docs/design/DESIGN_SYSTEM.md`
7. `docs/04_TECH_ARCHITECTURE.md`
8. `docs/05_AI_RESOLUTION_PIPELINE.md`
9. `docs/contracts/openapi.yaml`
10. `docs/contracts/place-result.schema.json`
11. `docs/06_DATA_MODEL.md`
12. `docs/07_AUTH_BILLING_PRIVACY.md`
13. `docs/08_ANALYTICS_VALIDATION.md`
14. `docs/09_TEST_ACCEPTANCE.md`
15. `docs/10_DEPLOYMENT_RUNBOOK.md`
16. `docs/13_CURRENT_CODE_AUDIT.md`

If the existing implementation conflicts with these docs, treat the docs as intended target behavior unless doing so would violate an external platform requirement. If you discover such a conflict, document it as an ADR before changing product scope.

## Product boundary

ChinaGo's P0 job is:

> A traveler uploads a screenshot or pastes a place/link/name and gets the exact/likely Chinese POI, branch and address with honest confidence, map/copy/taxi actions and save behavior.

Do not implement:

- full trip planner;
- booking;
- generic chatbot;
- own map/navigation;
- social feed;
- menu translator;
- forced login;
- payments.

## Required technology

- React Native + Expo + TypeScript.
- iOS + Android.
- Expo Router.
- Cloudflare Workers + Hono.
- Cloudflare D1.
- Cloudflare R2 only when needed; raw screenshots off by default.
- Cloudflare Workers AI for extraction/ranking initially, behind an adapter.
- AMap structured POI provider behind an adapter.
- Clerk for optional auth/cloud sync.
- Provider-neutral future entitlement model.

## Step 1 — make the repository actually runnable

Before new features:

1. install dependencies with a lockfile;
2. run `npm run check`;
3. run `npm run smoke`;
4. run Worker dry-run/local dev;
5. run iOS development build/simulator;
6. run Android development build/emulator;
7. fix all dependency/SDK/runtime issues;
8. commit those fixes separately.

Do not hide errors with `any`, `@ts-ignore` or disabled checks unless documented and unavoidable.

## Step 2 — refactor the resolver contract

The current code has an older `verified-poi/candidate/ai-only` model. Migrate to the contract in `docs/contracts/openapi.yaml`:

- `verified`
- `likely`
- `ambiguous`
- `unverified`

Keep numeric confidence separate.

Return first-class `resolutionId` and structured `evidence`.

Support up to 5 candidates when ambiguous.

Create a new D1 migration instead of editing an applied migration if there is any possibility the old migration has been deployed.

## Step 3 — implement trustworthy ranking

Do not rely on LLM ranking alone.

Implement deterministic scoring features:

- name;
- alias/pinyin;
- branch;
- city;
- district;
- landmark/address;
- category;
- contradiction penalties.

LLM may rerank/check contradictions among top candidates, but it cannot create provider facts.

A single POI candidate does not automatically mean verified.

Add tests for chain branches and ambiguity.

## Step 4 — build the complete P0 UX

Implement screens/flows from `docs/03_UX_INFORMATION_ARCHITECTURE.md` and visual rules from design docs.

Must include:

- guest home;
- screenshot/text/link;
- real resolver progress;
- exact/likely/ambiguous/unverified UI;
- candidate chooser;
- place detail;
- Chinese name/address copy;
- taxi fullscreen card;
- AMap action + fallback;
- local save/history;
- wrong-place feedback;
- empty/error/offline states;
- accessibility basics.

Use the product copy in `docs/12_PRODUCT_COPY.md` unless a small native-platform wording change improves clarity.

## Step 5 — privacy/security hardening

- Raw screenshots not persisted by default.
- Do not log raw media or auth tokens.
- Add image mime/size limits.
- If URL fetching remains, protect it against SSRF/private IP redirects. If you cannot do this safely, disable remote page fetching and ask for a screenshot instead.
- Keep all provider secrets server-side.
- Parameterize D1 queries.

## Step 6 — benchmark harness

Create a benchmark folder and runner.

Start with fixture cases that can run without live credentials. Then support an opt-in live benchmark.

Report:

- candidate recall@5;
- exact entity top-1;
- exact branch top-1;
- ambiguity/no-match safety;
- p50/p95 latency;
- estimated provider/model cost if available.

Do not declare P0 ready if branch accuracy is below the release gate in `docs/09_TEST_ACCEPTANCE.md`.

## Step 7 — Cloudflare production readiness

Make Wrangler config clean for staging/production.

Required:

- D1 migrations;
- R2 binding optional/controlled;
- Workers AI binding;
- AMap secret;
- Clerk backend config;
- structured logs;
- health endpoint;
- graceful provider failures;
- rate limiting strategy.

Never commit real secrets.

## Step 8 — Clerk sync only after core P0 works

Keep decode usable as guest.

Then implement:

- sign in;
- JWT verification;
- guest-to-user saved migration;
- cloud saved sync;
- account/data deletion surface.

## Do not implement payment yet

Only leave interfaces/placeholders described in the docs. iOS native digital features will use Apple IAP; Android Play Billing; future web can use Paddle. Do not put Paddle checkout into the iOS app as the default unlock path.

## Code quality

- Prefer simple files/functions over framework abstractions.
- Do not introduce Redux unless there is a demonstrated need.
- Keep domain types explicit.
- Add tests for every critical resolver decision.
- Keep provider adapters replaceable.
- Avoid microservices.
- Update docs when contracts change.

## Commit sequence

Use small coherent commits, preferably:

1. `chore: make workspace reproducibly runnable`
2. `refactor: align resolution domain contract`
3. `feat: add deterministic POI candidate scoring`
4. `feat: add ambiguous candidate resolution flow`
5. `feat: complete P0 place actions and feedback`
6. `feat: add local persistence and analytics`
7. `fix: harden input handling and privacy`
8. `test: add resolution benchmark harness`
9. `feat: prepare cloud saved sync with Clerk`
10. `docs: update deployment and release runbook`

## Definition of done

Do not stop at “code written.” Provide:

- successful typecheck/tests;
- iOS launch result;
- Android launch result;
- Worker local/preview deployment result;
- D1 migration result;
- benchmark report;
- known limitations;
- screenshots or descriptions of key screens;
- exact commands for the owner to run/deploy;
- no real credentials committed.

If an external account credential is required, stop only at that exact step, state precisely what credential/action is missing, and continue all work that does not depend on it.

---
