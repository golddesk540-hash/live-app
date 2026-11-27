-- =============================================================================
-- Popo Live — Full Parity Phase F6: Store Buttons & APK Decision (Prompt 1 of 4)
-- Migration 073: Official Store Configuration, Signed Decisions & Audit History
-- Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3–4 — F6)
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS popolive;
SET search_path TO popolive, public;

-- 1. Store Distribution Configuration & Signed Release Decisions
CREATE TABLE IF NOT EXISTS popolive.store_distribution_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id VARCHAR(128) NOT NULL DEFAULT 'com.popolive.app' CHECK (package_id = 'com.popolive.app'),
  bundle_id VARCHAR(128) NOT NULL DEFAULT 'com.popolive.app' CHECK (bundle_id = 'com.popolive.app'),
  google_play_url TEXT,
  google_play_verified BOOLEAN NOT NULL DEFAULT false,
  apple_app_store_url TEXT,
  apple_app_store_verified BOOLEAN NOT NULL DEFAULT false,
  huawei_appgallery_url TEXT,
  huawei_listing_verified BOOLEAN NOT NULL DEFAULT false,
  huawei_decision VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK (huawei_decision IN ('YES', 'NO', 'PENDING')),
  huawei_approved_by VARCHAR(128),
  huawei_decided_at TIMESTAMPTZ,
  direct_apk_decision VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK (direct_apk_decision IN ('YES', 'NO', 'PENDING')),
  direct_apk_approved_version VARCHAR(32),
  direct_apk_release_ref VARCHAR(128),
  direct_apk_sha256 VARCHAR(64),
  direct_apk_download_path TEXT,
  direct_apk_approved_by VARCHAR(128),
  direct_apk_decided_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_active_store_distribution_config
  ON popolive.store_distribution_config(package_id)
  WHERE is_active = true;

-- Seed initial unapproved/pending state (never invent store URLs or forge approvals)
INSERT INTO popolive.store_distribution_config (
  package_id, bundle_id, huawei_decision, direct_apk_decision, is_active
) VALUES (
  'com.popolive.app', 'com.popolive.app', 'PENDING', 'PENDING', true
)
ON CONFLICT DO NOTHING;

-- 2. Immutable Audit History for Release Distribution Decisions
CREATE TABLE IF NOT EXISTS popolive.store_distribution_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action VARCHAR(64) NOT NULL,
  actor_id VARCHAR(128) NOT NULL,
  previous_state JSONB,
  new_state JSONB NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_store_dist_audit_created
  ON popolive.store_distribution_audit_logs(created_at DESC);
