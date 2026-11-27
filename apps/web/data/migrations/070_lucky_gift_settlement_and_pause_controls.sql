-- =============================================================================
-- Popo Live — Full Parity Phase F3: Lucky / Random Gifts
-- Migration 070: Lucky Gift Settlement Ledger, Host Share & Admin Pause Controls
-- Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F3)
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS popolive;
SET search_path TO popolive, public;

-- 1. Upgrade points_transactions transaction_type constraint to include 'lucky_gift_earned'
ALTER TABLE popolive.points_transactions
  DROP CONSTRAINT IF EXISTS points_transactions_transaction_type_check;

ALTER TABLE popolive.points_transactions
  ADD CONSTRAINT points_transactions_transaction_type_check
  CHECK (transaction_type = ANY (ARRAY[
    'gift_earned',
    'pk_gift_earned',
    'admin_credit',
    'admin_debit',
    'reversal',
    'task_reward',
    'starter_pack',
    'agent_commission',
    'withdrawal_debit',
    'withdrawal_refund',
    'lucky_gift_earned'
  ]));

-- 2. Seed Authoritative Finance Rules for Lucky Gifts in popolive.finance_rules
INSERT INTO popolive.finance_rules (
  rule_key, rule_value, description, updated_by, updated_at
) VALUES
  (
    'lucky_gift_host_share_percent',
    '70.0000',
    'Approved Popo Live F3 rule: host points share percentage on lucky gift net spend',
    'system_f3_p3',
    NOW()
  ),
  (
    'lucky_gift_platform_share_percent',
    '30.0000',
    'Platform retained share percentage on lucky gift net spend (100 - lucky_gift_host_share_percent)',
    'system_f3_p3',
    NOW()
  ),
  (
    'lucky_gifts_globally_paused',
    '0.0000',
    'Administrative global pause status for lucky gifts (1 = paused, 0 = active)',
    'system_f3_p3',
    NOW()
  )
ON CONFLICT (rule_key) DO UPDATE SET
  rule_value = EXCLUDED.rule_value,
  description = EXCLUDED.description,
  updated_by = EXCLUDED.updated_by,
  updated_at = NOW();

-- 3. Enhance lucky_gift_rolls with Host Settlement & Net Spend Columns
ALTER TABLE popolive.lucky_gift_rolls
  ADD COLUMN IF NOT EXISTS host_points_earned NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (host_points_earned >= 0),
  ADD COLUMN IF NOT EXISTS host_share_percentage NUMERIC(5,2) NOT NULL DEFAULT 70.00 CHECK (host_share_percentage >= 0 AND host_share_percentage <= 100),
  ADD COLUMN IF NOT EXISTS net_spend_coins NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (net_spend_coins >= 0),
  ADD COLUMN IF NOT EXISTS platform_coins_earned NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (platform_coins_earned >= 0),
  ADD COLUMN IF NOT EXISTS host_transaction_id VARCHAR(128);

-- 4. Create Indexes for Host Settlement & Fast Admin Activity Queries
CREATE INDEX IF NOT EXISTS idx_lucky_gift_rolls_host_tx
  ON popolive.lucky_gift_rolls(host_transaction_id)
  WHERE host_transaction_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_lucky_gift_rolls_recipient
  ON popolive.lucky_gift_rolls(recipient_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_lucky_gift_rolls_activity
  ON popolive.lucky_gift_rolls(created_at DESC);
