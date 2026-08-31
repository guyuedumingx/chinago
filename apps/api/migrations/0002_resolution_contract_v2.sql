PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS places_v2 (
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

CREATE TABLE IF NOT EXISTS resolutions_v2 (
  id TEXT PRIMARY KEY,
  client_id TEXT,
  user_id TEXT,
  input_kind TEXT NOT NULL CHECK(input_kind IN ('text', 'link', 'image', 'unknown')),
  input_text_redacted TEXT,
  source_asset_id TEXT,
  city_hint TEXT,
  extracted_clues_json TEXT,
  selected_place_id TEXT,
  status TEXT NOT NULL CHECK(status IN ('processing', 'succeeded', 'ambiguous', 'unverified', 'failed')),
  verification_status TEXT CHECK(verification_status IN ('verified', 'likely', 'ambiguous', 'unverified')),
  confidence REAL CHECK(confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  extractor_version TEXT,
  resolver_version TEXT,
  latency_ms INTEGER,
  error_code TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT,
  FOREIGN KEY(selected_place_id) REFERENCES places_v2(id)
);

CREATE INDEX IF NOT EXISTS idx_resolutions_v2_user_created ON resolutions_v2(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_resolutions_v2_client_created ON resolutions_v2(client_id, created_at DESC);

CREATE TABLE IF NOT EXISTS resolution_candidates (
  resolution_id TEXT NOT NULL,
  place_id TEXT,
  rank INTEGER NOT NULL CHECK(rank BETWEEN 1 AND 5),
  score REAL NOT NULL CHECK(score >= 0 AND score <= 1),
  match_reasons_json TEXT NOT NULL DEFAULT '[]',
  contradictions_json TEXT NOT NULL DEFAULT '[]',
  provider_snapshot_json TEXT,
  created_at TEXT NOT NULL,
  PRIMARY KEY(resolution_id, rank),
  FOREIGN KEY(resolution_id) REFERENCES resolutions_v2(id) ON DELETE CASCADE,
  FOREIGN KEY(place_id) REFERENCES places_v2(id)
);

CREATE TABLE IF NOT EXISTS resolution_feedback (
  id TEXT PRIMARY KEY,
  resolution_id TEXT NOT NULL,
  client_id TEXT,
  user_id TEXT,
  feedback_type TEXT NOT NULL CHECK(feedback_type IN (
    'correct', 'wrong_branch', 'wrong_place', 'address_wrong', 'closed_or_moved', 'none_match'
  )),
  correct_place_id TEXT,
  comment TEXT CHECK(comment IS NULL OR length(comment) <= 500),
  created_at TEXT NOT NULL,
  FOREIGN KEY(resolution_id) REFERENCES resolutions_v2(id) ON DELETE CASCADE,
  FOREIGN KEY(correct_place_id) REFERENCES places_v2(id)
);
