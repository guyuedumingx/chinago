# 03 — UX and Information Architecture

## UX audience assumptions

The app is designed primarily for international users accustomed to iOS/Android consumer apps:

- English-first copy;
- low cognitive load;
- clear primary action;
- bottom-tab navigation;
- progressive disclosure;
- permissions requested in context;
- no forced sign-up before value;
- no crowded icon grid;
- no hidden gesture required for core actions;
- familiar native sheets, alerts and share behavior.

## Navigation

P0 bottom tabs:

1. **Decode** — home / new input.
2. **Saved** — locally saved places.
3. **Profile** — sign in, settings, privacy.

Stack routes outside tabs:

- `/resolve` — progress/result orchestration;
- `/place/:id` — place detail;
- `/candidates/:resolutionId` — ambiguity selector (can also be a sheet);
- `/feedback/:resolutionId` — correction feedback;
- `/settings/privacy` — privacy controls.

## Core flow A — screenshot

1. User opens Decode.
2. Taps `Upload screenshot`.
3. Native picker opens.
4. App displays selected screenshot and optional city hint.
5. User taps `Find this place`.
6. Resolve screen communicates steps:
   - Reading the screenshot
   - Finding possible places
   - Checking the exact branch
7. Result:
   - Exact/likely -> place detail.
   - Ambiguous -> candidate chooser.
   - Unverified -> useful extracted clues + retry/edit.
8. User copies, opens map or saves.
9. The app subtly offers `Decode another place`.

## Core flow B — paste text/place name

Home includes one large input:

> Paste a place name, link, caption or anything you have

Examples below the field are short and concrete:

- `Taotaoju Beijing Road Guangzhou`
- `陶陶居 北京路`
- a social URL

Pressing `Find place` uses the same resolver flow.

## Core flow C — ambiguous branch

Never silently select a branch when several are plausible.

Candidate sheet/card shows up to 3–5 options:

- Chinese official name;
- English display name;
- district / landmark;
- Chinese address;
- distance from stated city center only if reliable;
- match reasons: “Beijing Road”, “Guangzhou”, logo/text clue;
- confidence.

Primary action: `This is the one`.
Secondary action: `None of these`.

## Home / Decode screen

### Above the fold

**Eyebrow:** China place finder

**Headline:**

> Found a place in China?

**Supporting copy:**

> Upload a screenshot or paste what you have. ChinaGo will find the local Chinese name, exact branch and address.

**Primary CTA:** `Upload screenshot`

**Secondary input:** large text field + `Find place`

### Below the fold

- 2–3 tiny use cases, not a feature grid;
- recent decodes if any;
- privacy note: “Your screenshot is used to resolve the place. Raw images are not kept by default.”

## Resolve screen

Do not show fake percentage progress.

Use a calm step sequence with animated indicator and real step labels.

Allow cancel/back, but warn only if an upload is actively processing.

If resolution exceeds a reasonable timeout, show:

> This is taking longer than expected. You can keep waiting or try adding the city/name.

## Place detail screen

Information order:

1. **Result status** — Verified / Likely / Needs confirmation / Unverified.
2. **English display name**.
3. **Official Chinese name** — visually prominent.
4. **Branch** and city/district.
5. **Primary actions:** Open in AMap / Save.
6. **Use in China** card:
   - Copy Chinese name
   - Copy Chinese address
   - Show/copy taxi text
7. **Address**.
8. **Useful verified metadata** — hours/phone/category only if reliable.
9. **Why this match** — provenance, last checked, source signals.
10. **Wrong place?** correction action.

### Taxi card

Large Chinese-only area suitable for showing a driver:

`请带我去：陶陶居酒家（北京路店）\n地址：……`

Buttons:

- `Show full screen`
- `Copy`

Full-screen mode should maximize Chinese text and brightness-friendly contrast.

## Saved screen

P0:

- chronological saved list;
- search saved places;
- swipe/remove or overflow remove;
- tap to reopen card;
- empty state: “Save places you want to find again during your trip.”

P1:

- collections/trips;
- city grouping;
- notes/tags;
- cloud sync.

## Profile screen

Guest:

- “Using ChinaGo as guest”;
- sign in CTA;
- explain benefits: cloud sync, recovery, trip boards;
- privacy/settings/about.

Signed in:

- email/avatar from Clerk;
- sync status;
- plan/entitlement later;
- delete account/data;
- sign out.

## Error states

### No place extracted

> We couldn't find enough place information in this input.

Offer:

- crop/upload clearer screenshot;
- type visible name;
- add city.

### Structured provider unavailable

Do not present AI result as verified.

> We found a likely name, but couldn't verify the exact branch right now.

### Offline

Saved cards remain viewable. New decode explains it needs internet.

### Rate limit

Clear retry time; no technical error codes shown to user.

## Permission UX

- Photo permission only after `Upload screenshot`.
- Camera permission only after camera action exists and is tapped.
- Notifications are not needed in P0.
- Location permission is not required for core P0. Avoid asking for it.

## Accessibility

- minimum 44x44pt touch targets;
- Dynamic Type / scalable font sizes where possible;
- VoiceOver/TalkBack labels for icon-only controls;
- status not encoded by color alone;
- text contrast meeting WCAG AA;
- Chinese names selectable/copyable;
- support reduced motion.

