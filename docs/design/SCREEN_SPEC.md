# Screen Specification

## D01 — Decode Home

**Purpose:** start a decode with the least friction.

**Primary components:**

- top brand mark/name;
- short eyebrow `China place finder`;
- headline `Found a place in China?`;
- subtitle;
- large `Upload screenshot` card;
- separator;
- multiline input;
- `Find place` button;
- recent decodes after user has history;
- privacy note.

**States:** empty, text entered, image selected, keyboard visible, offline.

**Do not:** show login modal, pricing, travel news, itinerary widgets.

## D02 — Resolve Progress

**Purpose:** explain useful work while waiting.

**Components:**

- compact source preview;
- animated activity indicator;
- current step label;
- list of completed/current/upcoming real stages;
- cancel/back;
- long-wait help.

**Steps:** reading source -> searching local places -> checking branch.

## D03 — Verified/Likely Place

**Purpose:** let user act immediately.

**Above fold:** status, English name, Chinese name, branch/city, Open in AMap, Save.

**Below:** copy Chinese name, address, Show a driver, verified metadata, Why this match, feedback.

## D04 — Ambiguous Candidates

**Purpose:** prevent unsafe guessing.

**UI:** full screen or bottom sheet with 2–5 candidates; each includes Chinese name, branch, district/address, match reasons and confidence label.

Buttons: `This is the one`, `None of these`.

## D05 — Unverified

**Purpose:** remain useful without pretending certainty.

Show extracted Chinese name/text if any, city hints, manual copy/search actions, add-city/edit-input and retry.

## D06 — Taxi Fullscreen

**Purpose:** user can show a driver/staff member.

High-contrast white surface, large Chinese text, Chinese name + address, minimal English chrome, full-screen dismiss/copy controls.

## D07 — Saved

P0 list with search, city subtitle, status freshness badge, remove. Tap opens cached Place detail.

## D08 — Profile Guest

Explain guest state and sign-in benefits. Privacy/settings are available without login.

## D09 — Profile Signed In

Avatar/email, sync state, sign out, privacy/data deletion, future plan.

## D10 — Feedback

Simple choice list + optional comment/correct candidate. Confirmation should be lightweight and appreciative, not promotional.

