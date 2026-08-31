# 08 — Analytics and Market Validation

ChinaGo must validate behavior before expanding scope.

## North-star behavior for P0

**Repeated actionable place resolutions.**

A download or sign-up does not prove value. The strongest early pattern is:

`decode success -> copy/open/save -> second decode`

## Event taxonomy

### Acquisition/session

- `app_opened`
- `session_started`
- `onboarding_viewed` if onboarding exists

### Decode funnel

- `decode_input_selected`
  - `input_type`: image/text/url
- `decode_started`
- `decode_succeeded`
- `decode_ambiguous`
- `decode_unverified`
- `decode_failed`
- `candidate_selected`
- `decode_retried`

### Value actions

- `copy_chinese_name`
- `copy_address`
- `copy_taxi_text`
- `open_amap`
- `open_map_fallback`
- `save_place`
- `unsave_place`
- `feedback_submitted`
- `second_decode`

### Identity

- `sign_in_started`
- `sign_in_succeeded`
- `guest_data_migrated`

### Monetization later

- `paywall_viewed`
- `offer_selected`
- `purchase_started`
- `purchase_succeeded`
- `purchase_failed`
- `restore_purchase`

## Event properties

Keep properties non-sensitive:

- session ID;
- client/user ID reference;
- input type;
- city if derived/selected;
- verification status;
- confidence band, not necessarily full model internals;
- latency bucket;
- provider availability;
- resolution ID.

Avoid sending raw screenshot text/caption in analytics.

## P0 funnel metrics

### Activation

`successful decode + at least one value action`

Target for qualified testers: >= 30% of successful decodes perform copy/open/save.

### Repeat intent

`second decode / users with first successful decode`

Target: >= 25% in initial targeted tests.

### Resolver utility

- success rate;
- ambiguous rate;
- wrong-match correction rate;
- top-1 benchmark accuracy;
- structured verification coverage.

### Time to value

Time from input submit to useful place result/action.

## Pre-PMF validation sequence

### Stage 1 — 30 target-user concierge test

Recruit travelers currently planning or taking an independent China trip. Ask them for screenshots/names they genuinely want to find.

Success signal:

- 30 users submit real inputs;
- >= 10 submit more than one item;
- users naturally use/copy the Chinese output;
- recurring branch-resolution problem appears.

### Stage 2 — live app P0

Send users to the beta app. Compare real automation against concierge results.

### Stage 3 — willingness to pay

Show a real offer after a user has demonstrated value, e.g. multiple successful decodes or saving several places.

Do not ask “Would you pay?” Use a purchase/fake-door action.

Suggested early offer test:

> ChinaGo Trip Pass — keep decoding and organize your China places for this trip.

Test multiple prices/benefit descriptions only after sample size is sufficient.

## Go/no-go rules

### Continue strongly

- benchmark branch accuracy >= 85% for resolvable cases;
- successful users frequently take copy/open/save actions;
- second-decode >= 25%;
- correction rate acceptably low and decreasing;
- at least 3 strangers attempt/pay USD 5–10 in a small validated cohort.

### Iterate wedge

- users love output but rarely second-decode;
- many ask for batch import/trip board rather than individual decode;
- screenshots work but URLs do not;
- one input source/platform dominates.

### Stop/reposition

- target users already solve >90% of cases effortlessly with existing tools;
- repeated use is near zero;
- wrong branch risk remains high despite structured verification;
- users do not take any downstream action;
- paid intent remains absent after qualified value delivery.

## Qualitative interview questions

Do not lead with the product idea. Ask:

1. Show me how you currently save China places before a trip.
2. What happened the last time you could not find a place from a video/post?
3. Which apps did you switch between?
4. What information did you finally need to get there?
5. How many places do you save for one trip?
6. Which step is most annoying or uncertain?
7. After using ChinaGo on your own input: what would you do next with this result?
8. What would make you not trust the result?

## PMF survey later

After repeated real usage, ask the standard “How would you feel if you could no longer use ChinaGo?” question. Treat 40% “very disappointed” as a directional signal only, not the sole decision criterion.

