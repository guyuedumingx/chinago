# ChinaGo — Product Definition v1.0

## Positioning

**ChinaGo turns a place discovered online into an exact, usable place in China.**

A traveler uploads a screenshot/photo or pastes text, a name or a link. ChinaGo resolves the discovery into the most likely real Chinese POI/branch and returns the local information needed to act: Chinese name, branch, address, map action, taxi text, confidence/evidence and save behavior.

ChinaGo is not a generic travel planner, map replacement, translator, OTA or chatbot wrapper.

## Primary user

Independent international travelers planning or taking a China trip who discover places via TikTok, Instagram, YouTube, Reddit, RedNote/Xiaohongshu, blogs, friends' screenshots or mixed English/pinyin/Chinese names.

## P0 promise

### Input

- screenshot/photo;
- place name/text;
- public link/URL, with screenshot fallback when preview is unavailable;
- optional city hint.

### Output

- exact/likely/ambiguous/unverified state;
- canonical Chinese POI name;
- branch when supported by evidence;
- Chinese address;
- English/pinyin display fields where available;
- city/district/category;
- confidence distinct from verification status;
- evidence/match reasons;
- copy Chinese name;
- copy address;
- show/copy taxi text;
- open in AMap/fallback;
- save locally;
- correction feedback.

## Product principles

1. Guest first; value before sign-up.
2. LLM is never the sole source of truth for an exact physical location.
3. Ambiguity must be shown rather than hidden.
4. Actionable Chinese output is more valuable than long travel advice.
5. Raw screenshots are not stored by default.
6. Product expansion follows user behavior, not brainstorming.

## P0 exclusions

- full itinerary planner;
- booking;
- own navigation/map;
- generic AI chat;
- general translation;
- social feed;
- menu/order assistant;
- forced account;
- production payments.

## Product growth sequence

`Decode -> Save -> Share-to-ChinaGo -> Cloud sync -> Trip Board -> Public verified place pages -> content/SEO -> relevant transactions`

See `START_HERE.md` and `docs/` for the full implementation specification.
