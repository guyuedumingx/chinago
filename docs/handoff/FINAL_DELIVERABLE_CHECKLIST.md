# Final Deliverable Checklist for the Coding Agent

Before declaring the project “done”, return evidence for every checked item.

## Code

- [ ] clean working tree
- [ ] lockfile committed
- [ ] no secrets committed
- [ ] typecheck passes
- [ ] tests pass
- [ ] current docs match actual behavior

## iOS

- [ ] dev/preview build installs
- [ ] launch succeeds
- [ ] screenshot picker works
- [ ] text resolve works
- [ ] copy works
- [ ] map action works/falls back
- [ ] save persists

## Android

- [ ] dev/preview build installs
- [ ] same core E2E flow passes

## Cloudflare

- [ ] Worker deployed
- [ ] `/health` passes
- [ ] D1 migration applied
- [ ] R2 behavior matches privacy setting
- [ ] Workers AI configured
- [ ] AMap secret configured
- [ ] structured logging visible

## Resolver

- [ ] verified state is not AI-only
- [ ] ambiguous branches are surfaced
- [ ] unverified does not fabricate address
- [ ] benchmark >= required gate
- [ ] wrong-match feedback persists

## Product

- [ ] no forced login
- [ ] no generic chatbot feature creep
- [ ] no payment gate before validation
- [ ] value actions instrumented
- [ ] second decode instrumented

## Store readiness later

- [ ] privacy policy
- [ ] terms
- [ ] support URL
- [ ] account deletion if account creation enabled
- [ ] app icons/screenshots
- [ ] final bundle/package identifiers

