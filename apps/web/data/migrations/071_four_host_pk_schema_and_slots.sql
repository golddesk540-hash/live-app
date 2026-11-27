-- =============================================================================
-- Popo Live — Full Parity Phase F4: 4-Host PK Launch (Prompt 1 of 4)
-- Migration 071: 4-Host Battle Type, Four Host Slots, State Constraints & Compatibility
-- Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F4)
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS popolive;
SET search_path TO popolive, public;

-- 1. Extend pk_battles for 1v1 and 4_host battle types
ALTER TABLE popolive.pk_battles
  ALTER COLUMN host_b_id DROP NOT NULL,
  ALTER COLUMN host_b_room DROP NOT NULL,
  ALTER COLUMN host_b_nickname DROP NOT NULL;

ALTER TABLE popolive.pk_battles
  ADD COLUMN IF NOT EXISTS max_slots INT NOT NULL DEFAULT 2,
  ADD COLUMN IF NOT EXISTS created_by_host_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS winner_boost_id UUID;

-- Synchronize max_slots for any existing 4_host rows
UPDATE popolive.pk_battles
SET max_slots = 4
WHERE battle_type = '4_host' AND max_slots != 4;

-- Ensure battle_type constraint
ALTER TABLE popolive.pk_battles
  DROP CONSTRAINT IF EXISTS chk_pk_battles_battle_type;

ALTER TABLE popolive.pk_battles
  ADD CONSTRAINT chk_pk_battles_battle_type
  CHECK (battle_type IN ('1v1', '4_host'));

-- Ensure max_slots matches battle_type
ALTER TABLE popolive.pk_battles
  DROP CONSTRAINT IF EXISTS chk_pk_battles_max_slots;

ALTER TABLE popolive.pk_battles
  ADD CONSTRAINT chk_pk_battles_max_slots
  CHECK ((battle_type = '1v1' AND max_slots = 2) OR (battle_type = '4_host' AND max_slots = 4));

-- Ensure lifecycle status constraint
ALTER TABLE popolive.pk_battles
  DROP CONSTRAINT IF EXISTS chk_pk_battles_status;

ALTER TABLE popolive.pk_battles
  ADD CONSTRAINT chk_pk_battles_status
  CHECK (status IN (
    'created', 'inviting', 'waiting', 'ready',
    'confirmed', 'starting', 'active',
    'completed', 'ended', 'cancelled', 'failed'
  ));

CREATE INDEX IF NOT EXISTS idx_pk_battles_type_status
  ON popolive.pk_battles (battle_type, status, created_at DESC);

-- 2. Create pk_battle_participants table (Supports Slots 1..4)
CREATE TABLE IF NOT EXISTS popolive.pk_battle_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  battle_id UUID NOT NULL REFERENCES popolive.pk_battles(id) ON DELETE CASCADE,
  slot_number INT NOT NULL CHECK (slot_number >= 1 AND slot_number <= 4),
  host_id UUID NOT NULL REFERENCES popolive.users(id) ON DELETE RESTRICT,
  live_room_id UUID REFERENCES popolive.live_rooms(id) ON DELETE SET NULL,
  room_number VARCHAR(64) NOT NULL,
  host_nickname VARCHAR(128) NOT NULL,
  host_avatar TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'invited' CHECK (
    status IN ('created', 'invited', 'waiting', 'ready', 'active', 'declined', 'left', 'kicked', 'completed', 'cancelled')
  ),
  invitation_id UUID REFERENCES popolive.pk_invitations(id) ON DELETE SET NULL,
  score BIGINT NOT NULL DEFAULT 0 CHECK (score >= 0),
  is_winner BOOLEAN NOT NULL DEFAULT false,
  rank INT CHECK (rank IS NULL OR (rank >= 1 AND rank <= 4)),
  joined_at TIMESTAMPTZ,
  ready_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_pk_participant_battle_slot UNIQUE (battle_id, slot_number),
  CONSTRAINT uq_pk_participant_battle_host UNIQUE (battle_id, host_id)
);

CREATE INDEX IF NOT EXISTS idx_pk_participants_battle
  ON popolive.pk_battle_participants (battle_id, slot_number);

CREATE INDEX IF NOT EXISTS idx_pk_participants_host
  ON popolive.pk_battle_participants (host_id, status);

CREATE INDEX IF NOT EXISTS idx_pk_participants_room
  ON popolive.pk_battle_participants (live_room_id)
  WHERE live_room_id IS NOT NULL;

-- Enforce slot_number <= max_slots for battle_type at database level
CREATE OR REPLACE FUNCTION popolive.fn_enforce_pk_slot_limit()
RETURNS TRIGGER AS $$
DECLARE
  v_max_slots INT;
  v_battle_type VARCHAR(32);
BEGIN
  SELECT battle_type, max_slots INTO v_battle_type, v_max_slots
  FROM popolive.pk_battles
  WHERE id = NEW.battle_id;

  IF v_battle_type IS NULL THEN
    RAISE EXCEPTION 'PK battle % does not exist', NEW.battle_id;
  END IF;

  IF NEW.slot_number > v_max_slots THEN
    RAISE EXCEPTION 'Slot number % exceeds max_slots (%) for battle_type %', NEW.slot_number, v_max_slots, v_battle_type;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_enforce_pk_slot_limit ON popolive.pk_battle_participants;
CREATE TRIGGER trg_enforce_pk_slot_limit
  BEFORE INSERT OR UPDATE OF slot_number, battle_id
  ON popolive.pk_battle_participants
  FOR EACH ROW
  EXECUTE FUNCTION popolive.fn_enforce_pk_slot_limit();

-- 3. Extend pk_invitations for future 4-host slot targeting (schema compatibility)
ALTER TABLE popolive.pk_invitations
  ADD COLUMN IF NOT EXISTS battle_id UUID REFERENCES popolive.pk_battles(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS target_slot INT CHECK (target_slot IS NULL OR (target_slot >= 1 AND target_slot <= 4));

ALTER TABLE popolive.pk_invitations
  DROP CONSTRAINT IF EXISTS chk_pk_invitations_battle_type;

ALTER TABLE popolive.pk_invitations
  ADD CONSTRAINT chk_pk_invitations_battle_type
  CHECK (battle_type IN ('1v1', '4_host'));

-- 4. Extend pk_score_events for 4-host independent score lane compatibility
ALTER TABLE popolive.pk_score_events
  ADD COLUMN IF NOT EXISTS slot_number INT CHECK (slot_number IS NULL OR (slot_number >= 1 AND slot_number <= 4)),
  ADD COLUMN IF NOT EXISTS participant_id UUID REFERENCES popolive.pk_battle_participants(id) ON DELETE SET NULL;

-- 5. Extend pk_battle_results for 4-host multi-lane results compatibility
ALTER TABLE popolive.pk_battle_results
  ALTER COLUMN host_b_id DROP NOT NULL,
  ALTER COLUMN host_b_nickname DROP NOT NULL;

ALTER TABLE popolive.pk_battle_results
  ADD COLUMN IF NOT EXISTS rankings JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS winner_slot INT CHECK (winner_slot IS NULL OR (winner_slot >= 1 AND winner_slot <= 4)),
  ADD COLUMN IF NOT EXISTS winner_boost_id UUID REFERENCES popolive.pk_winner_boosts(id) ON DELETE SET NULL;

-- Ensure pk_winner_boosts FK on pk_battles if winner_boost_id is populated
ALTER TABLE popolive.pk_battles
  DROP CONSTRAINT IF EXISTS fk_pk_battles_winner_boost;

ALTER TABLE popolive.pk_battles
  ADD CONSTRAINT fk_pk_battles_winner_boost
  FOREIGN KEY (winner_boost_id) REFERENCES popolive.pk_winner_boosts(id) ON DELETE SET NULL;
