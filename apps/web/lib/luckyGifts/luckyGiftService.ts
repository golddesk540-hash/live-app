/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F3: AUTHORITATIVE LUCKY GIFT SERVICE
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F3)
 *
 * Responsibilities:
 *  1. Authoritative odds validation (strict 10,000 bps distribution guarantee).
 *  2. Maximum return bounds enforcement (multiplier & coins).
 *  3. Server-side prize pool availability and exhaustion checks.
 *  4. Public catalog exposure (sensitive internal odds stripped).
 *  5. Admin configuration and versioned odds audit logging.
 * =============================================================================
 */

import crypto from 'crypto';
import { query, withTransaction } from '@/lib/db';
import {
  LuckyGiftConfig,
  LuckyGiftOddsTier,
  PublicLuckyGiftItem,
  PublicOddsTierPreview,
  LuckyGiftPrizePool,
  CreateLuckyGiftConfigInput,
  UpdateLuckyGiftOddsInput,
  ExecuteLuckyGiftRollParams,
  LuckyGiftRollResult,
  LuckyGiftFinanceRules,
  LuckyGiftActivityQuery,
} from './types';

export const TOTAL_PROBABILITY_BASIS_POINTS = 10000; // 100.0000%

export class OddsValidationError extends Error {
  code: string;
  constructor(message: string, code: string = 'INVALID_ODDS_CONFIGURATION') {
    super(message);
    this.name = 'OddsValidationError';
    this.code = code;
  }
}

/**
 * Validates probability distribution and maximum return limits.
 * Guarantees:
 *  - Sum of all probability weights must equal exactly 10,000 basis points.
 *  - No individual tier multiplier exceeds maxReturnMultiplier.
 *  - No calculated coin reward exceeds maxReturnCoins.
 *  - Every tier probability weight is a non-negative integer.
 */
export function validateOddsDistribution(
  tiers: Array<{
    tierName: string;
    multiplier: number;
    probabilityWeight: number;
    displayLabel: string;
    isJackpot?: boolean;
    displayOrder?: number;
  }>,
  maxReturnMultiplier: number,
  maxReturnCoins: number,
  coinPrice: number
): LuckyGiftOddsTier[] {
  if (!tiers || tiers.length < 2) {
    throw new OddsValidationError(
      'Lucky gift odds must contain at least 2 distinct outcome tiers.',
      'INSUFFICIENT_TIERS'
    );
  }

  if (maxReturnMultiplier <= 0) {
    throw new OddsValidationError(
      'Maximum return multiplier must be strictly greater than 0.',
      'INVALID_MAX_RETURN_MULTIPLIER'
    );
  }

  if (maxReturnCoins <= 0) {
    throw new OddsValidationError(
      'Maximum return coins must be strictly greater than 0.',
      'INVALID_MAX_RETURN_COINS'
    );
  }

  let totalWeight = 0;
  const validatedTiers: LuckyGiftOddsTier[] = [];

  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];

    if (!t.tierName || typeof t.tierName !== 'string' || t.tierName.trim() === '') {
      throw new OddsValidationError(
        `Tier at index ${i} has an invalid or missing tierName.`,
        'INVALID_TIER_NAME'
      );
    }

    if (typeof t.multiplier !== 'number' || t.multiplier < 0 || isNaN(t.multiplier)) {
      throw new OddsValidationError(
        `Tier "${t.tierName}" multiplier must be a non-negative number.`,
        'NEGATIVE_MULTIPLIER'
      );
    }

    if (t.multiplier > maxReturnMultiplier) {
      throw new OddsValidationError(
        `Tier "${t.tierName}" multiplier (${t.multiplier}x) exceeds maximum allowed return of ${maxReturnMultiplier}x.`,
        'MAX_RETURN_MULTIPLIER_EXCEEDED'
      );
    }

    const calculatedReward = Math.round(t.multiplier * coinPrice);
    if (calculatedReward > maxReturnCoins) {
      throw new OddsValidationError(
        `Tier "${t.tierName}" coin reward (${calculatedReward} coins) exceeds maximum allowed return of ${maxReturnCoins} coins.`,
        'MAX_RETURN_COINS_EXCEEDED'
      );
    }

    if (
      typeof t.probabilityWeight !== 'number' ||
      !Number.isInteger(t.probabilityWeight) ||
      t.probabilityWeight < 0 ||
      t.probabilityWeight > TOTAL_PROBABILITY_BASIS_POINTS
    ) {
      throw new OddsValidationError(
        `Tier "${t.tierName}" probability weight must be an integer between 0 and 10,000 basis points.`,
        'INVALID_PROBABILITY_WEIGHT'
      );
    }

    totalWeight += t.probabilityWeight;

    const probabilityPercent = parseFloat((t.probabilityWeight / 100).toFixed(4));

    validatedTiers.push({
      tierName: t.tierName.trim(),
      multiplier: parseFloat(t.multiplier.toFixed(2)),
      coinReward: calculatedReward,
      probabilityWeight: t.probabilityWeight,
      probabilityPercent,
      isJackpot: Boolean(t.isJackpot),
      displayLabel: t.displayLabel || `${t.multiplier}x Return`,
      displayOrder: t.displayOrder !== undefined ? t.displayOrder : i + 1,
    });
  }

  if (totalWeight !== TOTAL_PROBABILITY_BASIS_POINTS) {
    throw new OddsValidationError(
      `Total probability weight must equal exactly ${TOTAL_PROBABILITY_BASIS_POINTS} basis points (100.0000%). Received: ${totalWeight} bps.`,
      'INVALID_ODDS_DISTRIBUTION'
    );
  }

  return validatedTiers;
}

/**
 * Returns public lucky gifts with sensitive probability weights strictly stripped.
 */
export async function getPublicLuckyGifts(): Promise<PublicLuckyGiftItem[]> {
  const rows = await query(`
    SELECT
      c.id AS config_id,
      c.gift_id,
      c.lucky_type,
      c.coin_price,
      c.is_active AS config_active,
      c.min_return_multiplier,
      c.max_return_multiplier,
      c.max_return_coins,
      c.banner_url,
      c.icon_url,
      g.name,
      g.name_ur,
      g.description,
      g.thumbnail_url,
      g.image_url,
      g.animation_url,
      g.is_active AS catalog_active,
      p.is_active AS pool_active,
      p.is_exhausted AS pool_exhausted
    FROM popolive.lucky_gift_configs c
    JOIN popolive.gift_catalog g ON c.gift_id = g.gift_id
    LEFT JOIN popolive.lucky_gift_prize_pools p ON c.prize_pool_id = p.id
    WHERE c.is_active = true AND g.is_active = true
    ORDER BY c.coin_price ASC, g.display_order ASC;
  `);

  if (!rows || rows.length === 0) {
    return [];
  }

  const configIds = rows.map((r) => r.config_id);
  const tiersRows = await query(`
    SELECT config_id, tier_name, multiplier, display_label, is_jackpot, display_order
    FROM popolive.lucky_gift_odds_tiers
    WHERE config_id = ANY($1::uuid[])
    ORDER BY config_id, display_order ASC;
  `, [configIds]);

  const tiersByConfig = new Map<string, PublicOddsTierPreview[]>();
  for (const t of tiersRows) {
    if (!tiersByConfig.has(t.config_id)) {
      tiersByConfig.set(t.config_id, []);
    }
    // Strictly omit probabilityWeight and probabilityPercent for public clients
    tiersByConfig.get(t.config_id)!.push({
      tierName: t.tier_name,
      multiplier: parseFloat(t.multiplier),
      displayLabel: t.display_label,
      isJackpot: Boolean(t.is_jackpot),
      displayOrder: t.display_order,
    });
  }

  return rows.map((r) => {
    const isPoolAvailable = r.pool_active === null || (r.pool_active && !r.pool_exhausted);
    const isAvailable = Boolean(r.config_active && r.catalog_active && isPoolAvailable);

    return {
      giftId: r.gift_id,
      name: r.name,
      nameUr: r.name_ur || undefined,
      description: r.description,
      coinPrice: parseInt(String(r.coin_price), 10),
      luckyType: r.lucky_type,
      thumbnailUrl: r.thumbnail_url,
      imageUrl: r.image_url,
      animationUrl: r.animation_url || null,
      minReturnMultiplier: parseFloat(r.min_return_multiplier || '0'),
      maxReturnMultiplier: parseFloat(r.max_return_multiplier || '0'),
      maxReturnCoins: parseInt(String(r.max_return_coins || '0'), 10),
      isAvailable,
      bannerUrl: r.banner_url || null,
      iconUrl: r.icon_url || null,
      displayTiers: tiersByConfig.get(r.config_id) || [],
    };
  });
}

/**
 * Returns full lucky gifts for administrative oversight, including internal odds weights.
 */
export async function getAdminLuckyGifts(): Promise<LuckyGiftConfig[]> {
  const configs = await query(`
    SELECT
      c.*,
      g.name AS gift_name,
      p.pool_name AS prize_pool_name
    FROM popolive.lucky_gift_configs c
    LEFT JOIN popolive.gift_catalog g ON c.gift_id = g.gift_id
    LEFT JOIN popolive.lucky_gift_prize_pools p ON c.prize_pool_id = p.id
    ORDER BY c.coin_price ASC, c.created_at DESC;
  `);

  if (!configs || configs.length === 0) {
    return [];
  }

  const configIds = configs.map((c) => c.id);
  const tiersRows = await query(`
    SELECT *
    FROM popolive.lucky_gift_odds_tiers
    WHERE config_id = ANY($1::uuid[])
    ORDER BY config_id, display_order ASC;
  `, [configIds]);

  const tiersByConfig = new Map<string, LuckyGiftOddsTier[]>();
  for (const t of tiersRows) {
    if (!tiersByConfig.has(t.config_id)) {
      tiersByConfig.set(t.config_id, []);
    }
    tiersByConfig.get(t.config_id)!.push({
      id: t.id,
      configId: t.config_id,
      tierName: t.tier_name,
      multiplier: parseFloat(t.multiplier),
      coinReward: parseInt(String(t.coin_reward), 10),
      probabilityWeight: t.probability_weight,
      probabilityPercent: parseFloat(t.probability_percent),
      isJackpot: Boolean(t.is_jackpot),
      displayLabel: t.display_label,
      displayOrder: t.display_order,
    });
  }

  return configs.map((c) => ({
    id: c.id,
    giftId: c.gift_id,
    name: c.gift_name,
    luckyType: c.lucky_type,
    coinPrice: parseInt(String(c.coin_price), 10),
    isActive: Boolean(c.is_active),
    prizePoolId: c.prize_pool_id || null,
    prizePoolName: c.prize_pool_name || null,
    minReturnMultiplier: parseFloat(c.min_return_multiplier || '0'),
    maxReturnMultiplier: parseFloat(c.max_return_multiplier || '0'),
    maxReturnCoins: parseInt(String(c.max_return_coins || '0'), 10),
    hostPointsSharePercent: parseFloat(c.host_points_share_percent || '70'),
    description: c.description || null,
    bannerUrl: c.banner_url || null,
    iconUrl: c.icon_url || null,
    version: c.version || 1,
    createdBy: c.created_by,
    createdAt: new Date(c.created_at).toISOString(),
    updatedAt: new Date(c.updated_at).toISOString(),
    oddsTiers: tiersByConfig.get(c.id) || [],
  }));
}

/**
 * Retrieves a single Lucky Gift config by its configuration ID.
 */
export async function getLuckyGiftConfigById(configId: string): Promise<LuckyGiftConfig | null> {
  const configs = await query(`
    SELECT
      c.*,
      g.name AS gift_name,
      p.pool_name AS prize_pool_name
    FROM popolive.lucky_gift_configs c
    LEFT JOIN popolive.gift_catalog g ON c.gift_id = g.gift_id
    LEFT JOIN popolive.lucky_gift_prize_pools p ON c.prize_pool_id = p.id
    WHERE c.id = $1
    LIMIT 1;
  `, [configId]);

  if (!configs || configs.length === 0) {
    return null;
  }

  const c = configs[0];
  const tiersRows = await query(`
    SELECT *
    FROM popolive.lucky_gift_odds_tiers
    WHERE config_id = $1
    ORDER BY display_order ASC;
  `, [c.id]);

  const oddsTiers: LuckyGiftOddsTier[] = tiersRows.map((t) => ({
    id: t.id,
    configId: t.config_id,
    tierName: t.tier_name,
    multiplier: parseFloat(t.multiplier),
    coinReward: parseInt(String(t.coin_reward), 10),
    probabilityWeight: t.probability_weight,
    probabilityPercent: parseFloat(t.probability_percent),
    isJackpot: Boolean(t.is_jackpot),
    displayLabel: t.display_label,
    displayOrder: t.display_order,
  }));

  return {
    id: c.id,
    giftId: c.gift_id,
    name: c.gift_name,
    luckyType: c.lucky_type,
    coinPrice: parseInt(String(c.coin_price), 10),
    isActive: Boolean(c.is_active),
    prizePoolId: c.prize_pool_id || null,
    prizePoolName: c.prize_pool_name || null,
    minReturnMultiplier: parseFloat(c.min_return_multiplier || '0'),
    maxReturnMultiplier: parseFloat(c.max_return_multiplier || '0'),
    maxReturnCoins: parseInt(String(c.max_return_coins || '0'), 10),
    hostPointsSharePercent: parseFloat(c.host_points_share_percent || '70'),
    description: c.description || null,
    bannerUrl: c.banner_url || null,
    iconUrl: c.icon_url || null,
    version: c.version || 1,
    createdBy: c.created_by,
    createdAt: new Date(c.created_at).toISOString(),
    updatedAt: new Date(c.updated_at).toISOString(),
    oddsTiers,
  };
}

/**
 * Creates a new Lucky Gift configuration with validated odds distribution.
 */
export async function createLuckyGiftConfig(
  input: CreateLuckyGiftConfigInput,
  actorId: string = 'system'
): Promise<LuckyGiftConfig> {
  const validatedTiers = validateOddsDistribution(
    input.oddsTiers,
    input.maxReturnMultiplier,
    input.maxReturnCoins,
    input.coinPrice
  );

  return await withTransaction(async (client) => {
    // 1. Verify prize pool if provided
    let poolId = input.prizePoolId || null;
    if (poolId) {
      const poolCheck = await client.query(
        `SELECT id FROM popolive.lucky_gift_prize_pools WHERE id = $1 LIMIT 1;`,
        [poolId]
      );
      if (poolCheck.rows.length === 0) {
        throw new OddsValidationError(`Prize pool with ID "${poolId}" does not exist.`, 'POOL_NOT_FOUND');
      }
    }

    // 2. Insert or update config
    const res = await client.query(`
      INSERT INTO popolive.lucky_gift_configs (
        gift_id, lucky_type, coin_price, is_active, prize_pool_id,
        min_return_multiplier, max_return_multiplier, max_return_coins,
        host_points_share_percent, description, banner_url, icon_url, created_by, version
      ) VALUES ($1, $2, $3, true, $4, $5, $6, $7, $8, $9, $10, $11, $12, 1)
      ON CONFLICT (gift_id) DO UPDATE SET
        lucky_type = EXCLUDED.lucky_type,
        coin_price = EXCLUDED.coin_price,
        prize_pool_id = EXCLUDED.prize_pool_id,
        min_return_multiplier = EXCLUDED.min_return_multiplier,
        max_return_multiplier = EXCLUDED.max_return_multiplier,
        max_return_coins = EXCLUDED.max_return_coins,
        host_points_share_percent = EXCLUDED.host_points_share_percent,
        description = EXCLUDED.description,
        banner_url = EXCLUDED.banner_url,
        icon_url = EXCLUDED.icon_url,
        version = popolive.lucky_gift_configs.version + 1,
        updated_at = NOW()
      RETURNING *;
    `, [
      input.giftId,
      input.luckyType || 'multiplier',
      input.coinPrice,
      poolId,
      input.minReturnMultiplier || 0.00,
      input.maxReturnMultiplier,
      input.maxReturnCoins,
      input.hostPointsSharePercent || 70.00,
      input.description || null,
      input.bannerUrl || null,
      input.iconUrl || null,
      actorId,
    ]);

    const configRow = res.rows[0];

    // 3. Clear old tiers & insert validated tiers
    await client.query(`DELETE FROM popolive.lucky_gift_odds_tiers WHERE config_id = $1;`, [configRow.id]);

    for (const tier of validatedTiers) {
      await client.query(`
        INSERT INTO popolive.lucky_gift_odds_tiers (
          config_id, tier_name, multiplier, coin_reward, probability_weight,
          probability_percent, is_jackpot, display_label, display_order
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);
      `, [
        configRow.id,
        tier.tierName,
        tier.multiplier,
        tier.coinReward,
        tier.probabilityWeight,
        tier.probabilityPercent,
        tier.isJackpot,
        tier.displayLabel,
        tier.displayOrder,
      ]);
    }

    // 4. Record audit snapshot in odds history
    await client.query(`
      INSERT INTO popolive.lucky_gift_odds_history (
        config_id, version, odds_snapshot, changed_by, change_reason
      ) VALUES ($1, $2, $3::jsonb, $4, $5);
    `, [
      configRow.id,
      configRow.version,
      JSON.stringify(validatedTiers),
      actorId,
      'Initial lucky gift config created',
    ]);

    return {
      id: configRow.id,
      giftId: configRow.gift_id,
      luckyType: configRow.lucky_type,
      coinPrice: parseInt(String(configRow.coin_price), 10),
      isActive: Boolean(configRow.is_active),
      prizePoolId: configRow.prize_pool_id,
      minReturnMultiplier: parseFloat(configRow.min_return_multiplier),
      maxReturnMultiplier: parseFloat(configRow.max_return_multiplier),
      maxReturnCoins: parseInt(String(configRow.max_return_coins), 10),
      hostPointsSharePercent: parseFloat(configRow.host_points_share_percent),
      description: configRow.description,
      bannerUrl: configRow.banner_url,
      iconUrl: configRow.icon_url,
      version: configRow.version,
      createdBy: configRow.created_by,
      createdAt: new Date(configRow.created_at).toISOString(),
      updatedAt: new Date(configRow.updated_at).toISOString(),
      oddsTiers: validatedTiers,
    };
  });
}

/**
 * Updates odds and configuration for an existing Lucky Gift with validated odds.
 */
export async function updateLuckyGiftOdds(
  configId: string,
  input: UpdateLuckyGiftOddsInput,
  actorId: string = 'system'
): Promise<LuckyGiftConfig> {
  return await withTransaction(async (client) => {
    // 1. Fetch current config
    const currentRes = await client.query(
      `SELECT * FROM popolive.lucky_gift_configs WHERE id = $1 LIMIT 1 FOR UPDATE;`,
      [configId]
    );

    if (currentRes.rows.length === 0) {
      throw new OddsValidationError(`Config with ID "${configId}" not found.`, 'CONFIG_NOT_FOUND');
    }

    const current = currentRes.rows[0];
    const coinPrice = parseInt(String(current.coin_price), 10);
    const maxReturnMultiplier =
      input.maxReturnMultiplier !== undefined ? input.maxReturnMultiplier : parseFloat(current.max_return_multiplier);
    const maxReturnCoins =
      input.maxReturnCoins !== undefined ? input.maxReturnCoins : parseInt(String(current.max_return_coins), 10);

    // 2. Validate odds distribution
    const validatedTiers = validateOddsDistribution(
      input.oddsTiers,
      maxReturnMultiplier,
      maxReturnCoins,
      coinPrice
    );

    // 3. Update config version and bounds
    const newVersion = current.version + 1;
    const poolId = input.prizePoolId !== undefined ? input.prizePoolId : current.prize_pool_id;
    const isActive = input.isActive !== undefined ? input.isActive : current.is_active;

    const updatedRes = await client.query(`
      UPDATE popolive.lucky_gift_configs
      SET max_return_multiplier = $1,
          max_return_coins = $2,
          prize_pool_id = $3,
          is_active = $4,
          version = $5,
          updated_at = NOW()
      WHERE id = $6
      RETURNING *;
    `, [maxReturnMultiplier, maxReturnCoins, poolId, isActive, newVersion, configId]);

    const updated = updatedRes.rows[0];

    // 4. Overwrite odds tiers
    await client.query(`DELETE FROM popolive.lucky_gift_odds_tiers WHERE config_id = $1;`, [configId]);

    for (const tier of validatedTiers) {
      await client.query(`
        INSERT INTO popolive.lucky_gift_odds_tiers (
          config_id, tier_name, multiplier, coin_reward, probability_weight,
          probability_percent, is_jackpot, display_label, display_order
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);
      `, [
        configId,
        tier.tierName,
        tier.multiplier,
        tier.coinReward,
        tier.probabilityWeight,
        tier.probabilityPercent,
        tier.isJackpot,
        tier.displayLabel,
        tier.displayOrder,
      ]);
    }

    // 5. Audit snapshot
    await client.query(`
      INSERT INTO popolive.lucky_gift_odds_history (
        config_id, version, odds_snapshot, changed_by, change_reason
      ) VALUES ($1, $2, $3::jsonb, $4, $5);
    `, [
      configId,
      newVersion,
      JSON.stringify(validatedTiers),
      actorId,
      input.changeReason || 'Odds configuration updated',
    ]);

    return {
      id: updated.id,
      giftId: updated.gift_id,
      luckyType: updated.lucky_type,
      coinPrice: parseInt(String(updated.coin_price), 10),
      isActive: Boolean(updated.is_active),
      prizePoolId: updated.prize_pool_id,
      minReturnMultiplier: parseFloat(updated.min_return_multiplier),
      maxReturnMultiplier: parseFloat(updated.max_return_multiplier),
      maxReturnCoins: parseInt(String(updated.max_return_coins), 10),
      hostPointsSharePercent: parseFloat(updated.host_points_share_percent),
      description: updated.description,
      bannerUrl: updated.banner_url,
      iconUrl: updated.icon_url,
      version: updated.version,
      createdBy: updated.created_by,
      createdAt: new Date(updated.created_at).toISOString(),
      updatedAt: new Date(updated.updated_at).toISOString(),
      oddsTiers: validatedTiers,
    };
  });
}

/**
 * Retrieves all Prize Pools.
 */
export async function getPrizePools(): Promise<LuckyGiftPrizePool[]> {
  const rows = await query(`
    SELECT * FROM popolive.lucky_gift_prize_pools ORDER BY created_at ASC;
  `);

  return rows.map((r) => ({
    id: r.id,
    poolName: r.pool_name,
    poolType: r.pool_type,
    totalReserveCoins: parseInt(String(r.total_reserve_coins || 0), 10),
    allocatedCoins: parseInt(String(r.allocated_coins || 0), 10),
    availableCoins: parseInt(String(r.available_coins || 0), 10),
    maxPayoutPerDrop: parseInt(String(r.max_payout_per_drop || 0), 10),
    isExhausted: Boolean(r.is_exhausted),
    isActive: Boolean(r.is_active),
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  }));
}

/**
 * Creates or updates a Prize Pool.
 */
export async function createPrizePool(input: {
  poolName: string;
  poolType?: 'dynamic' | 'fixed_reserve' | 'jackpot_accumulating';
  totalReserveCoins: number;
  maxPayoutPerDrop: number;
}): Promise<LuckyGiftPrizePool> {
  const res = await query(`
    INSERT INTO popolive.lucky_gift_prize_pools (
      pool_name, pool_type, total_reserve_coins, allocated_coins, available_coins,
      max_payout_per_drop, is_exhausted, is_active
    ) VALUES ($1, $2, $3, 0, $3, $4, false, true)
    ON CONFLICT (pool_name) DO UPDATE SET
      total_reserve_coins = EXCLUDED.total_reserve_coins,
      available_coins = EXCLUDED.available_coins,
      max_payout_per_drop = EXCLUDED.max_payout_per_drop,
      updated_at = NOW()
    RETURNING *;
  `, [
    input.poolName,
    input.poolType || 'dynamic',
    input.totalReserveCoins,
    input.maxPayoutPerDrop,
  ]);

  const r = res[0];
  return {
    id: r.id,
    poolName: r.pool_name,
    poolType: r.pool_type,
    totalReserveCoins: parseInt(String(r.total_reserve_coins || 0), 10),
    allocatedCoins: parseInt(String(r.allocated_coins || 0), 10),
    availableCoins: parseInt(String(r.available_coins || 0), 10),
    maxPayoutPerDrop: parseInt(String(r.max_payout_per_drop || 0), 10),
    isExhausted: Boolean(r.is_exhausted),
    isActive: Boolean(r.is_active),
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

/**
 * Retrieves authoritative lucky gift finance rules from PostgreSQL.
 * If the dedicated lucky gift host share rule is missing, rejects without assuming default.
 */
export async function getLuckyGiftFinanceRules(dbClient?: any): Promise<LuckyGiftFinanceRules> {
  const exec = dbClient
    ? (sql: string, params?: any[]) => dbClient.query(sql, params).then((r: any) => r.rows)
    : query;

  const rows = await exec(`
    SELECT rule_key, rule_value
    FROM popolive.finance_rules
    WHERE rule_key IN (
      'lucky_gift_host_share_percent',
      'lucky_gift_platform_share_percent',
      'lucky_gifts_globally_paused'
    );
  `);

  const map: Record<string, number> = {};
  for (const r of rows) {
    map[r.rule_key] = parseFloat(String(r.rule_value));
  }

  // Strict check: Dedicated lucky gift rule MUST exist in finance_rules.
  if (
    map.lucky_gift_host_share_percent === undefined ||
    isNaN(map.lucky_gift_host_share_percent) ||
    map.lucky_gift_host_share_percent < 0 ||
    map.lucky_gift_host_share_percent > 100
  ) {
    const err: any = new Error(
      "FINANCE_RULE_MISSING: Authoritative 'lucky_gift_host_share_percent' rule is missing or invalid in popolive.finance_rules. Cannot calculate lucky gift settlement."
    );
    err.code = 'FINANCE_RULE_MISSING';
    err.status = 500;
    throw err;
  }

  return {
    hostSharePercent: map.lucky_gift_host_share_percent,
    platformSharePercent: map.lucky_gift_platform_share_percent !== undefined
      ? map.lucky_gift_platform_share_percent
      : Math.max(0, 100 - map.lucky_gift_host_share_percent),
    isGloballyPaused: Boolean(map.lucky_gifts_globally_paused && map.lucky_gifts_globally_paused > 0),
  };
}

/**
 * Executes an atomic server-side random roll for a lucky gift send.
 *
 * Guarantees:
 *  1. Cryptographically secure random roll generated exclusively on the server (crypto.randomInt).
 *  2. Row-level locks on sender wallet, host wallet, and prize pool prevent race conditions & double-spend.
 *  3. Idempotency protection prevents duplicate submissions or rewards.
 *  4. Maximum return enforcement caps prize outcomes to configured limits.
 *  5. Rejects any client-supplied odds or reward amounts.
 *  6. Full atomic financial settlement: sender debit, prize credit, net spend host points, and platform share.
 */
export async function executeLuckyGiftRoll(
  params: ExecuteLuckyGiftRollParams
): Promise<LuckyGiftRollResult> {
  const { senderId, giftId, recipientId, liveRoomId, idempotencyKey } = params;

  if (!senderId || !giftId || !recipientId) {
    throw new OddsValidationError('Missing senderId, giftId, or recipientId.', 'INVALID_PARAMETERS');
  }

  if (senderId === recipientId) {
    throw new OddsValidationError('Cannot send lucky gift to yourself.', 'SELF_SEND_FORBIDDEN');
  }

  return await withTransaction(async (client) => {
    // 1. Idempotency Check
    if (idempotencyKey) {
      const existing = await client.query(
        `SELECT r.*, g.name AS gift_name, w.coins AS sender_current_coins, hw.diamond_points AS host_current_points
         FROM popolive.lucky_gift_rolls r
         LEFT JOIN popolive.gift_catalog g ON r.gift_id = g.gift_id
         LEFT JOIN popolive.user_wallets w ON r.sender_id = w.user_id
         LEFT JOIN popolive.user_wallets hw ON r.recipient_id = hw.user_id
         WHERE r.idempotency_key = $1
         LIMIT 1;`,
        [idempotencyKey]
      );

      if (existing.rows.length > 0) {
        const er = existing.rows[0];
        return {
          rollId: er.roll_id,
          giftId: er.gift_id,
          giftName: er.gift_name,
          senderId: er.sender_id,
          recipientId: er.recipient_id,
          liveRoomId: er.live_room_id,
          coinSpend: parseInt(String(er.coin_spend), 10),
          randomBasisPoint: er.random_basis_point,
          selectedTierName: er.selected_tier_name,
          multiplier: parseFloat(er.multiplier),
          rewardCoins: parseInt(String(er.reward_coins), 10),
          isWin: Boolean(er.is_win),
          isJackpot: Boolean(er.is_jackpot),
          displayLabel: er.display_label,
          senderNewBalance: parseInt(String(er.sender_current_coins || 0), 10),
          spendTransactionId: er.spend_transaction_id,
          rewardTransactionId: er.reward_transaction_id,
          hostPointsEarned: parseInt(String(er.host_points_earned || 0), 10),
          hostSharePercentage: parseFloat(String(er.host_share_percentage || 70)),
          netSpendCoins: parseInt(String(er.net_spend_coins || 0), 10),
          platformCoinsEarned: parseInt(String(er.platform_coins_earned || 0), 10),
          hostTransactionId: er.host_transaction_id || null,
          hostNewPoints: parseInt(String(er.host_current_points || 0), 10),
          createdAt: new Date(er.created_at).toISOString(),
          isDuplicate: true,
        };
      }
    }

    // 2. Authoritative Finance Rules & Global Pause Check
    const financeRules = await getLuckyGiftFinanceRules(client);
    if (financeRules.isGloballyPaused) {
      throw new OddsValidationError('Lucky gifts are currently paused by administration.', 'LUCKY_GIFTS_PAUSED');
    }

    // 3. Lock Sender Wallet
    const walletRes = await client.query(
      `SELECT * FROM popolive.user_wallets WHERE user_id = $1 FOR UPDATE;`,
      [senderId]
    );

    if (walletRes.rows.length === 0) {
      throw new OddsValidationError('Sender wallet not found.', 'WALLET_NOT_FOUND');
    }
    const wallet = walletRes.rows[0];

    if (wallet.is_frozen) {
      throw new OddsValidationError('Sender wallet is frozen.', 'WALLET_FROZEN');
    }
    const senderCoins = parseInt(String(wallet.coins), 10);

    // 4. Verify Recipient User
    const recipientRes = await client.query(
      `SELECT id, status FROM popolive.users WHERE id::text = $1 OR poppo_id = $1 LIMIT 1;`,
      [recipientId]
    );
    if (recipientRes.rows.length === 0 || recipientRes.rows[0].status === 'banned') {
      throw new OddsValidationError('Recipient is invalid or suspended.', 'INVALID_RECIPIENT');
    }

    // 5. Lock & Verify Authoritative Lucky Gift Config
    const configRes = await client.query(
      `SELECT c.*, g.name AS gift_name, g.is_active AS catalog_active
       FROM popolive.lucky_gift_configs c
       JOIN popolive.gift_catalog g ON c.gift_id = g.gift_id
       WHERE c.gift_id = $1
       LIMIT 1;`,
      [giftId]
    );

    if (configRes.rows.length === 0) {
      throw new OddsValidationError('Lucky gift not found in catalog.', 'LUCKY_GIFT_NOT_FOUND');
    }
    const config = configRes.rows[0];

    if (!config.is_active || !config.catalog_active) {
      throw new OddsValidationError(`Lucky gift "${config.gift_name}" is currently paused.`, 'LUCKY_GIFT_PAUSED');
    }

    const coinPrice = parseInt(String(config.coin_price), 10);
    const maxReturnCoins = parseInt(String(config.max_return_coins), 10);

    // 6. Verify Sufficient Balance
    if (senderCoins < coinPrice) {
      throw new OddsValidationError(
        `Insufficient coins (${senderCoins} available, ${coinPrice} required).`,
        'INSUFFICIENT_COINS'
      );
    }

    // 7. Fetch Authoritative Odds Tiers
    const tiersRes = await client.query(
      `SELECT * FROM popolive.lucky_gift_odds_tiers WHERE config_id = $1 ORDER BY display_order ASC;`,
      [config.id]
    );
    if (tiersRes.rows.length === 0) {
      throw new OddsValidationError('Odds tiers not configured for this gift.', 'ODDS_NOT_CONFIGURED');
    }
    const tiers = tiersRes.rows;

    // 8. Lock Prize Pool if Configured
    let prizePool = null;
    if (config.prize_pool_id) {
      const poolRes = await client.query(
        `SELECT * FROM popolive.lucky_gift_prize_pools WHERE id = $1 FOR UPDATE;`,
        [config.prize_pool_id]
      );
      if (poolRes.rows.length > 0) {
        prizePool = poolRes.rows[0];
      }
    }

    // 9. Secure Server-Side Random Roll (crypto.randomInt)
    const randomBasisPoint = crypto.randomInt(0, TOTAL_PROBABILITY_BASIS_POINTS);

    let cumulative = 0;
    let selectedTier = tiers[0];
    for (const t of tiers) {
      cumulative += t.probability_weight;
      if (randomBasisPoint < cumulative) {
        selectedTier = t;
        break;
      }
    }

    // 10. Prize Determination & Maximum Return Enforcement
    const multiplier = parseFloat(selectedTier.multiplier);
    const isWin = multiplier > 0;
    let rewardCoins = 0;

    if (isWin) {
      const rawReward = Math.round(multiplier * coinPrice);
      // Strictly enforce maximum return bounds
      rewardCoins = Math.min(rawReward, maxReturnCoins);

      // Handle Prize Pool Availability & Exhaustion
      if (prizePool) {
        const poolAvailable = parseInt(String(prizePool.available_coins || 0), 10);
        const poolIsActive = Boolean(prizePool.is_active);
        const poolIsExhausted = Boolean(prizePool.is_exhausted);

        if (!poolIsActive || poolIsExhausted || poolAvailable < rewardCoins) {
          // If prize pool cannot afford full payout, cap to remaining available or 0
          if (poolIsActive && !poolIsExhausted && poolAvailable > 0) {
            rewardCoins = Math.min(rewardCoins, poolAvailable);
          } else {
            rewardCoins = 0; // Graceful fallback
          }
        }

        if (rewardCoins > 0) {
          const newAvailable = poolAvailable - rewardCoins;
          const newAllocated = parseInt(String(prizePool.allocated_coins || 0), 10) + rewardCoins;
          const isExhaustedNow = newAvailable <= 0;
          await client.query(
            `UPDATE popolive.lucky_gift_prize_pools
             SET available_coins = $1, allocated_coins = $2, is_exhausted = $3, updated_at = NOW()
             WHERE id = $4;`,
            [newAvailable, newAllocated, isExhaustedNow, prizePool.id]
          );
        }
      }
    }

    // 11. Deduct Spend from Sender Wallet
    const spendTxId = `TXN_LUCKY_SPEND_${crypto.randomUUID()}`;
    const balanceAfterSpend = senderCoins - coinPrice;

    await client.query(
      `UPDATE popolive.user_wallets
       SET coins = coins - $1, total_spent_coins = total_spent_coins + $1, updated_at = NOW()
       WHERE user_id = $2;`,
      [coinPrice, senderId]
    );

    await client.query(
      `INSERT INTO popolive.coin_transactions (
         transaction_id, wallet_id, user_id, transaction_type, direction, coin_amount,
         previous_balance, new_balance, status, reference_id, idempotency_key, description, created_by
       ) VALUES ($1, $2, $3, 'lucky_gift_send', 'debit', $4, $5, $6, 'completed', $7, $8, $9, 'lucky_gift_engine');`,
      [
        spendTxId,
        wallet.wallet_id,
        senderId,
        coinPrice,
        senderCoins,
        balanceAfterSpend,
        giftId,
        idempotencyKey ? `${idempotencyKey}_spend` : null,
        `Lucky Gift Send: ${config.gift_name}`,
      ]
    );

    // 12. Credit Winning Coins if Win
    let rewardTxId: string | null = null;
    let finalSenderBalance = balanceAfterSpend;

    if (isWin && rewardCoins > 0) {
      rewardTxId = `TXN_LUCKY_WIN_${crypto.randomUUID()}`;
      finalSenderBalance = balanceAfterSpend + rewardCoins;

      await client.query(
        `UPDATE popolive.user_wallets
         SET coins = coins + $1, updated_at = NOW()
         WHERE user_id = $2;`,
        [rewardCoins, senderId]
      );

      await client.query(
        `INSERT INTO popolive.coin_transactions (
           transaction_id, wallet_id, user_id, transaction_type, direction, coin_amount,
           previous_balance, new_balance, status, reference_id, idempotency_key, description, created_by
         ) VALUES ($1, $2, $3, 'lucky_gift_win', 'credit', $4, $5, $6, 'completed', $7, $8, $9, 'lucky_gift_engine');`,
        [
          rewardTxId,
          wallet.wallet_id,
          senderId,
          rewardCoins,
          balanceAfterSpend,
          finalSenderBalance,
          giftId,
          idempotencyKey ? `${idempotencyKey}_win` : null,
          `Lucky Gift Win: ${selectedTier.display_label} (${rewardCoins} Coins)`,
        ]
      );
    }

    // 13. Net Spend & Host Share Settlement
    // Formula:
    // netSpendCoins = max(0, coinPrice - rewardCoins)
    // Host Points = Math.floor(netSpendCoins * (lucky_gift_host_share_percent / 100))
    // Platform Share = netSpendCoins - hostPointsEarned
    const netSpendCoins = Math.max(0, coinPrice - rewardCoins);
    const hostSharePercent = financeRules.hostSharePercent;
    const hostPointsEarned = Math.floor((netSpendCoins * hostSharePercent) / 100);
    const platformCoinsEarned = Math.max(0, netSpendCoins - hostPointsEarned);

    // Lock Host Wallet
    let hostWalletRes = await client.query(
      `SELECT wallet_id, diamond_points, total_received_points FROM popolive.user_wallets WHERE user_id = $1 FOR UPDATE;`,
      [recipientId]
    );

    if (hostWalletRes.rows.length === 0) {
      await client.query(
        `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points) VALUES ($1, 0, 0) ON CONFLICT (user_id) DO NOTHING;`,
        [recipientId]
      );
      hostWalletRes = await client.query(
        `SELECT wallet_id, diamond_points, total_received_points FROM popolive.user_wallets WHERE user_id = $1 FOR UPDATE;`,
        [recipientId]
      );
    }

    const hostWallet = hostWalletRes.rows[0];
    const prevHostPoints = parseInt(String(hostWallet.diamond_points || 0), 10);
    const finalHostPoints = prevHostPoints + hostPointsEarned;

    let hostTxId: string | null = null;
    if (hostPointsEarned > 0) {
      hostTxId = `TXN_LUCKY_HOST_${crypto.randomUUID()}`;

      await client.query(
        `UPDATE popolive.user_wallets
         SET diamond_points = diamond_points + $1,
             total_received_points = total_received_points + $1,
             updated_at = NOW()
         WHERE user_id = $2;`,
        [hostPointsEarned, recipientId]
      );

      await client.query(
        `INSERT INTO popolive.points_transactions (
           transaction_id, wallet_id, host_user_id, transaction_type, direction,
           points_amount, source_gift_coins, share_percentage_applied, gift_source,
           sender_id, previous_balance, new_balance, status, reference_id,
           idempotency_key, description, created_by
         ) VALUES ($1, $2, $3, 'lucky_gift_earned', 'credit', $4, $5, $6, $7, $8, $9, $10, 'completed', $11, $12, $13, 'lucky_gift_engine');`,
        [
          hostTxId,
          hostWallet.wallet_id,
          recipientId,
          hostPointsEarned,
          coinPrice,
          hostSharePercent,
          `Lucky Gift: ${config.gift_name}`,
          senderId,
          prevHostPoints,
          finalHostPoints,
          spendTxId,
          idempotencyKey ? `${idempotencyKey}_host` : null,
          `Lucky gift host share: ${hostPointsEarned} points from ${netSpendCoins} net spend coins (${hostSharePercent}%)`,
        ]
      );
    }

    // 14. Record Roll in lucky_gift_rolls
    const rollId = `roll_${crypto.randomUUID()}`;
    await client.query(
      `INSERT INTO popolive.lucky_gift_rolls (
         roll_id, gift_id, config_id, sender_id, recipient_id, live_room_id,
         coin_spend, random_basis_point, selected_tier_name, multiplier, reward_coins,
         is_win, is_jackpot, display_label, prize_pool_id, odds_version,
         spend_transaction_id, reward_transaction_id, idempotency_key, status,
         host_points_earned, host_share_percentage, net_spend_coins, platform_coins_earned, host_transaction_id
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, 'completed', $20, $21, $22, $23, $24);`,
      [
        rollId,
        giftId,
        config.id,
        senderId,
        recipientId,
        liveRoomId || null,
        coinPrice,
        randomBasisPoint,
        selectedTier.tier_name,
        multiplier,
        rewardCoins,
        isWin && rewardCoins > 0,
        Boolean(selectedTier.is_jackpot),
        selectedTier.display_label,
        config.prize_pool_id,
        config.version,
        spendTxId,
        rewardTxId,
        idempotencyKey || null,
        hostPointsEarned,
        hostSharePercent,
        netSpendCoins,
        platformCoinsEarned,
        hostTxId,
      ]
    );

    return {
      rollId,
      giftId,
      giftName: config.gift_name,
      senderId,
      recipientId,
      liveRoomId: liveRoomId || null,
      coinSpend: coinPrice,
      randomBasisPoint,
      selectedTierName: selectedTier.tier_name,
      multiplier,
      rewardCoins,
      isWin: isWin && rewardCoins > 0,
      isJackpot: Boolean(selectedTier.is_jackpot),
      displayLabel: selectedTier.display_label,
      senderNewBalance: finalSenderBalance,
      spendTransactionId: spendTxId,
      rewardTransactionId: rewardTxId,
      hostPointsEarned,
      hostSharePercentage: hostSharePercent,
      netSpendCoins,
      platformCoinsEarned,
      hostTransactionId: hostTxId,
      hostNewPoints: finalHostPoints,
      createdAt: new Date().toISOString(),
      isDuplicate: false,
    };
  });
}

/**
 * Pauses an individual lucky gift.
 */
export async function pauseLuckyGift(
  configId: string,
  actorId: string = 'system'
): Promise<LuckyGiftConfig> {
  const current = await getLuckyGiftConfigById(configId);
  if (!current) {
    throw new OddsValidationError(`Config with ID "${configId}" not found.`, 'CONFIG_NOT_FOUND');
  }

  await query(`
    UPDATE popolive.lucky_gift_configs
    SET is_active = false, updated_at = NOW()
    WHERE id = $1;
  `, [configId]);

  await query(`
    INSERT INTO popolive.lucky_gift_odds_history (
      config_id, version, odds_snapshot, changed_by, change_reason
    ) VALUES ($1, $2, $3::jsonb, $4, 'Lucky gift paused by administrator');
  `, [configId, current.version, JSON.stringify(current.oddsTiers || []), actorId]);

  return (await getLuckyGiftConfigById(configId))!;
}

/**
 * Resumes an individual lucky gift.
 */
export async function resumeLuckyGift(
  configId: string,
  actorId: string = 'system'
): Promise<LuckyGiftConfig> {
  const current = await getLuckyGiftConfigById(configId);
  if (!current) {
    throw new OddsValidationError(`Config with ID "${configId}" not found.`, 'CONFIG_NOT_FOUND');
  }

  await query(`
    UPDATE popolive.lucky_gift_configs
    SET is_active = true, updated_at = NOW()
    WHERE id = $1;
  `, [configId]);

  await query(`
    INSERT INTO popolive.lucky_gift_odds_history (
      config_id, version, odds_snapshot, changed_by, change_reason
    ) VALUES ($1, $2, $3::jsonb, $4, 'Lucky gift resumed by administrator');
  `, [configId, current.version, JSON.stringify(current.oddsTiers || []), actorId]);

  return (await getLuckyGiftConfigById(configId))!;
}

/**
 * Emergency administrative control to pause all lucky gift sending globally.
 */
export async function pauseAllLuckyGifts(actorId: string = 'system'): Promise<{
  success: boolean;
  isGloballyPaused: boolean;
}> {
  await query(`
    INSERT INTO popolive.finance_rules (rule_key, rule_value, description, updated_by, updated_at)
    VALUES ('lucky_gifts_globally_paused', '1.0000', 'Administrative global pause status for lucky gifts', $1, NOW())
    ON CONFLICT (rule_key) DO UPDATE SET
      rule_value = '1.0000',
      updated_by = EXCLUDED.updated_by,
      updated_at = NOW();
  `, [actorId]);

  return { success: true, isGloballyPaused: true };
}

/**
 * Resumes all lucky gifts globally.
 */
export async function resumeAllLuckyGifts(actorId: string = 'system'): Promise<{
  success: boolean;
  isGloballyPaused: boolean;
}> {
  await query(`
    UPDATE popolive.finance_rules
    SET rule_value = '0.0000',
        updated_by = $1,
        updated_at = NOW()
    WHERE rule_key = 'lucky_gifts_globally_paused';
  `, [actorId]);

  return { success: true, isGloballyPaused: false };
}

/**
 * Reviews actual lucky gift roll activity for administrative auditing.
 */
export async function getLuckyGiftActivity(
  queryOptions: LuckyGiftActivityQuery = {}
): Promise<{ rolls: any[]; total: number }> {
  const { giftId, senderId, recipientId, isWin, limit = 50, offset = 0 } = queryOptions;

  const conditions: string[] = ['1=1'];
  const params: any[] = [];

  if (giftId) {
    params.push(giftId);
    conditions.push(`r.gift_id = $${params.length}`);
  }
  if (senderId) {
    params.push(senderId);
    conditions.push(`r.sender_id = $${params.length}`);
  }
  if (recipientId) {
    params.push(recipientId);
    conditions.push(`r.recipient_id = $${params.length}`);
  }
  if (isWin !== undefined) {
    params.push(Boolean(isWin));
    conditions.push(`r.is_win = $${params.length}`);
  }

  const whereClause = conditions.join(' AND ');

  const countRes = await query(`
    SELECT COUNT(*) as total
    FROM popolive.lucky_gift_rolls r
    WHERE ${whereClause};
  `, params);

  const total = parseInt(String(countRes[0]?.total || 0), 10);

  const safeLimit = Math.min(100, Math.max(1, limit));
  const safeOffset = Math.max(0, offset);

  params.push(safeLimit);
  const limitIdx = params.length;
  params.push(safeOffset);
  const offsetIdx = params.length;

  const rows = await query(`
    SELECT
      r.*,
      g.name AS gift_name,
      su.nickname AS sender_nickname,
      ru.nickname AS recipient_nickname
    FROM popolive.lucky_gift_rolls r
    LEFT JOIN popolive.gift_catalog g ON r.gift_id = g.gift_id
    LEFT JOIN popolive.users su ON r.sender_id = su.id::text
    LEFT JOIN popolive.users ru ON r.recipient_id = ru.id::text
    WHERE ${whereClause}
    ORDER BY r.created_at DESC
    LIMIT $${limitIdx} OFFSET $${offsetIdx};
  `, params);

  return {
    rolls: rows.map((r) => ({
      rollId: r.roll_id,
      giftId: r.gift_id,
      giftName: r.gift_name,
      senderId: r.sender_id,
      senderNickname: r.sender_nickname,
      recipientId: r.recipient_id,
      recipientNickname: r.recipient_nickname,
      liveRoomId: r.live_room_id,
      coinSpend: parseInt(String(r.coin_spend), 10),
      randomBasisPoint: r.random_basis_point,
      selectedTierName: r.selected_tier_name,
      multiplier: parseFloat(r.multiplier),
      rewardCoins: parseInt(String(r.reward_coins), 10),
      isWin: Boolean(r.is_win),
      isJackpot: Boolean(r.is_jackpot),
      displayLabel: r.display_label,
      hostPointsEarned: parseInt(String(r.host_points_earned || 0), 10),
      hostSharePercentage: parseFloat(String(r.host_share_percentage || 70)),
      netSpendCoins: parseInt(String(r.net_spend_coins || 0), 10),
      platformCoinsEarned: parseInt(String(r.platform_coins_earned || 0), 10),
      spendTransactionId: r.spend_transaction_id,
      rewardTransactionId: r.reward_transaction_id,
      hostTransactionId: r.host_transaction_id,
      createdAt: new Date(r.created_at).toISOString(),
    })),
    total,
  };
}

/**
 * Retrieves past rolls for a user.
 */
export async function getLuckyGiftRollHistory(
  userId: string,
  limit: number = 20
): Promise<any[]> {
  const rows = await query(`
    SELECT r.*, g.name AS gift_name
    FROM popolive.lucky_gift_rolls r
    LEFT JOIN popolive.gift_catalog g ON r.gift_id = g.gift_id
    WHERE r.sender_id = $1 OR r.recipient_id = $1
    ORDER BY r.created_at DESC
    LIMIT $2;
  `, [userId, Math.min(50, Math.max(1, limit))]);

  return rows.map((r) => ({
    rollId: r.roll_id,
    giftId: r.gift_id,
    giftName: r.gift_name,
    senderId: r.sender_id,
    recipientId: r.recipient_id,
    liveRoomId: r.live_room_id,
    coinSpend: parseInt(String(r.coin_spend), 10),
    selectedTierName: r.selected_tier_name,
    multiplier: parseFloat(r.multiplier),
    rewardCoins: parseInt(String(r.reward_coins), 10),
    isWin: Boolean(r.is_win),
    isJackpot: Boolean(r.is_jackpot),
    displayLabel: r.display_label,
    createdAt: new Date(r.created_at).toISOString(),
  }));
}

