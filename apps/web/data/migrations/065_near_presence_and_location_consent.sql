-- ============================================================================
-- Migration 065: Near Presence & Location Consent
-- Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Phase F1 Prompt 1)
-- Scope: Near Presence, Foreground Location Consent, Coarse Geohash, Expiry
-- Schema: popolive
-- ============================================================================

SET search_path TO popolive, public;

-- 1. Create near_presence table
CREATE TABLE IF NOT EXISTS popolive.near_presence (
  user_id UUID PRIMARY KEY REFERENCES popolive.users(id) ON DELETE CASCADE,
  consent_enabled BOOLEAN NOT NULL DEFAULT false,
  latitude NUMERIC(9,6) DEFAULT NULL,
  longitude NUMERIC(9,6) DEFAULT NULL,
  coarse_geohash VARCHAR(12) DEFAULT NULL,
  city VARCHAR(120) DEFAULT NULL,
  country_code VARCHAR(8) DEFAULT NULL,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Indexes for efficient spatial/coarse discovery and consent filtering
CREATE INDEX IF NOT EXISTS idx_near_presence_geohash 
  ON popolive.near_presence (coarse_geohash, consent_enabled, last_seen_at);

CREATE INDEX IF NOT EXISTS idx_near_presence_last_seen 
  ON popolive.near_presence (last_seen_at DESC);

CREATE INDEX IF NOT EXISTS idx_near_presence_user_consent 
  ON popolive.near_presence (user_id, consent_enabled);

CREATE INDEX IF NOT EXISTS idx_near_presence_city_country 
  ON popolive.near_presence (country_code, city);

-- 3. Automatic updated_at trigger function
CREATE OR REPLACE FUNCTION popolive.fn_update_near_presence_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_near_presence_updated_at ON popolive.near_presence;
CREATE TRIGGER trg_near_presence_updated_at
  BEFORE UPDATE ON popolive.near_presence
  FOR EACH ROW
  EXECUTE FUNCTION popolive.fn_update_near_presence_timestamp();

-- 4. Stored function for stale presence cleanup (defaults to 24 hours)
CREATE OR REPLACE FUNCTION popolive.cleanup_stale_near_presence(hours_threshold INT DEFAULT 24)
RETURNS INT AS $$
DECLARE
  deleted_count INT;
BEGIN
  DELETE FROM popolive.near_presence
  WHERE last_seen_at < (CURRENT_TIMESTAMP - (hours_threshold || ' hours')::INTERVAL)
    AND consent_enabled = true;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- 5. Comments explaining privacy guarantees & security constraints
COMMENT ON TABLE popolive.near_presence IS 'Stores coarse foreground location presence and explicit user consent for Near Discovery';
COMMENT ON COLUMN popolive.near_presence.consent_enabled IS 'Explicit user consent toggle. When false, location coordinates are cleared and user is hidden from near discovery';
COMMENT ON COLUMN popolive.near_presence.coarse_geohash IS 'Coarse geohash cell (~1.2km to 5km precision). Exact high-precision GPS coordinates are never broadcast';
