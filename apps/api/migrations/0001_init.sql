PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS places (
  id TEXT PRIMARY KEY,
  amap_poi_id TEXT UNIQUE,
  name_en TEXT NOT NULL,
  name_zh TEXT NOT NULL,
  branch TEXT,
  city TEXT NOT NULL,
  district TEXT,
  address_zh TEXT NOT NULL,
  address_en TEXT,
  category TEXT,
  latitude REAL,
  longitude REAL,
  verification TEXT NOT NULL CHECK (verification IN ('verified-poi', 'candidate', 'ai-only')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS resolutions (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  input_kind TEXT NOT NULL,
  input_text TEXT,
  source_object_key TEXT,
  extracted_query TEXT,
  place_id TEXT,
  confidence REAL,
  verification TEXT,
  status TEXT NOT NULL CHECK (status IN ('succeeded', 'failed')),
  error_code TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(place_id) REFERENCES places(id)
);

CREATE INDEX IF NOT EXISTS idx_resolutions_user_created ON resolutions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_resolutions_place ON resolutions(place_id);

CREATE TABLE IF NOT EXISTS saved_places (
  user_id TEXT NOT NULL,
  place_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY(user_id, place_id),
  FOREIGN KEY(place_id) REFERENCES places(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS usage_events (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  anonymous_id TEXT,
  name TEXT NOT NULL,
  properties_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_usage_event_name_created ON usage_events(name, created_at DESC);

CREATE TABLE IF NOT EXISTS entitlements (
  user_id TEXT NOT NULL,
  entitlement_key TEXT NOT NULL,
  plan TEXT NOT NULL,
  status TEXT NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN ('apple', 'google', 'paddle', 'manual')),
  provider_customer_id TEXT,
  provider_subscription_id TEXT,
  expires_at TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(user_id, entitlement_key)
);
