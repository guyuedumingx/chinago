# ChinaGo Architecture — Summary

## Stack

- React Native + Expo + TypeScript for iOS/Android.
- Expo Router.
- Cloudflare Workers + Hono API.
- Cloudflare D1 for domain data.
- Cloudflare R2 for optional short-lived source media only.
- Cloudflare Workers AI for extraction/rerank behind adapters.
- AMap Web Service as initial structured China POI provider behind an adapter.
- Clerk for optional identity/cloud sync.
- Apple IAP / Google Play Billing / Paddle-web mapped into provider-neutral entitlements later.

## Core resolver

```text
screenshot / text / URL
        ↓
normalize + extract clues
        ↓
structured POI candidate search
        ↓
deterministic feature scoring
        ↓
optional LLM rerank / contradiction check
        ↓
verification policy
        ↓
verified / likely / ambiguous / unverified
        ↓
normalized PlaceResult + evidence + actions
```

## Non-negotiable rules

- No provider secrets in mobile.
- No LLM-only exact-place verification.
- Confidence and verification status are separate.
- Ambiguous branches are returned as candidates.
- Raw screenshots are not persisted by default.
- Guest local save works without Clerk.
- Billing is not part of P0.

Full detail: `docs/04_TECH_ARCHITECTURE.md`, `docs/05_AI_RESOLUTION_PIPELINE.md` and `docs/contracts/openapi.yaml`.
