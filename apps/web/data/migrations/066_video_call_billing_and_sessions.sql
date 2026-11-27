-- =============================================================================
-- Popo Live — Full Parity Phase F2: Paid 1-to-1 Video Calls
-- Migration 066: Video Call Rates, Sessions, and Per-Minute Coin Charges
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS popolive;
SET search_path TO popolive, public;

-- 1. Video Call Pricing Rates Table (Rate Cards)
CREATE TABLE IF NOT EXISTS popolive.video_call_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rate_id VARCHAR(64) UNIQUE NOT NULL,
  tier_name VARCHAR(64) NOT NULL DEFAULT 'standard',
  host_user_id VARCHAR(100),
  coins_per_minute BIGINT NOT NULL CHECK (coins_per_minute > 0),
  host_share_percent NUMERIC(5, 2) NOT NULL DEFAULT 70.00 CHECK (host_share_percent >= 0 AND host_share_percent <= 100),
  is_active BOOLEAN NOT NULL DEFAULT true,
  description TEXT,
  created_by VARCHAR(100) NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vcr_tier_active ON popolive.video_call_rates (tier_name, is_active);
CREATE INDEX IF NOT EXISTS idx_vcr_host ON popolive.video_call_rates (host_user_id) WHERE host_user_id IS NOT NULL;

-- Canonical default rates
INSERT INTO popolive.video_call_rates (rate_id, tier_name, coins_per_minute, host_share_percent, is_active, description, created_by)
VALUES
  ('rate_standard_60', 'standard', 60, 70.00, true, 'Default 1-to-1 video call standard rate: 60 coins/min (70% host share)', 'system'),
  ('rate_vip_120', 'vip', 120, 70.00, true, 'VIP 1-to-1 video call rate: 120 coins/min (70% host share)', 'system'),
  ('rate_premium_180', 'premium', 180, 70.00, true, 'Premium 1-to-1 video call rate: 180 coins/min (70% host share)', 'system')
ON CONFLICT (rate_id) DO UPDATE SET
  coins_per_minute = EXCLUDED.coins_per_minute,
  host_share_percent = EXCLUDED.host_share_percent,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- 2. Video Call Sessions Table
CREATE TABLE IF NOT EXISTS popolive.video_call_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(100) UNIQUE NOT NULL,
  caller_id VARCHAR(100) NOT NULL,
  receiver_id VARCHAR(100) NOT NULL,
  rate_id UUID REFERENCES popolive.video_call_rates(id),
  coins_per_minute BIGINT NOT NULL CHECK (coins_per_minute > 0),
  host_share_percent NUMERIC(5, 2) NOT NULL DEFAULT 70.00,
  status VARCHAR(32) NOT NULL DEFAULT 'initiated' CHECK (
    status IN ('initiated', 'ringing', 'connected', 'ended', 'rejected', 'missed', 'cancelled', 'insufficient_coins')
  ),
  channel_name VARCHAR(128) NOT NULL,
  caller_token TEXT,
  receiver_token TEXT,
  idempotency_key VARCHAR(150) UNIQUE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  connected_at TIMESTAMPTZ,
  last_heartbeat_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  duration_seconds INT NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  billed_minutes INT NOT NULL DEFAULT 0 CHECK (billed_minutes >= 0),
  total_coins_charged BIGINT NOT NULL DEFAULT 0 CHECK (total_coins_charged >= 0),
  total_host_points_earned BIGINT NOT NULL DEFAULT 0 CHECK (total_host_points_earned >= 0),
  end_reason VARCHAR(64),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vcs_caller_status ON popolive.video_call_sessions (caller_id, status);
CREATE INDEX IF NOT EXISTS idx_vcs_receiver_status ON popolive.video_call_sessions (receiver_id, status);
CREATE INDEX IF NOT EXISTS idx_vcs_created ON popolive.video_call_sessions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vcs_channel ON popolive.video_call_sessions (channel_name);

-- 3. Video Call Charges Table (Per-Minute Ledger Link)
CREATE TABLE IF NOT EXISTS popolive.video_call_charges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  charge_id VARCHAR(100) UNIQUE NOT NULL,
  session_id VARCHAR(100) NOT NULL REFERENCES popolive.video_call_sessions(session_id) ON DELETE CASCADE,
  user_id VARCHAR(100) NOT NULL,
  receiver_id VARCHAR(100) NOT NULL,
  minute_index INT NOT NULL CHECK (minute_index >= 1),
  coins_charged BIGINT NOT NULL CHECK (coins_charged >= 0),
  host_points_credited BIGINT NOT NULL CHECK (host_points_credited >= 0),
  coin_transaction_id VARCHAR(100),
  points_transaction_id VARCHAR(100),
  idempotency_key VARCHAR(150) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unq_session_minute UNIQUE (session_id, minute_index)
);

CREATE INDEX IF NOT EXISTS idx_vcc_user_session ON popolive.video_call_charges (user_id, session_id);
CREATE INDEX IF NOT EXISTS idx_vcc_created ON popolive.video_call_charges (created_at DESC);
