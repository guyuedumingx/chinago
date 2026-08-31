# 06 — Data Model

The data model should stay simple but preserve the evidence needed to improve entity resolution.

## Core entities

### `places`

Canonical normalized places seen by ChinaGo.

Fields:

- `id` UUID/text primary key;
- `provider`;
- `provider_place_id`;
- `name_zh`;
- `name_en` nullable;
- `pinyin` nullable;
- `branch_zh` nullable;
- `address_zh` nullable;
- `address_en` nullable;
- `city`;
- `district` nullable;
- `category` nullable;
- `lat` nullable;
- `lng` nullable;
- `phone` nullable;
- `provider_updated_at` nullable;
- `created_at`;
- `updated_at`.

Unique when possible: `(provider, provider_place_id)`.

### `place_aliases` — P1

- `id`;
- `place_id`;
- `alias`;
- `alias_normalized`;
- `language`;
- `source_type` (`user_query`, `model`, `curated`, `provider`);
- `confidence`;
- timestamps.

This becomes an important part of the place graph.

### `resolutions`

Every decode attempt.

- `id`;
- `client_id` nullable;
- `user_id` nullable Clerk ID;
- `input_type`;
- `input_text_redacted` nullable;
- `source_asset_id` nullable;
- `city_hint` nullable;
- `status` (`processing`, `succeeded`, `ambiguous`, `unverified`, `failed`);
- `selected_place_id` nullable;
- `verification_status`;
- `confidence`;
- `extractor_version`;
- `resolver_version`;
- `latency_ms`;
- `created_at`;
- `completed_at`.

Do not store full sensitive/raw input unless required. Prefer derived clues and redacted text.

### `resolution_candidates`

Supports debugging/benchmarking and ambiguity.

- `resolution_id`;
- `place_id` or provider snapshot reference;
- `rank`;
- `score`;
- `match_reasons_json`;
- `contradictions_json`;
- `provider_snapshot_json` with minimal required fields;
- timestamp.

### `resolution_feedback`

- `id`;
- `resolution_id`;
- `client_id` nullable;
- `user_id` nullable;
- `feedback_type`;
- `correct_place_id` nullable;
- `comment` nullable and length-limited;
- `created_at`.

### `saved_places`

P0 local; P1 server sync.

Server fields:

- `id`;
- `user_id`;
- `place_id`;
- `trip_id` nullable;
- `note` nullable;
- `sort_order` nullable;
- `created_at`;
- `updated_at`.

Unique `(user_id, place_id, trip_id)` as appropriate.

### `trips` — P1

- `id`;
- `user_id`;
- `title`;
- `start_date` nullable;
- `end_date` nullable;
- `created_at`;
- `updated_at`.

### `source_assets`

Only if raw/derived files are temporarily stored.

- `id`;
- `r2_key`;
- `mime_type`;
- `size_bytes`;
- `retention_expires_at`;
- `created_at`.

Default policy: do not persist source images. If stored for a benchmark/debug opt-in, delete on retention expiry.

### `usage_events`

Keep event rows compact.

- `id`;
- `client_id` nullable;
- `user_id` nullable;
- `session_id`;
- `event_name`;
- `resolution_id` nullable;
- `place_id` nullable;
- `properties_json` small;
- `created_at`.

Do not turn D1 into a high-volume analytics warehouse. Aggregate/export later if volume requires it.

### `entitlements`

Provider-independent.

- `id`;
- `user_id`;
- `plan`;
- `status`;
- `provider` (`apple`, `google`, `paddle`, `manual`);
- `provider_customer_id` nullable;
- `provider_transaction_id` nullable;
- `starts_at`;
- `expires_at` nullable;
- `updated_at`.

## Identity design

Use Clerk user ID as external identity reference; do not duplicate password/auth data.

Guest state uses randomly generated `client_id`, not device fingerprinting.

When a guest signs in:

1. client sends local pending saved items;
2. API authenticates Clerk user;
3. server deduplicates by canonical `place_id`;
4. server returns merged saved state;
5. client marks migration complete.

## Data retention

Default recommendations for validation phase:

- raw screenshots: not retained;
- temporary R2 objects: <= 7 days only when explicitly enabled;
- derived place/resolution facts: retained for product operation/quality, with user-linked data deletable;
- event retention: define a policy before public launch;
- feedback: retained as quality signal, but detach from user on deletion where legally/operationally appropriate.

## Migration discipline

- immutable numbered D1 migrations;
- never edit a migration already applied to production;
- schema changes require new migration;
- seed/demo data separate from production migrations;
- CI should create a temporary/local DB and apply all migrations from zero.

