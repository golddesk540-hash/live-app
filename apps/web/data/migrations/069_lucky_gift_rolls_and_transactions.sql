-- =============================================================================
-- Popo Live — Full Parity Phase F3: Lucky / Random Gifts
-- Migration 069: Lucky Gift Rolls, Random Outcome Persistence & Transaction Types
-- Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F3)
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS popolive;
SET search_path TO popolive, public;

-- 1. Upgrade coin_transactions check constraint to support lucky gift types
ALTER TABLE popolive.coin_transactions
  DROP CONSTRAINT IF EXISTS coin_transactions_transaction_type_check;

ALTER TABLE popolive.coin_transactions
  ADD CONSTRAINT coin_transactions_transaction_type_check CHECK (
    transaction_type = ANY (ARRAY[
      'topup',
      'gift_sent',
      'admin_credit',
      'admin_debit',
      'reversal',
      'initial_credit',
      'feature_spend',
      'seller_sale',
      'seller_purchase',
      'seller_transfer',
      'vip_subscribe',
      'withdrawal',
      'task_reward',
      'earning_credit',
      'lucky_gift_send',
      'lucky_gift_win'
    ])
  );

-- 2. Lucky Gift Rolls Table (Persists authoritative server-side roll outcomes)
CREATE TABLE IF NOT EXISTS popolive.lucky_gift_rolls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roll_id VARCHAR(100) UNIQUE NOT NULL,
  gift_id VARCHAR(80) NOT NULL REFERENCES popolive.gift_catalog(gift_id),
  config_id UUID NOT NULL REFERENCES popolive.lucky_gift_configs(id),
  sender_id VARCHAR(100) NOT NULL,
  recipient_id VARCHAR(100) NOT NULL,
  live_room_id VARCHAR(100),
  coin_spend BIGINT NOT NULL CHECK (coin_spend > 0),
  random_basis_point INT NOT NULL CHECK (random_basis_point >= 0 AND random_basis_point < 10000),
  selected_tier_name VARCHAR(64) NOT NULL,
  multiplier NUMERIC(8, 2) NOT NULL DEFAULT 0.00 CHECK (multiplier >= 0),
  reward_coins BIGINT NOT NULL DEFAULT 0 CHECK (reward_coins >= 0),
  is_win BOOLEAN NOT NULL DEFAULT false,
  is_jackpot BOOLEAN NOT NULL DEFAULT false,
  display_label VARCHAR(64) NOT NULL,
  prize_pool_id UUID REFERENCES popolive.lucky_gift_prize_pools(id),
  odds_version INT NOT NULL DEFAULT 1,
  spend_transaction_id VARCHAR(100) REFERENCES popolive.coin_transactions(transaction_id),
  reward_transaction_id VARCHAR(100) REFERENCES popolive.coin_transactions(transaction_id),
  idempotency_key VARCHAR(150) UNIQUE,
  status VARCHAR(32) NOT NULL DEFAULT 'completed' CHECK (status IN ('initiated', 'completed', 'failed', 'refunded')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lgr_sender ON popolive.lucky_gift_rolls (sender_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lgr_gift ON popolive.lucky_gift_rolls (gift_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lgr_room ON popolive.lucky_gift_rolls (live_room_id) WHERE live_room_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_lgr_pool ON popolive.lucky_gift_rolls (prize_pool_id) WHERE prize_pool_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_lgr_idempotency ON popolive.lucky_gift_rolls (idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_lgr_status ON popolive.lucky_gift_rolls (status);
