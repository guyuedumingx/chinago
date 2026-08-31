# 01 — Product Strategy

## 1. Product positioning

**Working name:** ChinaGo

**Category:** China travel utility / place-decoding and trip-saving companion.

**Positioning statement:**

> For independent international travelers who discover China through TikTok, Instagram, YouTube, Reddit, RedNote/Xiaohongshu, blogs or screenshots, ChinaGo converts that discovery into an exact, usable Chinese place — official Chinese name, correct branch, address, map action and travel-ready local context.

ChinaGo is **not** positioned as:

- an English version of AMap;
- a generic AI travel planner;
- a general-purpose translator;
- a booking OTA;
- a China encyclopedia;
- a chatbot wrapper.

The wedge is the broken handoff between **online discovery** and **real-world execution**.

## 2. Core job to be done

> When I see somewhere in China that I want to visit, I want to turn whatever I have — a screenshot, English name, pinyin, social post, Chinese text or link — into the exact local place and save information I can actually use in China, so I do not need to fight Chinese search, branch ambiguity and incompatible maps.

### Functional job

Resolve a noisy discovery artifact into a canonical real-world POI.

### Emotional job

Reduce uncertainty: “Will I actually reach the place I saw?”

### Social job

Help users travel more independently and confidently without constantly asking a Chinese-speaking friend.

## 3. Primary customer

### Beachhead persona — independent international traveler

Typical profile:

- 18–40;
- English-first;
- self-planned China trip rather than tour group;
- discovers places via social content;
- saves 10–100 restaurants/attractions/shops before travel;
- unfamiliar with Chinese naming, branches and domestic map conventions;
- willing to use multiple apps, but dislikes repeated copy/translate/search work.

### User stages

1. **Pre-trip discovery:** highest volume; saves places from social content.
2. **Pre-trip organization:** converts saved content into a practical plan.
3. **In-China execution:** needs exact Chinese name/address, map and taxi card.
4. **Post-trip sharing:** can generate shareable verified place cards later.

P0 should mainly serve stages 1–3.

## 4. Problem decomposition

The core failure chain is:

`discover -> identify -> disambiguate branch -> localize -> act -> save`

Existing tools frequently solve only one step:

- social app: discovery;
- translator: language;
- map: POI lookup;
- LLM: semantic interpretation;
- notes app: storage.

ChinaGo's product value is **workflow compression** plus **entity resolution**.

## 5. Why this can become a product flywheel

### Data flywheel

`user input -> resolved entity -> alias/branch evidence -> better resolver -> more successful resolutions -> more users`

Over time the system accumulates a China Place Graph:

- Chinese canonical name;
- English/pinyin aliases;
- branch aliases;
- common social-media spellings;
- city/district context;
- source confidence;
- correction history;
- user action patterns.

This improves resolution quality without requiring a huge proprietary POI database on day one.

### Content flywheel

Verified places can power privacy-safe public content later:

`high-demand place queries -> curated public place pages -> search discovery -> app installs -> new queries`

Public pages must be built from permitted/licensed/public data and not reproduce user-uploaded copyrighted social content.

### Product flywheel

`Decode -> Save -> Trip Board -> Batch Import/Share Sheet -> more Decodes`

The first successful decode creates a natural reason to save. Multiple saved places create a natural reason for a trip board. The trip board creates a reason to decode many more places.

## 6. Competitive advantage to build

The initial feature is easy to copy. The defensible asset is the combination of:

1. cross-language alias graph;
2. branch-level entity resolution quality;
3. correction/verification history;
4. China-specific execution UX;
5. distribution via high-intent content/SEO;
6. saved-trip workflow that keeps users returning during a trip lifecycle.

Do not claim a moat before these are accumulated.

## 7. Monetization thesis

Do not force subscription economics onto a short-duration travel job.

### Phase A — validation

Free usage. Test a fake-door or manually fulfilled **Trip Pack** at USD 5–10.

### Phase B — simple consumer payment

Potential product:

**ChinaGo Trip Pass**

- generous decode quota / batch decoding;
- cloud sync;
- offline saved place cards;
- trip board;
- export/share;
- enhanced ambiguity resolution.

Target price test: USD 7.99–14.99 per trip/pass, not a final committed price.

### Phase C — transaction/affiliate layer

Later monetization can include relevant travel transactions:

- eSIM;
- experiences/tickets;
- airport transfers;
- hotel/OTA referrals;
- insurance;
- other compliant travel affiliates.

The app should only add affiliate surfaces after trust is established and should clearly label commercial links.

## 8. Product principles

1. **Useful before sign-up.** Value precedes account creation.
2. **Never fake certainty.** Ambiguity is a product state, not an error to hide.
3. **China-native output, foreigner-native UX.** Output the Chinese details required locally, but explain them in simple English.
4. **Action over information.** Copy, open, save and show-to-driver matter more than paragraphs.
5. **One problem per screen.** Avoid dense super-app navigation.
6. **Trust is the product.** Provenance and last verification matter.
7. **Build the wedge before the platform.** No generic travel features until repeated decode/save behavior is proven.

## 9. Success definition

A real early success is not app downloads. It is repeated useful actions:

- successful resolve;
- copy/open/save action;
- second decode;
- multiple saved places;
- correction feedback that improves the graph;
- eventual willingness to pay.

