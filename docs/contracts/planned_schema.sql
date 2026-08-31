-- Draft target schema for the next implementation iteration.
-- Do not apply blindly. Convert to a numbered D1 migration after reviewing current production migration state.

PRAGMA foreign_keys = ON;

CREATE TABLE places_v2 (
  id TEXT PRIMARY KEY,
  provider TEXT,
  provider_place_id TEXT,
  name_zh TEXT NOT NULL,
  name_en TEXT,
  pinyin TEXT,
  branch_zh TEXT,
  branch_en TEXT,
  address_zh TEXT,
  address_en TEXT,
  city TEXT NOT NULL,
  district TEXT,
  category TEXT,
  latitude REAL,
  longitude REAL,
  phone TEXT,
  provider_updated_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(provider, provider_place_id)
);

CREATE TABLE place_aliases (
  id TEXT PRIMARY KEY,
  place_id TEXT NOT NULL,
  alias TEXT NOT NULL,
  alias_normalized TEXT NOT NULL,
  language TEXT,
  source_type TEXT NOT NULL,
  confidence REAL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(place_id) REFERENCES places_v2(id) ON DELETE CASCADE
);
CREATE INDEX idx_place_alias_normalized ON place_aliases(alias_normalized);

CREATE TABLE resolutions_v2 (
  id TEXT PRIMARY KEY,
  client_id TEXT,
  user_id TEXT,
  input_kind TEXT NOT NULL,
  input_text_redacted TEXT,
  source_asset_id TEXT,
  city_hint TEXT,
  extracted_clues_json TEXT,
  selected_place_id TEXT,
  status TEXT NOT NULL CHECK(status IN ('processing','succeeded','ambiguous','unverified','failed')),
  verification_status TEXT CHECK(verification_status IN ('verified','likely','ambiguous','unverified')),
  confidence REAL,
  extractor_version TEXT,
  resolver_version TEXT,
  latency_ms INTEGER,
  error_code TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT,
  FOREIGN KEY(selected_place_id) REFERENCES places_v2(id)
);
CREATE INDEX idx_resolution_user_created ON resolutions_v2(user_id, created_at DESC);
CREATE INDEX idx_resolution_client_created ON resolutions_v2(client_id, created_at DESC);

CREATE TABLE resolution_candidates (
  resolution_id TEXT NOT NULL,
  place_id TEXT,
  rank INTEGER NOT NULL,
  score REAL NOT NULL,
  match_reasons_json TEXT,
  contradictions_json TEXT,
  provider_snapshot_json TEXT,
  created_at TEXT NOT NULL,
  PRIMARY KEY(resolution_id, rank),
  FOREIGN KEY(resolution_id) REFERENCES resolutions_v2(id) ON DELETE CASCADE,
  FOREIGN KEY(place_id) REFERENCES places_v2(id)
);

CREATE TABLE resolution_feedback (
  id TEXT PRIMARY KEY,
  resolution_id TEXT NOT NULL,
  client_id TEXT,
  user_id TEXT,
  feedback_type TEXT NOT NULL,
  correct_place_id TEXT,
  comment TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(resolution_id) REFERENCES resolutions_v2(id) ON DELETE CASCADE,
  FOREIGN KEY(correct_place_id) REFERENCES places_v2(id)
);

CREATE TABLE trips (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  start_date TEXT,
  end_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE saved_places_v2 (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  place_id TEXT NOT NULL,
  trip_id TEXT,
  note TEXT,
  sort_order INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(place_id) REFERENCES places_v2(id) ON DELETE CASCADE,
  FOREIGN KEY(trip_id) REFERENCES trips(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX idx_saved_unique ON saved_places_v2(user_id, place_id, IFNULL(trip_id, ''));

CREATE TABLE source_assets (
  id TEXT PRIMARY KEY,
  r2_key TEXT NOT NULL,
  mime_type TEXT,
  size_bytes INTEGER,
  retention_expires_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE usage_events_v2 (
  id TEXT PRIMARY KEY,
  client_id TEXT,
  user_id TEXT,
  session_id TEXT,
  event_name TEXT NOT NULL,
  resolution_id TEXT,
  place_id TEXT,
  properties_json TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_event_name_created ON usage_events_v2(event_name, created_at DESC);

CREATE TABLE entitlements_v2 (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  plan TEXT NOT NULL,
  status TEXT NOT NULL,
  provider TEXT NOT NULL CHECK(provider IN ('apple','google','paddle','manual')),
  provider_customer_id TEXT,
  provider_transaction_id TEXT,
  starts_at TEXT,
  expires_at TEXT,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_entitlement_user ON entitlements_v2(user_id, status, expires_at);
