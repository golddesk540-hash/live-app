-- =============================================================================
-- Popo Live — Full Parity Phase F5: Second-Level Agent Commission (Prompt 1 of 4)
-- Migration 072: Agency Hierarchy (Agent -> Sub-Agent -> Host) & Finance Rules
-- Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F5)
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS popolive;
SET search_path TO popolive, public;

-- 1. Extend agent_profiles with L1/L2 hierarchy columns
ALTER TABLE popolive.agent_profiles
  ADD COLUMN IF NOT EXISTS parent_agent_user_id UUID REFERENCES popolive.users(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS agent_level INT NOT NULL DEFAULT 1;

ALTER TABLE popolive.agent_profiles
  DROP CONSTRAINT IF EXISTS chk_agent_profiles_level;

ALTER TABLE popolive.agent_profiles
  ADD CONSTRAINT chk_agent_profiles_level
  CHECK (agent_level IN (1, 2));

ALTER TABLE popolive.agent_profiles
  DROP CONSTRAINT IF EXISTS chk_agent_profiles_hierarchy;

ALTER TABLE popolive.agent_profiles
  ADD CONSTRAINT chk_agent_profiles_hierarchy
  CHECK (
    (agent_level = 1 AND parent_agent_user_id IS NULL) OR
    (agent_level = 2 AND parent_agent_user_id IS NOT NULL AND parent_agent_user_id <> user_id)
  );

CREATE INDEX IF NOT EXISTS idx_agent_profiles_parent
  ON popolive.agent_profiles(parent_agent_user_id)
  WHERE parent_agent_user_id IS NOT NULL;

-- Trigger to prevent circular hierarchy, enforce active L1 parent, and enforce max depth 2
CREATE OR REPLACE FUNCTION popolive.fn_validate_agent_hierarchy()
RETURNS TRIGGER AS $$
DECLARE
  v_parent_level INT;
  v_parent_status VARCHAR(32);
  v_has_children BOOLEAN;
BEGIN
  IF NEW.agent_level = 2 THEN
    IF NEW.parent_agent_user_id IS NULL THEN
      RAISE EXCEPTION 'L2 sub-agent must have a valid parent_agent_user_id';
    END IF;

    IF NEW.parent_agent_user_id = NEW.user_id THEN
      RAISE EXCEPTION 'Circular hierarchy forbidden: agent cannot be its own parent';
    END IF;

    SELECT agent_level, status INTO v_parent_level, v_parent_status
    FROM popolive.agent_profiles
    WHERE user_id = NEW.parent_agent_user_id;

    IF v_parent_level IS NULL THEN
      RAISE EXCEPTION 'Parent agent % does not exist in agent_profiles', NEW.parent_agent_user_id;
    END IF;

    IF v_parent_level <> 1 THEN
      RAISE EXCEPTION 'Parent agent % must be a Level-1 (L1) agent (max hierarchy depth is 2)', NEW.parent_agent_user_id;
    END IF;

    IF v_parent_status <> 'active' THEN
      RAISE EXCEPTION 'Parent agent % must be active (current status: %)', NEW.parent_agent_user_id, v_parent_status;
    END IF;

    -- Prevent an L1 agent who already has sub-agents from being demoted to L2 (cycle/depth violation)
    SELECT EXISTS(
      SELECT 1 FROM popolive.agent_profiles WHERE parent_agent_user_id = NEW.user_id
    ) INTO v_has_children;

    IF v_has_children THEN
      RAISE EXCEPTION 'Circular/depth violation: agent % has existing sub-agents and cannot become an L2 sub-agent', NEW.user_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_agent_hierarchy ON popolive.agent_profiles;
CREATE TRIGGER trg_validate_agent_hierarchy
  BEFORE INSERT OR UPDATE OF agent_level, parent_agent_user_id
  ON popolive.agent_profiles
  FOR EACH ROW
  EXECUTE FUNCTION popolive.fn_validate_agent_hierarchy();

-- 2. Extend agency_members for Host -> Sub-Agent / Agent Assignment
ALTER TABLE popolive.agency_members
  ADD COLUMN IF NOT EXISTS assigned_agent_user_id UUID REFERENCES popolive.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS parent_l1_agent_user_id UUID REFERENCES popolive.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS relationship_status VARCHAR(32) NOT NULL DEFAULT 'active';

ALTER TABLE popolive.agency_members
  DROP CONSTRAINT IF EXISTS chk_agency_members_rel_status;

ALTER TABLE popolive.agency_members
  ADD CONSTRAINT chk_agency_members_rel_status
  CHECK (relationship_status IN ('active', 'inactive', 'suspended', 'ended'));

-- Prevent duplicate active host assignment across agencies/agents
DROP INDEX IF EXISTS popolive.uq_active_host_assignment;
CREATE UNIQUE INDEX uq_active_host_assignment
  ON popolive.agency_members(host_user_id)
  WHERE relationship_status = 'active' AND status = 'active';

CREATE INDEX IF NOT EXISTS idx_agency_members_assigned_agent
  ON popolive.agency_members(assigned_agent_user_id, relationship_status);

CREATE INDEX IF NOT EXISTS idx_agency_members_parent_l1
  ON popolive.agency_members(parent_l1_agent_user_id, relationship_status);

-- 3. Seed Authoritative L1 & L2 Commission Rules in popolive.finance_rules
INSERT INTO popolive.finance_rules (
  rule_key, rule_value, description, updated_by, updated_at
) VALUES
  (
    'agent_l1_percent',
    '8.0000',
    'Approved Popo Live F5 rule: Level-1 (L1) parent agent commission percentage',
    'system_f5_p1',
    NOW()
  ),
  (
    'agent_l2_percent',
    '2.0000',
    'Approved Popo Live F5 rule: Level-2 (L2) sub-agent commission percentage',
    'system_f5_p1',
    NOW()
  )
ON CONFLICT (rule_key) DO UPDATE SET
  rule_value = EXCLUDED.rule_value,
  description = EXCLUDED.description,
  updated_by = EXCLUDED.updated_by,
  updated_at = NOW();

-- 4. Commission Rule Audit History Table
CREATE TABLE IF NOT EXISTS popolive.agent_commission_rule_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_key VARCHAR(64) NOT NULL,
  previous_value NUMERIC(10,4),
  new_value NUMERIC(10,4) NOT NULL,
  changed_by VARCHAR(100) NOT NULL,
  change_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_rule_history_key
  ON popolive.agent_commission_rule_history(rule_key, created_at DESC);
