# 11 — Backlog and Decision Log

## P0 backlog

### Resolver

- [ ] strict extractor JSON schema
- [ ] text input normalization
- [ ] image resize/upload
- [ ] AMap adapter
- [ ] candidate normalization
- [ ] deterministic ranker
- [ ] ambiguity margin policy
- [ ] provenance reasons
- [ ] feedback endpoint
- [ ] benchmark runner
- [ ] timeout/retry strategy

### Mobile

- [ ] final Decode home
- [ ] screenshot preview
- [ ] resolve progress
- [ ] verified/likely/ambiguous/unverified states
- [ ] candidate chooser
- [ ] place detail
- [ ] taxi fullscreen card
- [ ] copy actions
- [ ] AMap/fallback action
- [ ] local saves
- [ ] local recents
- [ ] feedback
- [ ] guest Profile
- [ ] accessibility pass

### Backend/ops

- [ ] production D1
- [ ] D1 migrations verified from zero
- [ ] Worker deploy
- [ ] R2 retention behavior
- [ ] rate limiting
- [ ] structured logs
- [ ] safe URL preview or screenshot-only fallback
- [ ] secret handling
- [ ] CI

### Auth P1

- [ ] Clerk production app
- [ ] protected middleware
- [ ] guest migration
- [ ] server saved place sync
- [ ] delete account/data flow

## Deliberately deferred

- payments;
- trip board;
- share extension;
- public SEO pages;
- affiliate links;
- menu translator;
- booking;
- social feed;
- location-aware nearby discovery.

## Architectural decisions

### ADR-001 — Expo React Native for iOS/Android

Reason: one mobile codebase, mature ecosystem, fast beta iteration.

### ADR-002 — Cloudflare backend

Reason: user's desired infrastructure, global edge API, simple Worker/D1/R2 deployment, low ops overhead for MVP.

### ADR-003 — guest-first auth

Reason: forcing auth harms validation conversion; identity is needed for sync/payment, not first value.

### ADR-004 — LLM is not source of truth

Reason: exact physical locations require structured verification and honest ambiguity.

### ADR-005 — provider-neutral entitlement

Reason: Apple/Google/web billing rules differ; product should not couple business logic to a payment SDK.

### ADR-006 — do not store screenshots by default

Reason: minimizes privacy, copyright and storage risk; raw media is not required for normal operation after extraction.

### ADR-007 — no full travel planner at launch

Reason: would dilute the validated wedge and create direct competition with mature travel platforms.

## Open decisions the next agent must not guess silently

1. Final brand/domain availability.
2. Final AMap licensing/API usage terms for intended production scale.
3. Exact production Workers AI model after benchmark/cost evaluation.
4. Whether R2 raw input retention remains disabled permanently.
5. Exact Trip Pass product type/price after willingness-to-pay validation.
6. Analytics storage/tool if D1 event volume becomes significant.
7. Second structured POI source for cross-verification at scale.

When one of these is reached, document the choice as a new ADR rather than hiding it in code.

