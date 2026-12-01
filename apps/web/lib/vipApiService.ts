import crypto from 'crypto';
import { query, withTransaction } from '@/lib/db';
import { AuthUser, calculateAge, isStaffMember } from '@/lib/auth';
import { getOrCreateUserWallet } from '@/lib/economyApiService';

/**
 * KIGIO LIVE — PHASE 7 (P7-P8)
 * VIP, REWARDS & RANKINGS CENTRAL SERVICE & LOCKED RULES ENGINE
 * Single authoritative service for VIP subscriptions, task rewards, derived rankings,
 * honor level bars, and read-only medal wall.
 */

export const USE_VIP_API: boolean = process.env.NEXT_PUBLIC_USE_VIP_API === 'true';

// Helper to convert arbitrary user id strings to a UUID if needed
export function toSafeUuid(id: string): string {
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return id;
  }
  const hash = crypto.createHash('md5').update(id).digest('hex');
  return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-${hash.substring(12, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
}

/**
 * LOCKED RULE 1: Server-Side Age 18+ Verification
 * Reject access to VIP purchases and reward claims for users under 18 years of age.
 */
export function assertAdultVip(user: AuthUser, actionName: string = 'access VIP or reward services'): void {
  if (user.is_adult_verified) return;

  if (user.birthdate) {
    const age = calculateAge(user.birthdate);
    if (age < 18) {
      const error: any = new Error(
        `AGE_RESTRICTION_18_PLUS: You must be at least 18 years old to ${actionName}. Current age: ${age}.`
      );
      error.code = 'AGE_RESTRICTION_18_PLUS';
      error.status = 403;
      throw error;
    }
  } else if (user.is_adult_verified === false) {
    const error: any = new Error(
      `AGE_RESTRICTION_18_PLUS: User age verification required. Underage accounts cannot ${actionName}.`
    );
    error.code = 'AGE_RESTRICTION_18_PLUS';
    error.status = 403;
    throw error;
  }
}

// -----------------------------------------------------------------------------
// 1. VIP PLANS & ACTIVE MEMBERSHIP
// -----------------------------------------------------------------------------

export interface VipPlanItem {
  id: string;
  planId: string;
  planTier: string;
  vipLevel: number;
  planName: string;
  planNameUr: string | null;
  description: string;
  durationDays: number;
  priceAmount: number;
  coinPrice: number;
  allowCoinPurchase: boolean;
  badgeLabel: string;
  badgeAssetUrl: string;
  profileFrameAssetUrl: string;
  nameDecorationStyle: string;
  themeKey: string;
  benefitKeys: string[];
  benefitsConfig: any;
  isPopular: boolean;
  isActive: boolean;
  displayOrder: number;
}

export interface ActiveVipMembership {
  isActive: boolean;
  hasActiveVip: boolean;
  membershipId: string | null;
  userId: string;
  planId: string | null;
  planName: string | null;
  planTier: string;
  vipLevel: number;
  badgeLabel: string;
  status: string;
  activationDate: string | null;
  expiresAt: string | null;
  expiryDate: string | null;
  daysRemaining: number;
  privileges: Array<{
    id: string;
    title: string;
    description: string;
    iconName: string;
  }>;
  metadata?: any;
}

/**
 * Fetches all active VIP plans
 * PART 4: GET /vip/plans
 */
export async function getVipPlans(): Promise<VipPlanItem[]> {
  const rows = await query<any>(
    `SELECT plan_id, plan_tier, vip_level, plan_name, plan_name_ur, description,
            duration_days, price_amount, coin_price, allow_coin_purchase,
            badge_label, badge_asset_url, profile_frame_asset_url, name_decoration_style,
            theme_key, benefit_keys, benefits_config, is_popular, is_active, display_order
     FROM popolive.vip_plans
     WHERE is_active = true
     ORDER BY display_order ASC, vip_level ASC`
  );

  return rows.map((r) => ({
    id: r.plan_id,
    planId: r.plan_id,
    planTier: r.plan_tier,
    vipLevel: Number(r.vip_level),
    planName: r.plan_name,
    planNameUr: r.plan_name_ur,
    description: r.description || '',
    durationDays: Number(r.duration_days),
    priceAmount: Number(r.price_amount),
    coinPrice: Number(r.coin_price || 0),
    allowCoinPurchase: Boolean(r.allow_coin_purchase),
    badgeLabel: r.badge_label,
    badgeAssetUrl: r.badge_asset_url || '/assets/gifts/07_07_vip.png',
    profileFrameAssetUrl: r.profile_frame_asset_url || '/assets/gifts/entrances/entrance_standard.png',
    nameDecorationStyle: r.name_decoration_style || 'amber_glow',
    themeKey: r.theme_key || 'cosmic_royale',
    benefitKeys: Array.isArray(r.benefit_keys) ? r.benefit_keys : [],
    benefitsConfig: r.benefits_config || {},
    isPopular: Boolean(r.is_popular),
    isActive: Boolean(r.is_active),
    displayOrder: Number(r.display_order || 0),
  }));
}

/**
 * Fetches the active VIP membership for a user
 * PART 4: GET /vip/active & GET /vip/membership
 */
export async function getActiveVipMembership(userId: string): Promise<ActiveVipMembership> {
  // Sync expired memberships first
  await query(
    `UPDATE popolive.vip_membership_records
     SET status = 'expired', status_reason = 'Membership expired', updated_at = NOW()
     WHERE user_id = $1 AND status = 'active' AND expiry_date <= NOW()`,
    [userId]
  ).catch(() => null);

  await query(
    `UPDATE popolive.user_vip_memberships
     SET status = 'expired', updated_at = NOW()
     WHERE user_id = $1 AND status = 'active' AND expires_at <= NOW()`,
    [userId]
  ).catch(() => null);

  // 1. Check authoritative vip_membership_records
  const activeRecords = await query<any>(
    `SELECT membership_id, user_id, plan_id, plan_name, plan_tier, vip_level,
            status, activation_date, expiry_date, badge_label, metadata
     FROM popolive.vip_membership_records
     WHERE user_id = $1 AND status = 'active' AND (expiry_date IS NULL OR expiry_date > NOW())
     ORDER BY vip_level DESC, expiry_date DESC, created_at DESC
     LIMIT 1`,
    [userId]
  );

  // 2. If not found in records, check user_vip_memberships
  let r = activeRecords[0];
  if (!r) {
    const activeVm = await query<any>(
      `SELECT membership_id, user_id, vip_tier as plan_id, vip_tier as plan_name, vip_tier as plan_tier,
              vip_level, badge_label, status, expires_at as expiry_date, created_at as activation_date
       FROM popolive.user_vip_memberships
       WHERE user_id = $1 AND status = 'active' AND (expires_at IS NULL OR expires_at > NOW())
       ORDER BY updated_at DESC
       LIMIT 1`,
      [userId]
    );
    r = activeVm[0];
  }

  // 3. If active record found, return active details
  if (r) {
    const expiresAt = r.expiry_date ? new Date(r.expiry_date) : null;
    const now = new Date();
    const daysRemaining = expiresAt ? Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))) : 0;

    const privileges = [
      {
        id: 'p_01',
        title: 'Custom Entrance Animation',
        description: 'Golden carriage and celestial fanfare on entering any live room',
        iconName: 'car_crash_rounded',
      },
      {
        id: 'p_02',
        title: 'Exclusive Glowing Avatar Ring',
        description: 'Prismatic animated border surrounding your profile picture',
        iconName: 'blur_circular_rounded',
      },
      {
        id: 'p_03',
        title: 'Chat Message Highlight',
        description: 'Golden bubble and bold typography in audience live chats',
        iconName: 'mark_chat_read_rounded',
      },
      {
        id: 'p_04',
        title: 'Stealth Mode Visitor',
        description: 'Browse rooms without appearing in public visitor counters',
        iconName: 'visibility_off_rounded',
      },
    ];

    return {
      isActive: true,
      hasActiveVip: true,
      membershipId: r.membership_id,
      userId: r.user_id,
      planId: r.plan_id || null,
      planName: r.plan_name || `VIP ${r.badge_label || r.vip_level}`,
      planTier: r.plan_tier || 'vip_basic',
      vipLevel: Number(r.vip_level),
      badgeLabel: r.badge_label || `VIP ${r.vip_level}`,
      status: 'active',
      activationDate: r.activation_date ? new Date(r.activation_date).toISOString() : null,
      expiresAt: expiresAt ? expiresAt.toISOString() : null,
      expiryDate: expiresAt ? expiresAt.toISOString() : null,
      daysRemaining,
      privileges,
      metadata: r.metadata || {},
    };
  }

  // 4. Check for past/expired records
  const pastRecords = await query<any>(
    `SELECT membership_id, user_id, plan_id, plan_name, plan_tier, vip_level,
            status, activation_date, expiry_date, badge_label, metadata
     FROM popolive.vip_membership_records
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId]
  );
  const past = pastRecords[0];

  if (past) {
    const expDate = past.expiry_date ? new Date(past.expiry_date).toISOString() : null;
    return {
      isActive: false,
      hasActiveVip: false,
      membershipId: past.membership_id,
      userId,
      planId: past.plan_id,
      planName: past.plan_name,
      planTier: past.plan_tier || 'none',
      vipLevel: Number(past.vip_level || 0),
      badgeLabel: past.badge_label || 'None',
      status: past.status || 'expired',
      activationDate: past.activation_date ? new Date(past.activation_date).toISOString() : null,
      expiresAt: expDate,
      expiryDate: expDate,
      daysRemaining: 0,
      privileges: [],
      metadata: past.metadata || {},
    };
  }

  // 5. Clean new user with zero records
  return {
    isActive: false,
    hasActiveVip: false,
    membershipId: null,
    userId,
    planId: null,
    planName: null,
    planTier: 'none',
    vipLevel: 0,
    badgeLabel: 'None',
    status: 'none',
    activationDate: null,
    expiresAt: null,
    expiryDate: null,
    daysRemaining: 0,
    privileges: [],
    metadata: {},
  };
}

/**
 * Subscribes to a VIP plan using coin balance
 * PART 4: POST /vip/plans/:id/subscribe
 * LOCKED RULE 2: VIP plan purchase uses coin_wallets debit — atomic, non-negative, ledger row created.
 * LOCKED RULE 8: VIP purchase uses coin balance only — no real payment processing.
 */
export async function subscribeVipPlan({
  user,
  planId,
  idempotencyKey,
}: {
  user: AuthUser;
  planId: string;
  idempotencyKey?: string;
}) {
  // 1. Age verification
  assertAdultVip(user, 'purchase VIP membership');

  // 2. Check Plan existence
  const planRows = await query<any>(
    `SELECT plan_id, plan_tier, vip_level, plan_name, duration_days, coin_price,
            allow_coin_purchase, badge_label, is_active
     FROM popolive.vip_plans
     WHERE plan_id = $1 AND is_active = true
     LIMIT 1`,
    [planId]
  );

  if (planRows.length === 0) {
    const error: any = new Error(`VIP_PLAN_NOT_FOUND: Plan with id '${planId}' does not exist or is inactive.`);
    error.code = 'VIP_PLAN_NOT_FOUND';
    error.status = 404;
    throw error;
  }

  const plan = planRows[0];
  const coinPrice = Number(plan.coin_price);
  if (!coinPrice || coinPrice <= 0) {
    const error: any = new Error(`INVALID_PLAN_PRICE: Plan '${planId}' does not have a valid coin price.`);
    error.code = 'INVALID_PLAN_PRICE';
    error.status = 400;
    throw error;
  }

  // 3. Idempotency check: if already processed, return existing subscription
  if (idempotencyKey) {
    const existingTx = await query<any>(
      `SELECT ct.*, vmr.membership_id, vmr.expiry_date
       FROM popolive.coin_transactions ct
       LEFT JOIN popolive.vip_membership_records vmr ON ct.transaction_id = vmr.purchase_id
       WHERE ct.idempotency_key = $1 AND ct.user_id = $2
       LIMIT 1`,
      [idempotencyKey, user.id]
    );

    if (existingTx.length > 0) {
      const active = await getActiveVipMembership(user.id);
      return {
        success: true,
        isIdempotentReplay: true,
        membership: active,
        transactionId: existingTx[0].transaction_id,
        coinsCharged: coinPrice,
        remainingCoins: Number(existingTx[0].new_balance),
      };
    }
  }

  // 4. Atomic Execution with Transaction and Row-Lock
  return await withTransaction(async (client) => {
    // A. Ensure wallet exists and row lock it
    await getOrCreateUserWallet(user.id, client);

    const walletRes = await client.query(
      `SELECT wallet_id, coins, total_spent_coins
       FROM popolive.user_wallets
       WHERE user_id = $1
       FOR UPDATE`,
      [user.id]
    );

    const wallet = walletRes.rows[0];
    const currentCoins = Number(wallet.coins);

    if (currentCoins < coinPrice) {
      const error: any = new Error(
        `INSUFFICIENT_COINS: User balance (${currentCoins} coins) is insufficient for plan price (${coinPrice} coins).`
      );
      error.code = 'INSUFFICIENT_COINS';
      error.status = 400;
      throw error;
    }

    const newCoins = currentCoins - coinPrice;
    const newTotalSpent = Number(wallet.total_spent_coins) + coinPrice;

    // B. Debit coins in wallet
    await client.query(
      `UPDATE popolive.user_wallets
       SET coins = $1, total_spent_coins = $2, updated_at = NOW()
       WHERE user_id = $3`,
      [newCoins, newTotalSpent, user.id]
    );

    // C. Insert ledger entry into coin_transactions
    const txId = `TXN_VIP_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const purchaseId = `PUR_VIP_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const orderId = `ORD_VIP_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const membershipId = `VIPM_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const durationDays = Number(plan.duration_days) || 30;

    await client.query(
      `INSERT INTO popolive.coin_transactions (
        id, transaction_id, wallet_id, user_id, transaction_type, direction,
        coin_amount, previous_balance, new_balance, status, reference_id,
        idempotency_key, description, metadata, created_by, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), $1, $2, $3, 'vip_subscribe', 'debit',
        $4, $5, $6, 'completed', $7,
        $8, $9, $10, 'system', NOW(), NOW()
      )`,
      [
        txId,
        wallet.wallet_id,
        user.id,
        coinPrice,
        currentCoins,
        newCoins,
        plan.plan_id,
        idempotencyKey || null,
        `VIP Subscription: ${plan.plan_name} (${durationDays} days)`,
        JSON.stringify({ planId: plan.plan_id, durationDays, vipLevel: plan.vip_level }),
      ]
    );

    // D. Upsert active membership in user_vip_memberships (extend expiration if already active)
    const activeExisting = await client.query(
      `SELECT expires_at FROM popolive.user_vip_memberships
       WHERE user_id = $1 AND status = 'active' AND expires_at > NOW()
       LIMIT 1`,
      [user.id]
    );

    let baseTime = Date.now();
    if (activeExisting.rows.length > 0 && activeExisting.rows[0].expires_at) {
      const currentExpiry = new Date(activeExisting.rows[0].expires_at).getTime();
      if (currentExpiry > baseTime) {
        baseTime = currentExpiry;
      }
    }

    const expiryDate = new Date(baseTime + durationDays * 24 * 60 * 60 * 1000);

    // Mark previous active records in vip_membership_records as expired/superseded to prevent conflicting duplicates
    await client.query(
      `UPDATE popolive.vip_membership_records
       SET status = 'expired', status_reason = 'Renewed/extended by newer subscription', updated_at = NOW()
       WHERE user_id = $1 AND status = 'active'`,
      [user.id]
    );

    await client.query(
      `INSERT INTO popolive.user_vip_memberships (
        membership_id, user_id, vip_level, vip_tier, badge_label,
        status, expires_at, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, 'active', $6, NOW(), NOW()
      ) ON CONFLICT (user_id) DO UPDATE SET
        membership_id = EXCLUDED.membership_id,
        vip_level = EXCLUDED.vip_level,
        vip_tier = EXCLUDED.vip_tier,
        badge_label = EXCLUDED.badge_label,
        status = 'active',
        expires_at = EXCLUDED.expires_at,
        updated_at = NOW()`,
      [membershipId, user.id, plan.vip_level, plan.plan_tier, plan.badge_label, expiryDate]
    );

    // E. Record subscription in vip_membership_records
    await client.query(
      `INSERT INTO popolive.vip_membership_records (
        membership_id, user_id, plan_id, plan_name, plan_tier, vip_level,
        purchase_id, order_id, payment_reference, payment_method, purchase_amount,
        currency, coins_charged, duration_days, status, activation_date, expiry_date,
        badge_label, status_reason, metadata, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, 'wallet_coins', 0.00,
        'USD', $10, $11, 'active', NOW(), $12,
        $13, 'Subscribed via coin balance', '{}'::jsonb, NOW(), NOW()
      )`,
      [
        membershipId,
        user.id,
        plan.plan_id,
        plan.plan_name,
        plan.plan_tier,
        plan.vip_level,
        purchaseId,
        orderId,
        txId,
        coinPrice,
        durationDays,
        expiryDate,
        plan.badge_label,
      ]
    );

    return {
      success: true,
      membershipId,
      planId: plan.plan_id,
      planName: plan.plan_name,
      vipLevel: plan.vip_level,
      badgeLabel: plan.badge_label,
      coinsCharged: coinPrice,
      remainingCoins: newCoins,
      activationDate: new Date().toISOString(),
      expiresAt: expiryDate.toISOString(),
      expiryDate: expiryDate.toISOString(),
      transactionId: txId,
    };
  });
}

/**
 * Fetches VIP subscription history for a user
 * PART 4: GET /vip/history
 */
export async function getVipHistory(userId: string) {
  const rows = await query<any>(
    `SELECT membership_id, user_id, plan_id, plan_name, plan_tier, vip_level,
            purchase_id, payment_method, coins_charged, duration_days, status,
            activation_date, expiry_date, badge_label, created_at
     FROM popolive.vip_membership_records
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return rows.map((r) => ({
    id: r.membership_id,
    membershipId: r.membership_id,
    planId: r.plan_id,
    planName: r.plan_name,
    planTier: r.plan_tier,
    vipLevel: Number(r.vip_level),
    purchaseId: r.purchase_id,
    paymentMethod: r.payment_method,
    coinsCharged: r.coins_charged != null ? Number(r.coins_charged) : null,
    durationDays: Number(r.duration_days),
    status: r.status,
    activationDate: r.activation_date ? new Date(r.activation_date).toISOString() : '',
    expiryDate: r.expiry_date ? new Date(r.expiry_date).toISOString() : '',
    badgeLabel: r.badge_label,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : '',
  }));
}

// -----------------------------------------------------------------------------
// 2. REWARDS & DAILY TASKS
// -----------------------------------------------------------------------------

export interface RewardTaskItem {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryLabel: string;
  targetProgress: number;
  unit: string;
  rewardPoints: number;
  rewardCoins: number;
  iconKey: string;
  currentProgress: number;
  status: string;
  isCompleted: boolean;
  isClaimed: boolean;
  isClaimable: boolean;
}

/**
 * Fetches daily host tasks with user progress and claimable flag
 * PART 4: GET /rewards
 */
export async function getRewardsList(userId: string): Promise<RewardTaskItem[]> {
  const safeUuid = toSafeUuid(userId);

  // Query all active tasks and join today's progress for this user
  const rows = await query<any>(
    `SELECT t.id, t.title, t.description, t.category, t.category_label,
            t.target_progress, t.unit, t.reward_points, t.reward_coins, t.icon_key,
            COALESCE(p.current_progress, 0) as current_progress,
            COALESCE(p.is_completed, false) as is_completed,
            COALESCE(p.is_reward_claimed, false) as is_reward_claimed,
            p.status as progress_status
     FROM popolive.host_daily_tasks t
     LEFT JOIN popolive.user_daily_task_progress p 
            ON t.id = p.task_id 
           AND p.user_id = $1 
           AND p.task_date = CURRENT_DATE
     WHERE t.is_active = true
     ORDER BY t.created_at ASC`,
    [safeUuid]
  );

  return rows.map((r) => {
    const target = Number(r.target_progress);
    const current = Number(r.current_progress);
    const isCompleted = Boolean(r.is_completed || current >= target);
    const isClaimed = Boolean(r.is_reward_claimed);
    const isClaimable = isCompleted && !isClaimed;

    let status = r.progress_status;
    if (!status) {
      if (isClaimed) status = 'Claimed';
      else if (isCompleted) status = 'Completed';
      else if (current > 0) status = 'In Progress';
      else status = 'Not Started';
    }

    return {
      id: r.id,
      title: r.title,
      description: r.description || '',
      category: r.category,
      categoryLabel: r.category_label || r.category,
      targetProgress: target,
      unit: r.unit || '',
      rewardPoints: Number(r.reward_points),
      rewardCoins: Number(r.reward_coins || 0),
      iconKey: r.icon_key || 'clock',
      currentProgress: current,
      status,
      isCompleted,
      isClaimed,
      isClaimable,
    };
  });
}

/**
 * Claims a task reward
 * PART 4: POST /rewards/:id/claim
 * LOCKED RULE 1: Age 18+ to claim rewards.
 * LOCKED RULE 3: Reward claim is one-time per user per reward — unique constraint enforced.
 * LOCKED RULE 4: Points credited to points_wallets via points_transactions row.
 */
export async function claimReward({
  user,
  rewardId,
  idempotencyKey,
}: {
  user: AuthUser;
  rewardId: string;
  idempotencyKey?: string;
}) {
  // 1. Age verification
  assertAdultVip(user, 'claim task reward');

  const safeUuid = toSafeUuid(user.id);

  // 2. Task lookup
  const taskRows = await query<any>(
    `SELECT id, title, target_progress, reward_points, is_active
     FROM popolive.host_daily_tasks
     WHERE id = $1 AND is_active = true
     LIMIT 1`,
    [rewardId]
  );

  if (taskRows.length === 0) {
    const err: any = new Error(`TASK_NOT_FOUND: Task '${rewardId}' not found.`);
    err.code = 'TASK_NOT_FOUND';
    err.status = 404;
    throw err;
  }

  const task = taskRows[0];
  const rewardPoints = Number(task.reward_points);

  // 3. Idempotency check: if idempotency key matches completed claim, return cached response
  if (idempotencyKey) {
    const existingClaim = await query<any>(
      `SELECT pt.*, uw.diamond_points
       FROM popolive.points_transactions pt
       JOIN popolive.user_wallets uw ON pt.host_user_id = uw.user_id
       WHERE pt.idempotency_key = $1 AND pt.host_user_id = $2
       LIMIT 1`,
      [idempotencyKey, user.id]
    );

    if (existingClaim.length > 0) {
      return {
        success: true,
        isIdempotentReplay: true,
        rewardId: task.id,
        taskTitle: task.title,
        pointsCredited: rewardPoints,
        newPointsBalance: Number(existingClaim[0].diamond_points),
        transactionId: existingClaim[0].transaction_id,
      };
    }
  }

  // 4. Atomic Check-and-Claim Transaction
  return await withTransaction(async (client) => {
    // A. Row-lock progress row
    const progressRes = await client.query(
      `SELECT id, current_progress, target_progress, is_completed, is_reward_claimed
       FROM popolive.user_daily_task_progress
       WHERE user_id = $1 AND task_id = $2 AND task_date = CURRENT_DATE
       FOR UPDATE`,
      [safeUuid, task.id]
    );

    if (progressRes.rows.length === 0) {
      const err: any = new Error(
        `REWARD_NOT_ELIGIBLE: No task progress found for today. Progress is 0 / ${task.target_progress}.`
      );
      err.code = 'REWARD_NOT_ELIGIBLE';
      err.status = 400;
      throw err;
    }

    const prog = progressRes.rows[0];
    const isCompleted = prog.is_completed || Number(prog.current_progress) >= Number(task.target_progress);

    if (!isCompleted) {
      const err: any = new Error(
        `REWARD_NOT_ELIGIBLE: Task target incomplete. Progress is ${prog.current_progress} / ${task.target_progress}.`
      );
      err.code = 'REWARD_NOT_ELIGIBLE';
      err.status = 400;
      throw err;
    }

    // LOCKED RULE 3: One-time claim uniqueness
    if (prog.is_reward_claimed) {
      const err: any = new Error(`REWARD_ALREADY_CLAIMED: This reward has already been claimed.`);
      err.code = 'REWARD_ALREADY_CLAIMED';
      err.status = 409;
      throw err;
    }

    // B. Mark progress claimed
    await client.query(
      `UPDATE popolive.user_daily_task_progress
       SET is_reward_claimed = true,
           claimed_at = NOW(),
           reward_points_credited = $1,
           status = 'Claimed',
           updated_at = NOW()
       WHERE id = $2`,
      [rewardPoints, prog.id]
    );

    // C. Lock user wallet
    await getOrCreateUserWallet(user.id, client);

    const walletRes = await client.query(
      `SELECT wallet_id, diamond_points, total_received_points
       FROM popolive.user_wallets
       WHERE user_id = $1
       FOR UPDATE`,
      [user.id]
    );

    const wallet = walletRes.rows[0];
    const prevPoints = Number(wallet.diamond_points || 0);
    const newPoints = prevPoints + rewardPoints;
    const newTotalReceived = Number(wallet.total_received_points || 0) + rewardPoints;

    // D. Credit points to wallet
    await client.query(
      `UPDATE popolive.user_wallets
       SET diamond_points = $1, total_received_points = $2, updated_at = NOW()
       WHERE user_id = $3`,
      [newPoints, newTotalReceived, user.id]
    );

    // E. Record points transaction in points_transactions
    const txId = `TXN_REW_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    await client.query(
      `INSERT INTO popolive.points_transactions (
        id, transaction_id, wallet_id, host_user_id, transaction_type, direction,
        points_amount, source_gift_coins, share_percentage_applied, gift_source,
        sender_id, sender_name, previous_balance, new_balance, status, reference_id,
        idempotency_key, description, metadata, created_by, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), $1, $2, $3, 'task_reward', 'credit',
        $4, 0, 100.00, 'Daily Task Reward',
        'system', 'Kigio Live Tasks', $5, $6, 'completed', $7,
        $8, $9, $10, 'system', NOW(), NOW()
      )`,
      [
        txId,
        wallet.wallet_id,
        user.id,
        rewardPoints,
        prevPoints,
        newPoints,
        task.id,
        idempotencyKey || null,
        `Daily Task Reward: ${task.title}`,
        JSON.stringify({ taskId: task.id, rewardPoints }),
      ]
    );

    return {
      success: true,
      rewardId: task.id,
      taskTitle: task.title,
      pointsCredited: rewardPoints,
      newPointsBalance: newPoints,
      transactionId: txId,
    };
  });
}

/**
 * Fetches reward claim history
 * PART 4: GET /rewards/history
 */
export async function getRewardsHistory(userId: string) {
  const rows = await query<any>(
    `SELECT id, transaction_id, points_amount, reference_id, description,
            created_at, status
     FROM popolive.points_transactions
     WHERE host_user_id = $1 AND transaction_type = 'task_reward'
     ORDER BY created_at DESC`,
    [userId]
  );

  return rows.map((r) => ({
    id: r.id,
    transactionId: r.transaction_id,
    pointsAmount: Number(r.points_amount),
    taskId: r.reference_id,
    description: r.description,
    status: r.status,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : '',
  }));
}

// -----------------------------------------------------------------------------
// 3. RANKINGS (HOSTS & EVENTS)
// -----------------------------------------------------------------------------

export interface HostRankingItem {
  rank: number;
  userId: string;
  hostNickname: string;
  avatarUrl: string;
  diamondsEarned: number;
  country: string;
  countryFlag: string;
  level: number;
}

/**
 * Derived Host Rankings based on actual points earned over time range
 * PART 4: GET /rankings/hosts?range=day|week|month
 * LOCKED RULE 5: Ranking reads are derived — never write ranking values by hand.
 */
export async function getHostRankings({
  range = 'day',
  page = 1,
  limit = 20,
}: {
  range?: string;
  page?: number;
  limit?: number;
}) {
  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, Math.min(50, limit));
  const offset = (safePage - 1) * safeLimit;

  let intervalString = '24 hours';
  if (range === 'week' || range === 'weekly') {
    intervalString = '7 days';
  } else if (range === 'month' || range === 'monthly') {
    intervalString = '30 days';
  }

  // Aggregate points_transactions grouped by host
  // If user has points_transactions in interval, use that; also join user profile and wallet
  const countRes = await query<any>(
    `SELECT COUNT(DISTINCT u.id) as total
     FROM popolive.users u
     LEFT JOIN popolive.user_wallets w ON u.id::text = w.user_id OR u.poppo_id = w.user_id
     WHERE u.status = 'active'`
  );
  const total = parseInt(countRes[0]?.total || '0', 10);

  const rows = await query<any>(
    `SELECT u.id, u.nickname, u.avatar_url, u.country, u.host_level,
            COALESCE(SUM(pt.points_amount), w.total_received_points, 0) as total_diamonds
     FROM popolive.users u
     LEFT JOIN popolive.user_wallets w ON u.id::text = w.user_id OR u.poppo_id = w.user_id
     LEFT JOIN popolive.points_transactions pt 
            ON (pt.host_user_id = u.id::text OR pt.host_user_id = u.poppo_id)
           AND pt.created_at >= NOW() - INTERVAL '${intervalString}'
     WHERE u.status = 'active'
     GROUP BY u.id, u.nickname, u.avatar_url, u.country, u.host_level, w.total_received_points
     ORDER BY total_diamonds DESC, u.nickname ASC
     LIMIT $1 OFFSET $2`,
    [safeLimit, offset]
  );

  const rankings: HostRankingItem[] = rows.map((r, index) => {
    const isPak = !r.country || r.country.toLowerCase() === 'pakistan' || r.country === 'PK';
    return {
      rank: offset + index + 1,
      userId: r.id,
      hostNickname: r.nickname || `Host ${r.id.substring(0, 6)}`,
      avatarUrl: r.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      diamondsEarned: Number(r.total_diamonds || 0),
      country: r.country || 'Pakistan',
      countryFlag: isPak ? '🇵🇰' : '🌐',
      level: Number(r.host_level || 1),
    };
  });

  return {
    rankings,
    total,
    page: safePage,
    limit: safeLimit,
    range,
    totalPages: Math.ceil(total / safeLimit) || 1,
  };
}

/**
 * Active events and leaderboards
 * PART 4: GET /rankings/events
 */
export async function getEventRankings() {
  const events = await query<any>(
    `SELECT id, event_code, title, title_urdu, description, banner_url,
            status, start_time, end_time, prize_pool, rules, total_participants
     FROM popolive.events
     WHERE status IN ('active', 'upcoming')
     ORDER BY start_time ASC`
  );

  const results = [];
  for (const ev of events) {
    const participants = await query<any>(
      `SELECT ep.rank, ep.score, u.id as user_id, u.nickname, u.avatar_url, u.country
       FROM popolive.event_participants ep
       JOIN popolive.users u ON ep.user_id = u.id
       WHERE ep.event_id = $1
       ORDER BY ep.score DESC
       LIMIT 10`,
      [ev.id]
    );

    results.push({
      id: ev.id,
      eventCode: ev.event_code,
      title: ev.title,
      titleUrdu: ev.title_urdu,
      description: ev.description,
      bannerUrl: ev.banner_url || '/banners/star_creator_banner.png',
      status: ev.status,
      startTime: ev.start_time ? new Date(ev.start_time).toISOString() : '',
      endTime: ev.end_time ? new Date(ev.end_time).toISOString() : '',
      prizePool: ev.prize_pool,
      rules: ev.rules,
      totalParticipants: Number(ev.total_participants || participants.length),
      leaderboard: participants.map((p, idx) => ({
        rank: idx + 1,
        userId: p.user_id,
        nickname: p.nickname,
        avatarUrl: p.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        score: Number(p.score),
        country: p.country || 'Pakistan',
      })),
    });
  }

  return results;
}

// -----------------------------------------------------------------------------
// 4. HONOR LEVEL BARS (WEALTH, SHINING, HONOR)
// -----------------------------------------------------------------------------

export interface HonorLevelsData {
  userId: string;
  wealth: {
    level: number;
    levelName: string;
    currentScore: number;
    nextThreshold: number;
    progressPercent: number;
    badgeUrl: string;
  };
  shining: {
    level: number;
    levelName: string;
    currentScore: number;
    nextThreshold: number;
    progressPercent: number;
    badgeUrl: string;
  };
  honor: {
    level: number;
    levelName: string;
    currentScore: number;
    nextThreshold: number;
    progressPercent: number;
    badgeUrl: string;
  };
  preferences?: {
    animationsEnabled?: boolean;
    hideWealthLeaderboard?: boolean;
    hideShiningLeaderboard?: boolean;
    hideHonorLeaderboard?: boolean;
    hideBadgeOnProfile?: boolean;
  };
}

/**
 * Derived Honor Levels (Wealth, Shining, Honor)
 * PART 4: GET /honor/levels/:userId
 * LOCKED RULE 6: Honor levels computed from existing data — not hand-set.
 * Strictly read-only; no write endpoint exists.
 * Uses authoritative database values from user_recognition_progress,
 * user_wallets, honor_recognition_requests, and user_daily_task_progress.
 * Never fabricates honor points or levels.
 */
export async function getHonorLevels(userId: string): Promise<HonorLevelsData & { preferences?: any }> {
  const safeUuid = toSafeUuid(userId);

  // 1. Fetch user recognition preferences (visibility rules)
  const prefRows = await query<any>(
    `SELECT animations_enabled, hide_wealth_leaderboard, hide_shining_leaderboard, hide_honor_leaderboard, hide_badge_on_profile
     FROM popolive.user_recognition_preferences
     WHERE user_id = $1 OR user_id = $2
     LIMIT 1`,
    [userId, safeUuid]
  );
  const preferences = prefRows[0] || {
    animations_enabled: true,
    hide_wealth_leaderboard: false,
    hide_shining_leaderboard: false,
    hide_honor_leaderboard: false,
    hide_badge_on_profile: false,
  };

  // 2. Check authoritative user_recognition_progress records (migration 052)
  const progRows = await query<any>(
    `SELECT category, current_level_number, current_score, highest_level_number
     FROM popolive.user_recognition_progress
     WHERE user_id = $1 OR user_id = $2`,
    [userId, safeUuid]
  );
  const progMap = new Map<string, any>();
  for (const r of progRows) {
    progMap.set(String(r.category).toLowerCase(), r);
  }

  // 3. Fetch user & wallet data
  const walletRows = await query<any>(
    `SELECT total_spent_coins, total_received_points
     FROM popolive.user_wallets
     WHERE user_id = $1 OR user_id = $2
     LIMIT 1`,
    [userId, safeUuid]
  );

  const spentCoins = walletRows[0] ? Number(walletRows[0].total_spent_coins || 0) : 0;
  const receivedPoints = walletRows[0] ? Number(walletRows[0].total_received_points || 0) : 0;

  // 4. Fetch approved honor requests & completed tasks
  const honorReqs = await query<any>(
    `SELECT COALESCE(SUM(points_requested), 0) as honor_points
     FROM popolive.honor_recognition_requests
     WHERE (user_id = $1 OR user_id = $2) AND status = 'approved'`,
    [userId, safeUuid]
  );
  const honorApproved = Number(honorReqs[0]?.honor_points || 0);

  const tasksRes = await query<any>(
    `SELECT COUNT(*) as completed_count
     FROM popolive.user_daily_task_progress
     WHERE user_id = $1 AND is_completed = true`,
    [safeUuid]
  );
  const tasksCompleted = Number(tasksRes[0]?.completed_count || 0);
  const calculatedHonorScore = honorApproved + tasksCompleted * 50;

  // 5. Determine Wealth Level
  let wealthLevel = 1;
  let wealthName = 'Wealth Novice';
  let wealthNext = 300;
  let finalSpentCoins = spentCoins;

  if (progMap.has('wealth')) {
    const pw = progMap.get('wealth');
    wealthLevel = Math.max(1, Number(pw.current_level_number || 1));
    finalSpentCoins = Math.max(spentCoins, Number(pw.current_score || 0));
  }

  if (finalSpentCoins >= 5000) {
    wealthLevel = Math.max(wealthLevel, 15);
    wealthName = 'Royal Magnate';
    wealthNext = 25000;
  } else if (finalSpentCoins >= 1200) {
    wealthLevel = Math.max(wealthLevel, 5);
    wealthName = 'Neon Baron';
    wealthNext = 5000;
  } else if (finalSpentCoins >= 300) {
    wealthLevel = Math.max(wealthLevel, 2);
    wealthName = 'Silver Patron';
    wealthNext = 1200;
  }
  const wealthPercent = Math.min(100, Math.round((finalSpentCoins / wealthNext) * 100));

  // 6. Determine Shining Level
  let shiningLevel = 1;
  let shiningName = 'Shining Star I';
  let shiningNext = 200;
  let finalReceivedPoints = receivedPoints;

  if (progMap.has('shining')) {
    const ps = progMap.get('shining');
    shiningLevel = Math.max(1, Number(ps.current_level_number || 1));
    finalReceivedPoints = Math.max(receivedPoints, Number(ps.current_score || 0));
  }

  if (finalReceivedPoints >= 5000) {
    shiningLevel = Math.max(shiningLevel, 10);
    shiningName = 'Grand Broadcaster';
    shiningNext = 20000;
  } else if (finalReceivedPoints >= 1000) {
    shiningLevel = Math.max(shiningLevel, 5);
    shiningName = 'Superstar Streamer';
    shiningNext = 5000;
  } else if (finalReceivedPoints >= 200) {
    shiningLevel = Math.max(shiningLevel, 2);
    shiningName = 'Rising Broadcaster';
    shiningNext = 1000;
  }
  const shiningPercent = Math.min(100, Math.round((finalReceivedPoints / shiningNext) * 100));

  // 7. Determine Honor Level
  let honorLevel = 1;
  let honorName = 'Honor Guardian I';
  let honorNext = 100;
  let finalHonorScore = calculatedHonorScore;

  if (progMap.has('honor')) {
    const ph = progMap.get('honor');
    honorLevel = Math.max(1, Number(ph.current_level_number || 1));
    finalHonorScore = Math.max(calculatedHonorScore, Number(ph.current_score || 0));
  }

  if (finalHonorScore >= 500) {
    honorLevel = Math.max(honorLevel, 5);
    honorName = 'Honor Paragon';
    honorNext = 2000;
  } else if (finalHonorScore >= 100) {
    honorLevel = Math.max(honorLevel, 2);
    honorName = 'Honor Defender';
    honorNext = 500;
  }
  const honorPercent = Math.min(100, Math.round((finalHonorScore / honorNext) * 100));

  return {
    userId,
    wealth: {
      level: wealthLevel,
      levelName: wealthName,
      currentScore: finalSpentCoins,
      nextThreshold: wealthNext,
      progressPercent: wealthPercent,
      badgeUrl: '/assets/gifts/07_08_wealth_shining_and_honor.png',
    },
    shining: {
      level: shiningLevel,
      levelName: shiningName,
      currentScore: finalReceivedPoints,
      nextThreshold: shiningNext,
      progressPercent: shiningPercent,
      badgeUrl: '/assets/gifts/07_08_wealth_shining_and_honor.png',
    },
    honor: {
      level: honorLevel,
      levelName: honorName,
      currentScore: finalHonorScore,
      nextThreshold: honorNext,
      progressPercent: honorPercent,
      badgeUrl: '/assets/gifts/07_08_wealth_shining_and_honor.png',
    },
    preferences: {
      animationsEnabled: Boolean(preferences.animations_enabled),
      hideWealthLeaderboard: Boolean(preferences.hide_wealth_leaderboard),
      hideShiningLeaderboard: Boolean(preferences.hide_shining_leaderboard),
      hideHonorLeaderboard: Boolean(preferences.hide_honor_leaderboard),
      hideBadgeOnProfile: Boolean(preferences.hide_badge_on_profile),
    },
  };
}

// -----------------------------------------------------------------------------
// 5. MEDAL WALL (AUTHORITATIVE POSTGRESQL MEDAL CATALOG + USER MEDALS)
// Master Plan Reference: Migration 062, Section 7 — B10, page 4
// -----------------------------------------------------------------------------

export interface MedalCatalogItem {
  id: string;
  name: string;
  category: string;
  rarity: string;
  iconEmoji: string;
  description: string;
  criteriaType?: string | null;
  criteriaThreshold?: number;
  createdAt?: string;
}

export interface MedalWallItem extends MedalCatalogItem {
  isUnlocked: boolean;
  unlockedDate: string | null;
  metadata?: Record<string, any>;
}

/**
 * Retrieves the authoritative medal catalog from PostgreSQL (popolive.medal_catalog)
 * Does NOT hardcode records.
 */
export async function getMedalCatalog(): Promise<MedalCatalogItem[]> {
  const rows = await query<any>(
    `SELECT id, name, category, rarity, icon_emoji, description, criteria_type, criteria_threshold, created_at
     FROM popolive.medal_catalog
     ORDER BY id ASC`
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    rarity: r.rarity,
    iconEmoji: r.icon_emoji,
    description: r.description,
    criteriaType: r.criteria_type,
    criteriaThreshold: Number(r.criteria_threshold || 0),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
  }));
}

/**
 * Awards a medal to a user via authorized backend logic.
 * Enforces duplicate prevention via database constraints and pre-checks.
 * Clients cannot award themselves medals.
 */
export async function awardMedalToUser(params: {
  userId: string;
  medalId: string;
  metadata?: Record<string, any>;
}): Promise<{ success: boolean; medalId: string; unlockedAt: string; duplicate?: boolean }> {
  const safeUuid = toSafeUuid(params.userId);

  // 1. Verify medal exists in catalog
  const catRes = await query<any>(
    `SELECT id, name FROM popolive.medal_catalog WHERE id = $1`,
    [params.medalId]
  );
  if (catRes.length === 0) {
    const error: any = new Error(`MEDAL_NOT_FOUND: Medal with id "${params.medalId}" does not exist in catalog.`);
    error.code = 'MEDAL_NOT_FOUND';
    error.status = 404;
    throw error;
  }

  // 2. Check if already unlocked (duplicate prevention)
  const existing = await query<any>(
    `SELECT id, unlocked_at FROM popolive.user_medals WHERE user_id = $1 AND medal_id = $2`,
    [safeUuid, params.medalId]
  );
  if (existing.length > 0) {
    return {
      success: true,
      medalId: params.medalId,
      unlockedAt: new Date(existing[0].unlocked_at).toISOString(),
      duplicate: true,
    };
  }

  // 3. Insert into popolive.user_medals
  const insertRes = await query<any>(
    `INSERT INTO popolive.user_medals (user_id, medal_id, is_unlocked, unlocked_at, metadata)
     VALUES ($1, $2, true, NOW(), $3)
     ON CONFLICT (user_id, medal_id) DO UPDATE SET is_unlocked = true
     RETURNING id, unlocked_at`,
    [safeUuid, params.medalId, JSON.stringify(params.metadata || {})]
  );

  return {
    success: true,
    medalId: params.medalId,
    unlockedAt: new Date(insertRes[0].unlocked_at).toISOString(),
    duplicate: false,
  };
}

/**
 * Returns earned medals and locked slots for the authenticated caller.
 * Queries authoritative medal_catalog and user_medals from PostgreSQL.
 * Synchronizes any newly earned automatic platform achievements.
 */
export async function getMedalsMe(userId: string): Promise<MedalWallItem[]> {
  const safeUuid = toSafeUuid(userId);

  // 1. Fetch authoritative catalog from PostgreSQL
  const catalog = await getMedalCatalog();

  // 2. Fetch user's existing unlocked medals from PostgreSQL
  const userMedalRows = await query<any>(
    `SELECT medal_id, is_unlocked, unlocked_at, metadata
     FROM popolive.user_medals
     WHERE user_id = $1`,
    [safeUuid]
  );
  const userMedalMap = new Map<string, any>();
  for (const row of userMedalRows) {
    userMedalMap.set(row.medal_id, row);
  }

  // 3. Fetch user profile and wallet stats for automated criteria checks
  const userRes = await query<any>(
    `SELECT id, is_adult_verified, is_face_verified, country
     FROM popolive.users
     WHERE id = $1 OR poppo_id = $2
     LIMIT 1`,
    [safeUuid, userId]
  );
  const user = userRes[0] || {};

  const walletRes = await query<any>(
    `SELECT coins, total_spent_coins, total_received_points
     FROM popolive.user_wallets
     WHERE user_id = $1 OR user_id = $2
     LIMIT 1`,
    [userId, safeUuid]
  );
  const wallet = walletRes[0] || {};
  const spent = Number(wallet.total_spent_coins || 0);
  const points = Number(wallet.total_received_points || 0);

  // Check VIP membership
  const vipActive = await getActiveVipMembership(userId);

  // Check automated achievement criteria
  const autoUnlocks: Record<string, boolean> = {
    med_01: points >= 1000,
    med_02: !user.country || user.country.toLowerCase() === 'pakistan' || user.country === 'PK',
    med_03: spent >= 100,
    med_04: points >= 500,
    med_05: false, // Battle wins criteria
    med_06: false, // Party hours criteria
    med_07: vipActive.isActive,
    med_08: Boolean(user.is_adult_verified || user.is_face_verified),
  };

  // Sync any newly qualified automated medals into PostgreSQL user_medals
  for (const [medalId, isQualified] of Object.entries(autoUnlocks)) {
    if (isQualified && !userMedalMap.has(medalId)) {
      try {
        const awarded = await awardMedalToUser({
          userId,
          medalId,
          metadata: { autoGranted: true, criteriaVerifiedAt: new Date().toISOString() },
        });
        userMedalMap.set(medalId, {
          medal_id: medalId,
          is_unlocked: true,
          unlocked_at: awarded.unlockedAt,
          metadata: { autoGranted: true },
        });
      } catch (err) {
        // Log non-fatal error on auto-sync
        console.warn(`Failed to auto-sync medal ${medalId} for user ${userId}:`, err);
      }
    }
  }

  // 4. Construct response joining catalog with user_medals
  return catalog.map((item) => {
    const userMedal = userMedalMap.get(item.id);
    const isUnlocked = Boolean(userMedal && userMedal.is_unlocked);
    const unlockedDate = userMedal?.unlocked_at
      ? new Date(userMedal.unlocked_at).toISOString().split('T')[0]
      : null;

    return {
      id: item.id,
      name: item.name,
      category: item.category,
      rarity: item.rarity,
      iconEmoji: item.iconEmoji,
      description: item.description,
      criteriaType: item.criteriaType,
      criteriaThreshold: item.criteriaThreshold,
      isUnlocked,
      unlockedDate,
      metadata: userMedal?.metadata || {},
    };
  });
}

/**
 * Returns public or owner-view medals for a specific user profile.
 * Respects user privacy preferences (hide_badge_on_profile).
 */
export async function getUserMedals(
  targetUserId: string,
  callerUserId?: string
): Promise<{
  userId: string;
  medals: MedalWallItem[];
  unlockedCount: number;
  total: number;
  isHiddenByPreferences: boolean;
}> {
  const safeUuid = toSafeUuid(targetUserId);
  const isOwner = callerUserId && (callerUserId === targetUserId || toSafeUuid(callerUserId) === safeUuid);

  // Check privacy preferences
  const prefRows = await query<any>(
    `SELECT hide_badge_on_profile FROM popolive.user_recognition_preferences
     WHERE user_id = $1 OR user_id = $2 LIMIT 1`,
    [targetUserId, safeUuid]
  );
  const isHidden = Boolean(prefRows[0]?.hide_badge_on_profile);

  // If caller is owner, return full medal wall with lock states
  if (isOwner) {
    const medals = await getMedalsMe(targetUserId);
    const unlockedCount = medals.filter((m) => m.isUnlocked).length;
    return {
      userId: targetUserId,
      medals,
      unlockedCount,
      total: medals.length,
      isHiddenByPreferences: false,
    };
  }

  // If hidden by user preferences for other viewers
  if (isHidden) {
    return {
      userId: targetUserId,
      medals: [],
      unlockedCount: 0,
      total: 0,
      isHiddenByPreferences: true,
    };
  }

  // For public viewer: return unlocked medals from PostgreSQL
  const catalog = await getMedalCatalog();
  const catalogMap = new Map<string, MedalCatalogItem>();
  for (const c of catalog) catalogMap.set(c.id, c);

  const unlockedRows = await query<any>(
    `SELECT medal_id, is_unlocked, unlocked_at, metadata
     FROM popolive.user_medals
     WHERE (user_id = $1 OR user_id = $2) AND is_unlocked = true
     ORDER BY unlocked_at DESC`,
    [safeUuid, targetUserId]
  );

  const publicMedals: MedalWallItem[] = unlockedRows
    .map((r) => {
      const cat = catalogMap.get(r.medal_id);
      if (!cat) return null;
      return {
        id: cat.id,
        name: cat.name,
        category: cat.category,
        rarity: cat.rarity,
        iconEmoji: cat.iconEmoji,
        description: cat.description,
        criteriaType: cat.criteriaType,
        criteriaThreshold: cat.criteriaThreshold,
        isUnlocked: true,
        unlockedDate: r.unlocked_at ? new Date(r.unlocked_at).toISOString().split('T')[0] : null,
        metadata: r.metadata || {},
      };
    })
    .filter(Boolean) as MedalWallItem[];

  return {
    userId: targetUserId,
    medals: publicMedals,
    unlockedCount: publicMedals.length,
    total: catalog.length,
    isHiddenByPreferences: false,
  };
}
