# Handoff Manifest

## Core source

- `apps/mobile/` — current Expo/React Native starter.
- `apps/api/` — current Cloudflare Worker/Hono starter.
- `scripts/smoke.mjs` — dependency-light smoke check.

## Product source of truth

- `START_HERE.md`
- `PRODUCT.md`
- `ARCHITECTURE.md`
- `README.md`
- `SETUP.md`

## Detailed docs

- `docs/01_PRODUCT_STRATEGY.md`
- `docs/02_SCOPE_ROADMAP.md`
- `docs/03_UX_INFORMATION_ARCHITECTURE.md`
- `docs/04_TECH_ARCHITECTURE.md`
- `docs/05_AI_RESOLUTION_PIPELINE.md`
- `docs/06_DATA_MODEL.md`
- `docs/07_AUTH_BILLING_PRIVACY.md`
- `docs/08_ANALYTICS_VALIDATION.md`
- `docs/09_TEST_ACCEPTANCE.md`
- `docs/10_DEPLOYMENT_RUNBOOK.md`
- `docs/11_BACKLOG_AND_DECISIONS.md`
- `docs/12_PRODUCT_COPY.md`
- `docs/13_CURRENT_CODE_AUDIT.md`
- `docs/14_LAUNCH_PLAN.md`

## Design

- `docs/design/DESIGN_SYSTEM.md`
- `docs/design/SCREEN_SPEC.md`
- `docs/design/tokens.json`

## Machine-readable contracts

- `docs/contracts/openapi.yaml`
- `docs/contracts/place-result.schema.json`
- `docs/contracts/planned_schema.sql`

## AI handoff

- `docs/handoff/IMPLEMENTATION_PROMPT.md`
- `docs/handoff/IMPLEMENTATION_PLAN.md`
- `docs/handoff/FINAL_DELIVERABLE_CHECKLIST.md`
- `docs/handoff/OWNER_ACTIONS.md`

## Status

`node --experimental-strip-types scripts/smoke.mjs` passes in the packaging environment.

The packaging environment was unable to complete an npm registry install earlier, so the next coding agent must still run a real `npm install`, typecheck, iOS build and Android build before considering the starter runnable.
