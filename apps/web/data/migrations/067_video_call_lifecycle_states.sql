-- =============================================================================
-- Popo Live — Full Parity Phase F2: Paid 1-to-1 Video Calls
-- Migration 067: Video Call Lifecycle States & Media Connection Metadata
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS popolive;
SET search_path TO popolive, public;

-- 1. Upgrade status check constraint on video_call_sessions
ALTER TABLE popolive.video_call_sessions
  DROP CONSTRAINT IF EXISTS video_call_sessions_status_check;

ALTER TABLE popolive.video_call_sessions
  ADD CONSTRAINT video_call_sessions_status_check CHECK (
    status IN (
      'requesting',
      'initiated',
      'ringing',
      'accepted',
      'connected',
      'ended',
      'rejected',
      'cancelled',
      'failed',
      'timed_out',
      'missed',
      'insufficient_coins'
    )
  );

-- 2. Add media connection and verification columns if missing
ALTER TABLE popolive.video_call_sessions
  ADD COLUMN IF NOT EXISTS media_state VARCHAR(32) NOT NULL DEFAULT 'disconnected',
  ADD COLUMN IF NOT EXISTS caller_joined_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS receiver_joined_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS caller_uid INT,
  ADD COLUMN IF NOT EXISTS receiver_uid INT,
  ADD COLUMN IF NOT EXISTS reconnect_count INT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_vcs_media_state ON popolive.video_call_sessions (media_state);
