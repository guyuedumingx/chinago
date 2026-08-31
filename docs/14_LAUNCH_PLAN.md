# 14 — Beta and Launch Plan

## Objective

Launch is a validation exercise, not a scale exercise.

## Beta cohort

Prefer 30–100 people who are actively planning or currently taking an independent China trip. Avoid friends who are not target users as the primary signal.

Sources can include:

- China travel communities;
- Reddit users asking exact-location questions;
- international students/visitors;
- travel creators with China saved-content workflows;
- direct outreach to users who already posted a concrete “where is this place?” problem.

Do not spam communities. Help with the problem first.

## Beta task

Ask each tester to use their own real saved place rather than a canned example.

Minimal task:

1. submit one real screenshot/link/name;
2. use the result as they normally would;
3. submit another if they have one;
4. flag wrong/uncertain matches.

## Data to review daily

- decode attempts;
- success/ambiguous/unverified/failure;
- action rate;
- second decode;
- save count distribution;
- correction reasons;
- resolver latency;
- top failing input sources;
- common cities/categories.

## Weekly decision meeting

Answer only:

1. Are users repeatedly doing the core job?
2. Is resolution quality trustworthy enough?
3. What is the single biggest reason users fail/drop?
4. Are users asking to save/organize many places?
5. Is there evidence for a paid Trip Pass?

Do not add unrelated features because a single tester mentioned them.

## First monetization test

Trigger only after value, e.g. after 3+ successful decodes or several saves.

Possible message:

> Planning a full China trip? Get a Trip Pass for more decoding, sync and trip organization.

Before implementing production billing, test the offer with a fake door/manual purchase interest flow and record conversion.

## Product growth path if validated

1. P0 reliable decode.
2. P1 share-to-ChinaGo + saved place sync.
3. P2 trip board.
4. public/shareable verified place pages.
5. SEO/content based on aggregated demand gaps.
6. relevant affiliate/transaction surfaces.

## Kill criteria

After enough qualified testing, pause/reposition if:

- repeat decode stays very low;
- users do not take copy/open/save actions;
- exact branch quality cannot be made safe;
- the majority say existing maps/LLMs already solve the job without meaningful friction;
- a narrow feature cannot justify ongoing maintenance/distribution.

