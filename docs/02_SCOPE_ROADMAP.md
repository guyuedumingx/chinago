# 02 — Scope and Roadmap

## Product stages

### P0 — Decode & Act

Goal: prove that users repeatedly turn online discoveries into usable Chinese places.

**Must have**

- guest-first home screen;
- screenshot/photo input;
- text/place-name input;
- URL input with graceful fallback when preview cannot be fetched;
- resolver progress state;
- exact/likely/ambiguous/unverified result states;
- candidate selection for ambiguous results;
- place detail card;
- official Chinese name;
- English display name/pinyin when available;
- branch;
- Chinese address;
- city/district/category;
- confidence + verification status + provenance;
- copy Chinese name;
- copy address;
- copy/show taxi text;
- open AMap;
- safe map fallback;
- local save/remove;
- local recent history;
- correction feedback;
- basic analytics;
- empty/error/offline states;
- Clerk sign-in scaffold, but no sign-in wall.

**Nice to have if P0 is stable**

- shareable place card image/link;
- simple notes on saved place;
- hours/phone where verified;
- user chooses city to improve ambiguous results.

### P1 — Save Layer & Cloud Sync

Goal: turn one-off utility usage into trip workflow.

- Clerk production auth;
- guest-to-account migration;
- cloud saved places;
- collections/trips;
- add place to trip;
- reorder places;
- tags/categories;
- offline cache for saved cards;
- duplicate detection;
- batch paste of multiple place names;
- iOS share extension / Android share target;
- “Open in ChinaGo” from other apps;
- correction history and verification freshness.

### P2 — Trip Board

Goal: increase frequency without becoming a generic planner.

- trip dates and cities;
- saved places grouped by city/area;
- simple map/list visualization using a licensed map provider;
- suggested grouping by area/day;
- user-controlled itinerary ordering;
- travel-time hints only if reliable provider data is available;
- export/share trip board;
- Trip Pass monetization experiments.

### P3 — Discovery & Distribution

Only after P0/P1 usage proves demand.

- public verified place pages;
- SEO web companion;
- trending aliases/search gaps;
- curated city collections;
- creator/guide share links;
- referral/affiliate experiments.

### P4 — China Copilot extensions

Optional future modules, each requiring separate validation:

- menu/ordering helper;
- payment/setup helper;
- ticket/booking handoff;
- local concierge;
- itinerary AI;
- cross-platform content import.

These are not automatically part of ChinaGo merely because they are travel-related.

## Explicit non-goals for P0/P1

Do **not** build:

- own turn-by-turn navigation;
- own POI master database;
- hotel/flight/train booking engine;
- 12306 clone;
- generic AI chat home screen;
- social feed;
- general translation app;
- WeChat/Alipay clone or payment tutorial super-center;
- review platform;
- restaurant ordering marketplace;
- social-platform scraping infrastructure;
- heavy admin CMS;
- complicated RBAC;
- microservices.

## Priority rules

Use MoSCoW but apply this order when trade-offs occur:

1. Correct match.
2. Honest ambiguity.
3. Fast action (copy/open/save).
4. Repeat decode behavior.
5. Sync/account.
6. Cosmetic polish.
7. Monetization.
8. Expansion.

## Development sequence

### Milestone 0 — foundation

- install dependencies;
- fix Expo/React Native compatibility;
- run mobile on iOS + Android;
- run Worker locally;
- apply local D1 migrations;
- smoke/typecheck/format/lint;
- set CI.

### Milestone 1 — trustworthy resolver

- normalize inputs;
- image extraction;
- POI candidate search;
- candidate scoring;
- verification model;
- ambiguous selection state;
- persist resolution metadata;
- benchmark harness.

### Milestone 2 — complete P0 UX

- final home input flow;
- resolver progress;
- result states;
- copy/map/save;
- local history;
- feedback;
- analytics;
- accessibility/error states.

### Milestone 3 — Cloudflare production backend

- production D1;
- Worker deploy;
- R2 with short retention/disabled-by-default raw image storage;
- secrets;
- rate limiting/abuse controls;
- logs/observability;
- privacy endpoint behavior.

### Milestone 4 — auth & sync

- Clerk token validation;
- account linking;
- guest migration;
- saved place sync;
- delete account/data.

### Milestone 5 — beta release

- 50+ benchmark set;
- TestFlight;
- Android closed/internal test;
- crash monitoring;
- analytics dashboard/query;
- launch experiment.

