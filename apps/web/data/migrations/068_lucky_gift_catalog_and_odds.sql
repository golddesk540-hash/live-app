-- =============================================================================
-- Popo Live — Full Parity Phase F3: Lucky / Random Gifts
-- Migration 068: Lucky Gift Catalog, Authoritative Odds, Prize Pools & Max Return
-- Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F3)
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS popolive;
SET search_path TO popolive, public;

-- 1. Ensure 'lucky' Category Exists in gift_categories
INSERT INTO popolive.gift_categories (
  category_id, name, name_ur, short_name, short_name_ur, slug, description, icon, display_order, is_active, is_virtual_filter
) VALUES
  ('lucky', 'Lucky Gifts', 'خوش قسمت تحائف', 'Lucky', 'لکی', 'lucky', 'Exciting random return gifts with surprise coin multipliers', 'sparkles', 11, true, false)
ON CONFLICT (category_id) DO UPDATE SET
  name = EXCLUDED.name,
  name_ur = EXCLUDED.name_ur,
  short_name = EXCLUDED.short_name,
  short_name_ur = EXCLUDED.short_name_ur,
  description = EXCLUDED.description,
  icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- 2. Lucky Gift Prize Pools Table
CREATE TABLE IF NOT EXISTS popolive.lucky_gift_prize_pools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pool_name VARCHAR(100) UNIQUE NOT NULL,
  pool_type VARCHAR(40) NOT NULL DEFAULT 'dynamic' CHECK (pool_type IN ('dynamic', 'fixed_reserve', 'jackpot_accumulating')),
  total_reserve_coins BIGINT NOT NULL DEFAULT 1000000 CHECK (total_reserve_coins >= 0),
  allocated_coins BIGINT NOT NULL DEFAULT 0 CHECK (allocated_coins >= 0),
  available_coins BIGINT NOT NULL DEFAULT 1000000 CHECK (available_coins >= 0),
  max_payout_per_drop BIGINT NOT NULL DEFAULT 250000 CHECK (max_payout_per_drop > 0),
  is_exhausted BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lg_pool_active ON popolive.lucky_gift_prize_pools (is_active, is_exhausted);

-- Seed canonical default prize pool
INSERT INTO popolive.lucky_gift_prize_pools (
  pool_name, pool_type, total_reserve_coins, allocated_coins, available_coins, max_payout_per_drop, is_exhausted, is_active
) VALUES
  ('standard_lucky_prize_pool', 'dynamic', 1000000, 0, 1000000, 250000, false, true)
ON CONFLICT (pool_name) DO UPDATE SET
  total_reserve_coins = EXCLUDED.total_reserve_coins,
  available_coins = EXCLUDED.available_coins,
  max_payout_per_drop = EXCLUDED.max_payout_per_drop,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- 3. Seed Canonical Lucky Gifts into existing gift_catalog
INSERT INTO popolive.gift_catalog (
  gift_id, name, name_ur, description, description_ur, coin_price, category_id,
  thumbnail_url, image_url, animation_url, asset_type, gift_type, usage_count,
  is_popular, is_new, is_featured, display_order, is_active
) VALUES
  (
    'gift_lucky_crystal_10', 'Lucky Crystal', 'خوش قسمت کرسٹل',
    'A shimmering radiant crystal with potential random coin multiplier returns up to 50x.',
    'ایک چمکتا ہوا کرسٹل جس سے 50 گنا تک بے ترتیب سکوں کی واپسی کا موقع ملتا ہے۔',
    10, 'lucky',
    '/assets/gifts/lucky/thumbs/lucky_crystal.png', '/assets/gifts/lucky/lucky_crystal.png', '/assets/gifts/lucky/animations/lucky_crystal.json',
    'lottie', 'lucky', 0, true, true, true, 101, true
  ),
  (
    'gift_lucky_box_50', 'Lucky Mystery Chest', 'خوش قسمت پراسرار صندوق',
    'Unlock the golden mystery chest for a chance to multiply coins up to 100x.',
    '100 گنا تک سکوں کو ضرب دینے کے موقع کے لیے سنہری پراسرار صندوق کھولیں۔',
    50, 'lucky',
    '/assets/gifts/lucky/thumbs/lucky_box.png', '/assets/gifts/lucky/lucky_box.png', '/assets/gifts/lucky/animations/lucky_box.json',
    'lottie', 'lucky', 0, true, true, true, 102, true
  ),
  (
    'gift_lucky_wheel_100', 'Golden Fortune Wheel', 'سنہری قسمت کا پہیہ',
    'Spin the wheel of fortune! Win instant surprise returns up to 250x your gift value.',
    'قسمت کا پہیہ گھمائیں! اپنے تحفے کی قیمت کے 250 گنا تک فوری انعامات جیتیں۔',
    100, 'lucky',
    '/assets/gifts/lucky/thumbs/lucky_wheel.png', '/assets/gifts/lucky/lucky_wheel.png', '/assets/gifts/lucky/animations/lucky_wheel.json',
    'lottie', 'lucky', 0, true, false, true, 103, true
  ),
  (
    'gift_lucky_dragon_500', 'Mega Fortune Dragon', 'میگا خوش قسمت ڈریگن',
    'Summon the mythical celestial dragon for a legendary grand jackpot multiplier of 500x.',
    '500 گنا کے شاندار جیک پاٹ ملٹی پلائر کے لیے افسانوی آسمانی ڈریگن کو بلائیں۔',
    500, 'lucky',
    '/assets/gifts/lucky/thumbs/lucky_dragon.png', '/assets/gifts/lucky/lucky_dragon.png', '/assets/gifts/lucky/animations/lucky_dragon.json',
    'lottie', 'lucky', 0, false, true, true, 104, true
  )
ON CONFLICT (gift_id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  coin_price = EXCLUDED.coin_price,
  category_id = EXCLUDED.category_id,
  gift_type = EXCLUDED.gift_type,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- 4. Lucky Gift Configuration Table
CREATE TABLE IF NOT EXISTS popolive.lucky_gift_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_id VARCHAR(80) UNIQUE NOT NULL REFERENCES popolive.gift_catalog(gift_id) ON DELETE CASCADE,
  lucky_type VARCHAR(40) NOT NULL DEFAULT 'multiplier' CHECK (lucky_type IN ('multiplier', 'box', 'wheel', 'jackpot')),
  coin_price BIGINT NOT NULL CHECK (coin_price > 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  prize_pool_id UUID REFERENCES popolive.lucky_gift_prize_pools(id) ON DELETE SET NULL,
  min_return_multiplier NUMERIC(8, 2) NOT NULL DEFAULT 0.00 CHECK (min_return_multiplier >= 0),
  max_return_multiplier NUMERIC(8, 2) NOT NULL DEFAULT 500.00 CHECK (max_return_multiplier > 0),
  max_return_coins BIGINT NOT NULL CHECK (max_return_coins > 0),
  host_points_share_percent NUMERIC(5, 2) NOT NULL DEFAULT 70.00 CHECK (host_points_share_percent >= 0 AND host_points_share_percent <= 100),
  description TEXT,
  banner_url TEXT,
  icon_url TEXT,
  version INT NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_by VARCHAR(100) NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lg_config_active ON popolive.lucky_gift_configs (is_active);
CREATE INDEX IF NOT EXISTS idx_lg_config_gift_id ON popolive.lucky_gift_configs (gift_id);

-- 5. Lucky Gift Authoritative Odds Tiers Table
CREATE TABLE IF NOT EXISTS popolive.lucky_gift_odds_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_id UUID NOT NULL REFERENCES popolive.lucky_gift_configs(id) ON DELETE CASCADE,
  tier_name VARCHAR(64) NOT NULL,
  multiplier NUMERIC(8, 2) NOT NULL DEFAULT 0.00 CHECK (multiplier >= 0),
  coin_reward BIGINT NOT NULL DEFAULT 0 CHECK (coin_reward >= 0),
  probability_weight INT NOT NULL CHECK (probability_weight >= 0 AND probability_weight <= 10000),
  probability_percent NUMERIC(6, 4) NOT NULL CHECK (probability_percent >= 0 AND probability_percent <= 100),
  is_jackpot BOOLEAN NOT NULL DEFAULT false,
  display_label VARCHAR(64) NOT NULL,
  display_order INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unq_config_tier UNIQUE (config_id, tier_name)
);

CREATE INDEX IF NOT EXISTS idx_lg_odds_config ON popolive.lucky_gift_odds_tiers (config_id, display_order ASC);

-- 6. Lucky Gift Odds Audit & Version History Table
CREATE TABLE IF NOT EXISTS popolive.lucky_gift_odds_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_id UUID NOT NULL REFERENCES popolive.lucky_gift_configs(id) ON DELETE CASCADE,
  version INT NOT NULL,
  odds_snapshot JSONB NOT NULL,
  changed_by VARCHAR(100) NOT NULL,
  change_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lg_odds_hist_config ON popolive.lucky_gift_odds_history (config_id, version DESC);

-- 7. Seed Authoritative Configurations & Validated Odds Distributions (Exactly 10,000 bps = 100%)
DO $$
DECLARE
  v_pool_id UUID;
  v_conf_10 UUID;
  v_conf_50 UUID;
  v_conf_100 UUID;
  v_conf_500 UUID;
BEGIN
  SELECT id INTO v_pool_id FROM popolive.lucky_gift_prize_pools WHERE pool_name = 'standard_lucky_prize_pool' LIMIT 1;

  -- 7a. Seed Config for gift_lucky_crystal_10 (10 coins, max 50x = 500 coins)
  INSERT INTO popolive.lucky_gift_configs (
    gift_id, lucky_type, coin_price, is_active, prize_pool_id,
    min_return_multiplier, max_return_multiplier, max_return_coins,
    host_points_share_percent, description, banner_url, icon_url, created_by
  ) VALUES (
    'gift_lucky_crystal_10', 'multiplier', 10, true, v_pool_id,
    0.00, 50.00, 500,
    70.00, 'Radiant lucky crystal with surprise multiplier returns up to 50x',
    '/assets/gifts/lucky/banners/crystal_banner.png', '/assets/gifts/lucky/lucky_crystal.png', 'system'
  )
  ON CONFLICT (gift_id) DO UPDATE SET
    coin_price = EXCLUDED.coin_price,
    max_return_multiplier = EXCLUDED.max_return_multiplier,
    max_return_coins = EXCLUDED.max_return_coins,
    is_active = EXCLUDED.is_active,
    updated_at = NOW()
  RETURNING id INTO v_conf_10;

  DELETE FROM popolive.lucky_gift_odds_tiers WHERE config_id = v_conf_10;
  INSERT INTO popolive.lucky_gift_odds_tiers (
    config_id, tier_name, multiplier, coin_reward, probability_weight, probability_percent, is_jackpot, display_label, display_order
  ) VALUES
    (v_conf_10, 'miss', 0.00, 0, 5500, 55.0000, false, '0x (No Return)', 1),
    (v_conf_10, 'tier_1x', 1.00, 10, 2500, 25.0000, false, '1x (10 Coins)', 2),
    (v_conf_10, 'tier_2x', 2.00, 20, 1200, 12.0000, false, '2x (20 Coins)', 3),
    (v_conf_10, 'tier_5x', 5.00, 50, 550, 5.5000, false, '5x (50 Coins)', 4),
    (v_conf_10, 'tier_10x', 10.00, 100, 200, 2.0000, false, '10x (100 Coins)', 5),
    (v_conf_10, 'tier_50x', 50.00, 500, 50, 0.5000, true, '50x Mega Jackpot (500 Coins)', 6);

  -- 7b. Seed Config for gift_lucky_box_50 (50 coins, max 100x = 5,000 coins)
  INSERT INTO popolive.lucky_gift_configs (
    gift_id, lucky_type, coin_price, is_active, prize_pool_id,
    min_return_multiplier, max_return_multiplier, max_return_coins,
    host_points_share_percent, description, banner_url, icon_url, created_by
  ) VALUES (
    'gift_lucky_box_50', 'box', 50, true, v_pool_id,
    0.00, 100.00, 5000,
    70.00, 'Mystery treasure box with random multiplier returns up to 100x',
    '/assets/gifts/lucky/banners/box_banner.png', '/assets/gifts/lucky/lucky_box.png', 'system'
  )
  ON CONFLICT (gift_id) DO UPDATE SET
    coin_price = EXCLUDED.coin_price,
    max_return_multiplier = EXCLUDED.max_return_multiplier,
    max_return_coins = EXCLUDED.max_return_coins,
    is_active = EXCLUDED.is_active,
    updated_at = NOW()
  RETURNING id INTO v_conf_50;

  DELETE FROM popolive.lucky_gift_odds_tiers WHERE config_id = v_conf_50;
  INSERT INTO popolive.lucky_gift_odds_tiers (
    config_id, tier_name, multiplier, coin_reward, probability_weight, probability_percent, is_jackpot, display_label, display_order
  ) VALUES
    (v_conf_50, 'miss', 0.00, 0, 5200, 52.0000, false, '0x (No Return)', 1),
    (v_conf_50, 'tier_1x', 1.00, 50, 2600, 26.0000, false, '1x (50 Coins)', 2),
    (v_conf_50, 'tier_2x', 2.00, 100, 1300, 13.0000, false, '2x (100 Coins)', 3),
    (v_conf_50, 'tier_5x', 5.00, 250, 600, 6.0000, false, '5x (250 Coins)', 4),
    (v_conf_50, 'tier_20x', 20.00, 1000, 250, 2.5000, false, '20x (1,000 Coins)', 5),
    (v_conf_50, 'tier_100x', 100.00, 5000, 50, 0.5000, true, '100x Grand Chest (5,000 Coins)', 6);

  -- 7c. Seed Config for gift_lucky_wheel_100 (100 coins, max 250x = 25,000 coins)
  INSERT INTO popolive.lucky_gift_configs (
    gift_id, lucky_type, coin_price, is_active, prize_pool_id,
    min_return_multiplier, max_return_multiplier, max_return_coins,
    host_points_share_percent, description, banner_url, icon_url, created_by
  ) VALUES (
    'gift_lucky_wheel_100', 'wheel', 100, true, v_pool_id,
    0.00, 250.00, 25000,
    70.00, 'Fortune wheel spin with random multiplier returns up to 250x',
    '/assets/gifts/lucky/banners/wheel_banner.png', '/assets/gifts/lucky/lucky_wheel.png', 'system'
  )
  ON CONFLICT (gift_id) DO UPDATE SET
    coin_price = EXCLUDED.coin_price,
    max_return_multiplier = EXCLUDED.max_return_multiplier,
    max_return_coins = EXCLUDED.max_return_coins,
    is_active = EXCLUDED.is_active,
    updated_at = NOW()
  RETURNING id INTO v_conf_100;

  DELETE FROM popolive.lucky_gift_odds_tiers WHERE config_id = v_conf_100;
  INSERT INTO popolive.lucky_gift_odds_tiers (
    config_id, tier_name, multiplier, coin_reward, probability_weight, probability_percent, is_jackpot, display_label, display_order
  ) VALUES
    (v_conf_100, 'miss', 0.00, 0, 5000, 50.0000, false, '0x (No Return)', 1),
    (v_conf_100, 'tier_1x', 1.00, 100, 2700, 27.0000, false, '1x (100 Coins)', 2),
    (v_conf_100, 'tier_2x', 2.00, 200, 1350, 13.5000, false, '2x (200 Coins)', 3),
    (v_conf_100, 'tier_10x', 10.00, 1000, 650, 6.5000, false, '10x (1,000 Coins)', 4),
    (v_conf_100, 'tier_50x', 50.00, 5000, 260, 2.6000, false, '50x (5,000 Coins)', 5),
    (v_conf_100, 'tier_250x', 250.00, 25000, 40, 0.4000, true, '250x Golden Wheel (25,000 Coins)', 6);

  -- 7d. Seed Config for gift_lucky_dragon_500 (500 coins, max 500x = 250,000 coins)
  INSERT INTO popolive.lucky_gift_configs (
    gift_id, lucky_type, coin_price, is_active, prize_pool_id,
    min_return_multiplier, max_return_multiplier, max_return_coins,
    host_points_share_percent, description, banner_url, icon_url, created_by
  ) VALUES (
    'gift_lucky_dragon_500', 'jackpot', 500, true, v_pool_id,
    0.00, 500.00, 250000,
    70.00, 'Mythical mega dragon with grand jackpot multiplier up to 500x',
    '/assets/gifts/lucky/banners/dragon_banner.png', '/assets/gifts/lucky/lucky_dragon.png', 'system'
  )
  ON CONFLICT (gift_id) DO UPDATE SET
    coin_price = EXCLUDED.coin_price,
    max_return_multiplier = EXCLUDED.max_return_multiplier,
    max_return_coins = EXCLUDED.max_return_coins,
    is_active = EXCLUDED.is_active,
    updated_at = NOW()
  RETURNING id INTO v_conf_500;

  DELETE FROM popolive.lucky_gift_odds_tiers WHERE config_id = v_conf_500;
  INSERT INTO popolive.lucky_gift_odds_tiers (
    config_id, tier_name, multiplier, coin_reward, probability_weight, probability_percent, is_jackpot, display_label, display_order
  ) VALUES
    (v_conf_500, 'miss', 0.00, 0, 4800, 48.0000, false, '0x (No Return)', 1),
    (v_conf_500, 'tier_1x', 1.00, 500, 2800, 28.0000, false, '1x (500 Coins)', 2),
    (v_conf_500, 'tier_2x', 2.00, 1000, 1400, 14.0000, false, '2x (1,000 Coins)', 3),
    (v_conf_500, 'tier_10x', 10.00, 5000, 680, 6.8000, false, '10x (5,000 Coins)', 4),
    (v_conf_500, 'tier_100x', 100.00, 50000, 290, 2.9000, false, '100x (50,000 Coins)', 5),
    (v_conf_500, 'tier_500x', 500.00, 250000, 30, 0.3000, true, '500x Dragon Jackpot (250,000 Coins)', 6);

END $$;
