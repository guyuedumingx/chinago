# ChinaGo

**ChinaGo turns a place discovered online into an exact, usable place in China.**

This repository contains both a starter implementation and a complete product/engineering handoff for another coding agent.

## Start here

Read [`START_HERE.md`](START_HERE.md).

The implementation handoff prompt is at:

`docs/handoff/IMPLEMENTATION_PROMPT.md`

## Repository

```text
apps/mobile    Expo / React Native iOS + Android starter
apps/api       Cloudflare Worker / Hono API starter
docs           Product, UX, architecture, contracts, testing and deployment specs
```

## Product boundary

P0 only solves:

`screenshot/link/name -> exact/likely China POI -> Chinese name/address -> copy/map/save`

It deliberately does not start as a full China travel app.

## Current starter status

The source code is scaffolding and needs a real dependency install/runtime pass. See `docs/13_CURRENT_CODE_AUDIT.md` before extending it.

## Local commands

```bash
npm install
npm run check
npm run smoke
```

Mobile:

```bash
npm run mobile
npm run ios
npm run android
```

API:

```bash
npm run api
```

Do not commit real secrets. Use the example env files and Cloudflare secret storage.
