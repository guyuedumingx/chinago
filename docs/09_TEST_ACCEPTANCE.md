# 09 — Testing and Acceptance Criteria

## Test layers

### 1. Pure domain tests

Test without network:

- input normalization;
- candidate feature scoring;
- branch contradiction penalties;
- verification policy;
- taxi text formatting;
- alias normalization;
- DTO validation.

### 2. Provider adapter tests

Use fixtures/mocks for:

- Workers AI extraction response;
- AMap candidate response;
- Clerk token context;
- R2 media path.

No CI test should require production provider credentials.

### 3. API integration tests

Against local Worker/D1:

- health;
- text resolve;
- image resolve with mocked AI/provider;
- ambiguous response;
- unverified response;
- feedback;
- authenticated saved routes;
- idempotent retry;
- malformed input;
- oversized input;
- rate-limit response.

### 4. Mobile component tests

At minimum:

- input modes;
- loading steps;
- verified/likely/ambiguous/unverified cards;
- copy feedback;
- save state;
- empty/error states;
- guest/signed-in profile.

### 5. E2E smoke

On both iOS and Android development/release candidate builds:

1. launch app;
2. paste known place;
3. resolve;
4. copy Chinese name;
5. save;
6. reopen Saved;
7. open place detail;
8. invoke map action;
9. sign in test account (when auth phase ships);
10. verify sync (when P1 ships).

## Resolver benchmark acceptance

Create at least 50 curated cases before P0 beta.

Release gate for resolvable cases:

- candidate recall@5 >= 95%;
- exact entity top-1 >= 90% preferred;
- exact branch top-1 >= 85% minimum;
- ambiguous cases should not be incorrectly labeled verified at a high rate;
- negative/no-match cases should not fabricate an exact address.

If these numbers cannot be met, reduce scope to input/city categories where they can.

## P0 functional acceptance

### Home

- user can pick a screenshot;
- user can paste/type text or URL;
- submit disabled for empty input;
- selected image can be removed/replaced;
- privacy copy visible.

### Resolver

- progress is comprehensible;
- request can timeout gracefully;
- network/provider errors are mapped to user messages;
- retry preserves the input;
- ambiguous results show candidates.

### Place detail

- status + Chinese name + address are visible above secondary metadata;
- copy actions work on iOS/Android;
- map action handles AMap installed/not-installed cases;
- Save is immediate and idempotent;
- wrong-place feedback exists;
- AI-only result never says Verified.

### Saved

- persists after app restart;
- no duplicates under repeated save;
- unsave works;
- place opens offline if cached.

### Profile

- guest state does not block product;
- Clerk config absence does not crash app;
- auth errors are handled;
- sign out clears only account session, not destructively wiping user local data without explanation.

## Accessibility acceptance

- key screens navigable with VoiceOver/TalkBack;
- icon buttons have labels;
- 44pt minimum targets;
- content remains usable with larger text;
- status has textual labels;
- keyboard does not hide primary controls.

## Security acceptance

- secret scan clean;
- no AMap secret/Clerk secret/Cloudflare tokens in mobile env;
- raw screenshot logging disabled;
- URL fetch protected from local/private network targets;
- image size/mime validation;
- authenticated routes reject forged user IDs;
- D1 queries parameterized.

## Release checklist

- typecheck;
- lint/format if configured;
- unit/integration tests;
- benchmark report;
- iOS physical/simulator smoke;
- Android physical/emulator smoke;
- production Worker health;
- D1 migrations applied;
- Privacy Policy URL;
- support/contact URL;
- store screenshots/copy;
- account deletion path if account creation is enabled;
- crash-free beta sanity check.

