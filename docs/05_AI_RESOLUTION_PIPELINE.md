# 05 — AI Place Resolution Pipeline

This is the core product capability. The goal is not “AI answers where this is.” The goal is a reproducible entity-resolution pipeline that can explain why a real POI was selected and knows when it is uncertain.

## 1. Inputs

Supported P0 input types:

- `text`: English, pinyin, Chinese or mixed text;
- `url`: user-provided public link/caption URL;
- `image`: user-selected screenshot/photo.

Optional user hints:

- city;
- district/area;
- category;
- source platform.

## 2. Pipeline

```text
Input
  ↓
Normalize
  ↓
Extract clues
  ↓
Generate search queries
  ↓
Fetch structured POI candidates
  ↓
Normalize candidates
  ↓
Deterministic feature scoring
  ↓
Optional LLM rerank / contradiction check
  ↓
Verification policy
  ↓
Exact / Likely / Ambiguous / Unverified
  ↓
Normalized PlaceResult
```

## 3. Step A — normalize input

### Text

- trim whitespace;
- normalize Unicode;
- preserve Chinese characters;
- detect URL-like input;
- do not over-translate proper nouns.

### Image

- validate mime/size;
- optionally resize client-side before upload;
- remove metadata where feasible;
- never require image persistence to resolve it.

### URL

Do not assume social platforms allow scraping. Prefer:

1. user-visible URL metadata if safely retrievable;
2. URL text itself;
3. ask for screenshot when content cannot be fetched.

Do not build bypasses for platform access restrictions.

## 4. Step B — extract place clues

The extraction model returns strict JSON, not prose.

Suggested schema:

```json
{
  "names": ["陶陶居", "Tao Tao Ju"],
  "branchHints": ["北京路店"],
  "cityHints": ["广州"],
  "districtHints": ["越秀"],
  "landmarks": ["北京路"],
  "categoryHints": ["粤菜", "dim sum"],
  "addressFragments": [],
  "visiblePhone": null,
  "sourceLanguage": "mixed",
  "extractionConfidence": 0.92
}
```

The model must be instructed to return `null`/empty arrays instead of inventing clues.

## 5. Step C — search query generation

Generate a small set of high-value queries, e.g.:

1. canonical Chinese candidate name + city;
2. name + branch hint;
3. English/pinyin alias + city;
4. landmark + category if no direct name exists.

Cap query count to control latency/cost.

## 6. Step D — structured candidate search

Initial provider: AMap Places API.

Normalize provider response into an internal type:

```ts
interface PoiCandidate {
  provider: 'amap' | string;
  providerId: string;
  nameZh: string;
  branch?: string;
  aliases?: string[];
  addressZh?: string;
  city?: string;
  district?: string;
  category?: string;
  location?: { lat: number; lng: number };
  phone?: string;
  rawMatchQuery: string;
}
```

Never expose raw provider payloads to the mobile client.

## 7. Step E — scoring

Use deterministic features first. Example feature families:

- Chinese name exact/fuzzy match;
- pinyin/English alias match;
- branch keyword match;
- city match;
- district match;
- landmark/address match;
- category compatibility;
- phone match;
- contradiction penalties;
- duplicate/chain branch ambiguity.

Example weighting starting point (must be benchmarked, not treated as truth):

- canonical/name match: 0–35;
- branch match: 0–25;
- city/district: 0–15;
- address/landmark: 0–15;
- category/other evidence: 0–10.

A candidate with a branch contradiction should receive a strong penalty even if the chain name matches.

## 8. LLM rerank role

LLM may:

- compare extracted visual/text clues to top 3–5 normalized candidates;
- identify contradictions;
- explain concise match reasons;
- infer likely alias equivalence.

LLM must not:

- invent a provider ID;
- create an address that no candidate/source supplied;
- silently choose between near-tied branches;
- elevate an AI-only guess to `verified`.

## 9. Verification state vs confidence

Keep two fields.

### `verificationStatus`

- `verified`: strong structured-provider match and sufficient independent/supporting evidence; no major contradictions.
- `likely`: one candidate clearly leads, but evidence is incomplete.
- `ambiguous`: multiple candidates remain plausible.
- `unverified`: extracted clues exist but the real POI cannot be confirmed.

### `confidence`

Numeric 0–1 score for ranking/UX detail. It is not proof by itself.

Suggested policy to tune against benchmark:

- `verified`: score >= .90 and margin >= .12 with structured evidence;
- `likely`: score >= .75 with reasonable margin;
- `ambiguous`: top candidates within margin threshold or branch conflict;
- `unverified`: score < .55 or no structured candidate.

Do not hard-code these thresholds without a benchmark config layer.

## 10. Ambiguity policy

If chain name matches but branch evidence is missing and multiple branches exist in the city, return candidates rather than guessing.

Candidate response should include match reasons, e.g.:

- “Name matched the sign”;
- “Beijing Road matched your screenshot”;
- “City matched Guangzhou”;
- “Two branches remain plausible.”

Do not expose private model reasoning or chain-of-thought.

## 11. Feedback loop

Feedback options:

- correct;
- wrong branch;
- wrong place;
- place closed/moved;
- address wrong;
- none of candidates.

When user selects a corrected candidate, persist it as a resolution correction. Do not automatically overwrite canonical provider facts from one user report; use reports as signals.

## 12. Benchmark dataset

Create `benchmarks/place-resolution.jsonl` later with at least 50 P0 cases and expand to 200+.

Mix:

- famous chain exact branch;
- English alias;
- pinyin only;
- Chinese screenshot;
- fuzzy social caption;
- multiple branches in same district;
- niche café;
- attraction;
- mall store;
- no-resolvable-place negative case.

Metrics:

- extraction clue accuracy;
- candidate recall@5;
- top-1 exact entity accuracy;
- exact branch accuracy;
- ambiguity precision (did system avoid unsafe guesses?);
- no-match precision;
- latency;
- cost per resolution.

## 13. Safety/trust fallback

If provider/API/model is unavailable:

- prefer a useful `unverified` result over fabricated certainty;
- preserve extracted Chinese text so user can copy/search manually;
- tell the user what could not be verified;
- provide retry/edit-city action.

