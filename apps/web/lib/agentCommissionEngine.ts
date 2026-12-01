/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F5: SECOND-LEVEL AGENT COMMISSION (PROMPT 2)
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F5)
 *
 * Responsibilities:
 *  1. L1 Agent & L2 Sub-Agent commission calculation from popolive.finance_rules.
 *  2. Integration with completed Coin Seller sales & Gift/Host earnings.
 *  3. Atomic ledger persistence in points_transactions ('agent_commission') & agent_earnings.
 *  4. Full level metadata (L1/L2, agent_id, sub_agent_id, host_id, source_tx_id).
 *  5. Idempotency & concurrency safety + non-destructive Reversal/Refund handling.
 * =============================================================================
 */

import crypto from 'crypto';
import { query, withTransaction } from '@/lib/db';
import { getAgentCommissionFinanceRules, AgencyHierarchyError } from '@/lib/agentHierarchy';
import { isAgentL2FeatureEnabled } from '@/lib/featureFlags';

export interface CommissionCreditResult {
  level: 'L1' | 'L2';
  agentUserId: string;
  pointsCredited: number;
  percentApplied: number;
  transactionId: string;
  isDuplicate: boolean;
}

export interface DistributeCommissionSummary {
  sourceTransactionId: string;
  sourceType: 'coin_sale' | 'gift_earning';
  commissionableBase: number;
  l1: CommissionCreditResult | null;
  l2: CommissionCreditResult | null;
}

/**
 * Helper to credit an individual L1 or L2 agent commission atomically inside a DB transaction.
 * Uses idempotency_key to guarantee zero duplicate credits under retries or concurrency.
 */
async function creditSingleAgentCommissionInTx(
  client: any,
  params: {
    level: 'L1' | 'L2';
    agentUserId: string;
    subAgentUserId: string | null;
    hostUserId: string | null;
    pointsAmount: number;
    percentApplied: number;
    commissionBase: number;
    sourceTransactionId: string;
    sourceType: 'coin_sale' | 'gift_earning';
    idempotencyKey: string;
    description: string;
  }
): Promise<CommissionCreditResult | null> {
  if (params.pointsAmount <= 0) {
    return null;
  }

  // 1. Idempotency check in points_transactions
  const existing = await client.query(
    `SELECT transaction_id, points_amount
     FROM popolive.points_transactions
     WHERE idempotency_key = $1
     LIMIT 1;`,
    [params.idempotencyKey]
  );

  if (existing.rows.length > 0) {
    return {
      level: params.level,
      agentUserId: params.agentUserId,
      pointsCredited: parseInt(String(existing.rows[0].points_amount), 10),
      percentApplied: params.percentApplied,
      transactionId: existing.rows[0].transaction_id,
      isDuplicate: true,
    };
  }

  // 2. Ensure agent wallet exists & lock it
  await client.query(
    `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points)
     VALUES ($1, 0, 0, 0, 0)
     ON CONFLICT (user_id) DO NOTHING;`,
    [params.agentUserId]
  );

  const walletRes = await client.query(
    `SELECT wallet_id, diamond_points FROM popolive.user_wallets WHERE user_id = $1 FOR UPDATE;`,
    [params.agentUserId]
  );
  const wallet = walletRes.rows[0];
  const prevPts = parseInt(String(wallet?.diamond_points || '0'), 10);
  const newPts = prevPts + params.pointsAmount;

  // 3. Upsert & lock popolive.agent_earnings
  await client.query(
    `INSERT INTO popolive.agent_earnings (
       agent_user_id, total_earnings_points, available_balance_points, confirmed_commissions_points
     ) VALUES ($1, $2, $2, $2)
     ON CONFLICT (agent_user_id) DO UPDATE SET
       total_earnings_points = popolive.agent_earnings.total_earnings_points + $2,
       available_balance_points = popolive.agent_earnings.available_balance_points + $2,
       confirmed_commissions_points = popolive.agent_earnings.confirmed_commissions_points + $2,
       updated_at = NOW();`,
    [params.agentUserId, params.pointsAmount]
  );

  // 4. Record immutable 'agent_commission' row in points_transactions with full metadata
  const txId = `PT_COMM_${params.level}_${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
  const metadata = {
    commission_level: params.level,
    agent_id: params.level === 'L1' ? params.agentUserId : null,
    sub_agent_id: params.subAgentUserId,
    host_id: params.hostUserId,
    source_transaction_id: params.sourceTransactionId,
    source_type: params.sourceType,
    commission_base: params.commissionBase,
    commission_amount: params.pointsAmount,
    commission_percentage: params.percentApplied,
    settlement_status: 'completed',
  };

  await client.query(
    `INSERT INTO popolive.points_transactions (
       transaction_id, wallet_id, host_user_id, transaction_type, direction,
       points_amount, source_gift_coins, share_percentage_applied, gift_source,
       sender_id, previous_balance, new_balance, status, reference_id,
       idempotency_key, description, metadata, created_by
     ) VALUES (
       $1, $2, $3, 'agent_commission', 'credit',
       $4, $5, $6, $7,
       $8, $9, $10, 'completed', $11,
       $12, $13, $14::jsonb, 'agent_commission_engine'
     );`,
    [
      txId,
      wallet.wallet_id,
      params.agentUserId,
      params.pointsAmount,
      params.commissionBase,
      params.percentApplied,
      params.sourceType,
      params.hostUserId || params.subAgentUserId || params.agentUserId,
      prevPts,
      newPts,
      params.sourceTransactionId,
      params.idempotencyKey,
      params.description,
      JSON.stringify(metadata),
    ]
  );

  return {
    level: params.level,
    agentUserId: params.agentUserId,
    pointsCredited: params.pointsAmount,
    percentApplied: params.percentApplied,
    transactionId: txId,
    isDuplicate: false,
  };
}

/**
 * Distributes L1 and L2 commissions for a confirmed Coin Seller sale.
 * Commissionable base: fiatAmount converted to points at 1,000 pts per $1 USD (matching agentFinancials.ts).
 */
export async function processCoinSellerL1L2Commissions(params: {
  saleReference: string;
  includeL2Override?: boolean;
}): Promise<DistributeCommissionSummary> {
  const allowL2 = params.includeL2Override ?? isAgentL2FeatureEnabled();

  return await withTransaction(async (client) => {
    // 1. Verify source coin_seller_sales record is completed
    const saleRes = await client.query(
      `SELECT * FROM popolive.coin_seller_sales WHERE sale_reference = $1 FOR UPDATE;`,
      [params.saleReference]
    );
    if (saleRes.rows.length === 0) {
      throw new AgencyHierarchyError(`Coin sale ${params.saleReference} not found.`, 'SALE_NOT_FOUND', 404);
    }
    const sale = saleRes.rows[0];
    if (sale.status !== 'completed') {
      throw new AgencyHierarchyError(
        `Cannot award commission for non-completed coin sale (status: '${sale.status}').`,
        'INVALID_SOURCE_STATUS',
        409
      );
    }

    // 2. Read authoritative L1/L2 percentages from finance_rules
    const rules = await getAgentCommissionFinanceRules(client);
    const fiatAmount = parseFloat(String(sale.fiat_amount || '0'));
    const basePoints = Math.round(fiatAmount * 1000); // 1,000 pts per $1 USD

    // 3. Resolve seller's agent hierarchy
    const sellerProfRes = await client.query(
      `SELECT * FROM popolive.agent_profiles WHERE user_id = $1 LIMIT 1;`,
      [sale.seller_user_id]
    );
    if (sellerProfRes.rows.length === 0 || sellerProfRes.rows[0].status !== 'active') {
      return {
        sourceTransactionId: params.saleReference,
        sourceType: 'coin_sale',
        commissionableBase: basePoints,
        l1: null,
        l2: null,
      };
    }
    const sellerProf = sellerProfRes.rows[0];

    let l1Result: CommissionCreditResult | null = null;
    let l2Result: CommissionCreditResult | null = null;

    if (sellerProf.agent_level === 2 && sellerProf.parent_agent_user_id) {
      // Seller is an L2 Sub-Agent -> credit L2 to seller, L1 to parent agent
      if (allowL2) {
        const l2Pts = Math.round((basePoints * rules.agentL2Percent) / 100);
        l2Result = await creditSingleAgentCommissionInTx(client, {
          level: 'L2',
          agentUserId: sellerProf.user_id,
          subAgentUserId: sellerProf.user_id,
          hostUserId: null,
          pointsAmount: l2Pts,
          percentApplied: rules.agentL2Percent,
          commissionBase: basePoints,
          sourceTransactionId: params.saleReference,
          sourceType: 'coin_sale',
          idempotencyKey: `${params.saleReference}_comm_L2`,
          description: `L2 Sub-Agent Commission (${rules.agentL2Percent}%) on coin sale ${params.saleReference}`,
        });
      }

      const parentRes = await client.query(
        `SELECT user_id, status, agent_level FROM popolive.agent_profiles WHERE user_id = $1 LIMIT 1;`,
        [sellerProf.parent_agent_user_id]
      );
      if (parentRes.rows.length > 0 && parentRes.rows[0].status === 'active' && parentRes.rows[0].agent_level === 1) {
        const l1Pts = Math.round((basePoints * rules.agentL1Percent) / 100);
        l1Result = await creditSingleAgentCommissionInTx(client, {
          level: 'L1',
          agentUserId: parentRes.rows[0].user_id,
          subAgentUserId: sellerProf.user_id,
          hostUserId: null,
          pointsAmount: l1Pts,
          percentApplied: rules.agentL1Percent,
          commissionBase: basePoints,
          sourceTransactionId: params.saleReference,
          sourceType: 'coin_sale',
          idempotencyKey: `${params.saleReference}_comm_L1`,
          description: `L1 Agent Commission (${rules.agentL1Percent}%) on sub-agent coin sale ${params.saleReference}`,
        });
      }
    } else if (sellerProf.agent_level === 1) {
      // Seller is an L1 Agent -> credit L1 to seller
      const l1Pts = Math.round((basePoints * rules.agentL1Percent) / 100);
      l1Result = await creditSingleAgentCommissionInTx(client, {
        level: 'L1',
        agentUserId: sellerProf.user_id,
        subAgentUserId: null,
        hostUserId: null,
        pointsAmount: l1Pts,
        percentApplied: rules.agentL1Percent,
        commissionBase: basePoints,
        sourceTransactionId: params.saleReference,
        sourceType: 'coin_sale',
        idempotencyKey: `${params.saleReference}_comm_L1`,
        description: `L1 Agent Commission (${rules.agentL1Percent}%) on coin sale ${params.saleReference}`,
      });
    }

    return {
      sourceTransactionId: params.saleReference,
      sourceType: 'coin_sale',
      commissionableBase: basePoints,
      l1: l1Result,
      l2: l2Result,
    };
  });
}

/**
 * Distributes L1 and L2 commissions for an eligible Gift/Host earning.
 * Preserves 100% of the host's existing 70% points share (never deducts from host).
 * Commissionable base: hostPointsEarned from the completed points_transactions record.
 */
export async function processGiftHostL1L2Commissions(params: {
  sourceTransactionId: string;
  includeL2Override?: boolean;
}): Promise<DistributeCommissionSummary> {
  const allowL2 = params.includeL2Override ?? isAgentL2FeatureEnabled();

  return await withTransaction(async (client) => {
    // 1. Verify source host earning in points_transactions
    const txRes = await client.query(
      `SELECT * FROM popolive.points_transactions WHERE transaction_id = $1 FOR UPDATE;`,
      [params.sourceTransactionId]
    );
    if (txRes.rows.length === 0) {
      throw new AgencyHierarchyError(
        `Source host earning transaction ${params.sourceTransactionId} not found.`,
        'SOURCE_TX_NOT_FOUND',
        404
      );
    }
    const srcTx = txRes.rows[0];
    if (srcTx.status !== 'completed' || srcTx.direction !== 'credit') {
      throw new AgencyHierarchyError(
        `Cannot calculate commission on non-completed or non-credit host earning (status: '${srcTx.status}').`,
        'INVALID_SOURCE_STATUS',
        409
      );
    }

    const hostUserId = srcTx.host_user_id;
    const hostPointsEarned = parseInt(String(srcTx.points_amount || '0'), 10);

    // 2. Read authoritative L1/L2 percentages from finance_rules
    const rules = await getAgentCommissionFinanceRules(client);

    // 3. Resolve host's active agency hierarchy
    const memRes = await client.query(
      `SELECT * FROM popolive.agency_members
       WHERE host_user_id = $1 AND status = 'active' AND relationship_status = 'active'
       LIMIT 1;`,
      [hostUserId]
    );
    if (memRes.rows.length === 0 || !memRes.rows[0].assigned_agent_user_id) {
      return {
        sourceTransactionId: params.sourceTransactionId,
        sourceType: 'gift_earning',
        commissionableBase: hostPointsEarned,
        l1: null,
        l2: null,
      };
    }
    const member = memRes.rows[0];

    const agentRes = await client.query(
      `SELECT * FROM popolive.agent_profiles WHERE user_id = $1 LIMIT 1;`,
      [member.assigned_agent_user_id]
    );
    if (agentRes.rows.length === 0 || agentRes.rows[0].status !== 'active') {
      return {
        sourceTransactionId: params.sourceTransactionId,
        sourceType: 'gift_earning',
        commissionableBase: hostPointsEarned,
        l1: null,
        l2: null,
      };
    }
    const assignedAgent = agentRes.rows[0];

    let l1Result: CommissionCreditResult | null = null;
    let l2Result: CommissionCreditResult | null = null;

    if (assignedAgent.agent_level === 2 && assignedAgent.parent_agent_user_id) {
      // Host is under an L2 Sub-Agent
      if (allowL2) {
        const l2Pts = Math.floor((hostPointsEarned * rules.agentL2Percent) / 100);
        l2Result = await creditSingleAgentCommissionInTx(client, {
          level: 'L2',
          agentUserId: assignedAgent.user_id,
          subAgentUserId: assignedAgent.user_id,
          hostUserId,
          pointsAmount: l2Pts,
          percentApplied: rules.agentL2Percent,
          commissionBase: hostPointsEarned,
          sourceTransactionId: params.sourceTransactionId,
          sourceType: 'gift_earning',
          idempotencyKey: `${params.sourceTransactionId}_comm_L2`,
          description: `L2 Sub-Agent Commission (${rules.agentL2Percent}%) on host earning ${params.sourceTransactionId}`,
        });
      }

      const l1Res = await client.query(
        `SELECT user_id, status, agent_level FROM popolive.agent_profiles WHERE user_id = $1 LIMIT 1;`,
        [assignedAgent.parent_agent_user_id]
      );
      if (l1Res.rows.length > 0 && l1Res.rows[0].status === 'active' && l1Res.rows[0].agent_level === 1) {
        const l1Pts = Math.floor((hostPointsEarned * rules.agentL1Percent) / 100);
        l1Result = await creditSingleAgentCommissionInTx(client, {
          level: 'L1',
          agentUserId: l1Res.rows[0].user_id,
          subAgentUserId: assignedAgent.user_id,
          hostUserId,
          pointsAmount: l1Pts,
          percentApplied: rules.agentL1Percent,
          commissionBase: hostPointsEarned,
          sourceTransactionId: params.sourceTransactionId,
          sourceType: 'gift_earning',
          idempotencyKey: `${params.sourceTransactionId}_comm_L1`,
          description: `L1 Agent Commission (${rules.agentL1Percent}%) on host earning ${params.sourceTransactionId}`,
        });
      }
    } else if (assignedAgent.agent_level === 1) {
      // Host is directly under an L1 Agent
      const l1Pts = Math.floor((hostPointsEarned * rules.agentL1Percent) / 100);
      l1Result = await creditSingleAgentCommissionInTx(client, {
        level: 'L1',
        agentUserId: assignedAgent.user_id,
        subAgentUserId: null,
        hostUserId,
        pointsAmount: l1Pts,
        percentApplied: rules.agentL1Percent,
        commissionBase: hostPointsEarned,
        sourceTransactionId: params.sourceTransactionId,
        sourceType: 'gift_earning',
        idempotencyKey: `${params.sourceTransactionId}_comm_L1`,
        description: `L1 Agent Commission (${rules.agentL1Percent}%) on host earning ${params.sourceTransactionId}`,
      });
    }

    return {
      sourceTransactionId: params.sourceTransactionId,
      sourceType: 'gift_earning',
      commissionableBase: hostPointsEarned,
      l1: l1Result,
      l2: l2Result,
    };
  });
}

/**
 * Reverses previously credited L1/L2 commissions when a source transaction is refunded or reversed.
 * Preserves historical ledger rows intact and writes immutable 'reversal' debit entries.
 */
export async function reverseAgentCommissions(params: {
  sourceTransactionId: string;
  reason: string;
  actorId?: string;
}): Promise<{ reversedCount: number; reversedPointsTotal: number }> {
  return await withTransaction(async (client) => {
    const commRows = (
      await client.query(
        `SELECT * FROM popolive.points_transactions
         WHERE reference_id = $1
           AND transaction_type = 'agent_commission'
           AND direction = 'credit'
           AND status = 'completed'
         FOR UPDATE;`,
        [params.sourceTransactionId]
      )
    ).rows;

    let reversedCount = 0;
    let reversedPointsTotal = 0;

    for (const row of commRows) {
      const revIdemKey = `${row.transaction_id}_reversal`;
      const existingRev = await client.query(
        `SELECT id FROM popolive.points_transactions WHERE idempotency_key = $1 LIMIT 1;`,
        [revIdemKey]
      );
      if (existingRev.rows.length > 0) continue;

      const pts = parseInt(String(row.points_amount), 10);

      // Deduct safely from agent_earnings (clamped at 0 to prevent negative balance)
      await client.query(
        `UPDATE popolive.agent_earnings
         SET available_balance_points = GREATEST(0, available_balance_points - $1),
             confirmed_commissions_points = GREATEST(0, confirmed_commissions_points - $1),
             updated_at = NOW()
         WHERE agent_user_id = $2;`,
        [pts, row.host_user_id]
      );

      // Mark original row status = 'reversed' without deleting it
      await client.query(
        `UPDATE popolive.points_transactions SET status = 'reversed', updated_at = NOW() WHERE id = $1;`,
        [row.id]
      );

      // Record immutable reversal ledger entry
      const revTxId = `PT_REV_${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
      await client.query(
        `INSERT INTO popolive.points_transactions (
           transaction_id, wallet_id, host_user_id, transaction_type, direction,
           points_amount, source_gift_coins, share_percentage_applied, gift_source,
           previous_balance, new_balance, status, reference_id, related_tx_id,
           idempotency_key, description, created_by
         ) VALUES (
           $1, $2, $3, 'reversal', 'debit',
           $4, $5, $6, $7,
           $8, $9, 'completed', $10, $11,
           $12, $13, $14
         );`,
        [
          revTxId,
          row.wallet_id,
          row.host_user_id,
          pts,
          row.source_gift_coins,
          row.share_percentage_applied,
          row.gift_source,
          parseInt(String(row.new_balance), 10),
          Math.max(0, parseInt(String(row.new_balance), 10) - pts),
          params.sourceTransactionId,
          row.transaction_id,
          revIdemKey,
          `Reversal of agent commission ${row.transaction_id}: ${params.reason}`,
          params.actorId || 'system',
        ]
      );

      reversedCount++;
      reversedPointsTotal += pts;
    }

    return { reversedCount, reversedPointsTotal };
  });
}

/**
 * F5 Prompt 3: Builder Center & Agent Earnings Breakdown.
 * Separates Normal Builder Earnings, L1 Commission, and L2 Commission with zero double counting.
 */
export async function getAgentAndBuilderEarningsBreakdown(
  userId: string,
  options: { includeL2Override?: boolean } = {}
): Promise<{
  normalBuilderEarningsPoints: number;
  l1AgentCommissionPoints: number;
  l2AgentCommissionPoints: number;
  totalCommissionPoints: number;
  totalEligibleEarningsPoints: number;
  pendingEarningsPoints: number;
  settledEarningsPoints: number;
  withdrawnPoints: number;
  l2Enabled: boolean;
}> {
  const l2Enabled = options.includeL2Override ?? isAgentL2FeatureEnabled();

  // 1. Direct Builder/Host earnings (strictly excluding agent_commission)
  const directRows = await query(
    `SELECT COALESCE(SUM(points_amount), 0) AS total
     FROM popolive.points_transactions
     WHERE host_user_id = $1
       AND direction = 'credit'
       AND status = 'completed'
       AND transaction_type IN ('gift_earned', 'pk_gift_earned', 'video_call_earning', 'lucky_gift_earned');`,
    [userId]
  );
  const normalBuilderEarningsPoints = parseInt(String(directRows[0]?.total || '0'), 10);

  // 2. L1 & L2 Agent Commissions
  const commRows = await query(
    `SELECT
       COALESCE(SUM(CASE WHEN COALESCE(metadata->>'commission_level', 'L1') = 'L1' THEN points_amount ELSE 0 END), 0) AS l1_total,
       COALESCE(SUM(CASE WHEN metadata->>'commission_level' = 'L2' THEN points_amount ELSE 0 END), 0) AS l2_total
     FROM popolive.points_transactions
     WHERE host_user_id = $1
       AND transaction_type = 'agent_commission'
       AND direction = 'credit'
       AND status = 'completed';`,
    [userId]
  );
  const l1AgentCommissionPoints = parseInt(String(commRows[0]?.l1_total || '0'), 10);
  const rawL2 = parseInt(String(commRows[0]?.l2_total || '0'), 10);
  const l2AgentCommissionPoints = l2Enabled ? rawL2 : 0;

  // 3. Authoritative Agent Earnings Balances (Pending vs Settled)
  const aeRows = await query(
    `SELECT available_balance_points, pending_balance_points, withdrawn_points
     FROM popolive.agent_earnings
     WHERE agent_user_id = $1
     LIMIT 1;`,
    [userId]
  );
  const settledEarningsPoints = parseInt(String(aeRows[0]?.available_balance_points || '0'), 10);
  const pendingEarningsPoints = parseInt(String(aeRows[0]?.pending_balance_points || '0'), 10);
  const withdrawnPoints = parseInt(String(aeRows[0]?.withdrawn_points || '0'), 10);

  const totalCommissionPoints = l1AgentCommissionPoints + l2AgentCommissionPoints;
  const totalEligibleEarningsPoints = normalBuilderEarningsPoints + totalCommissionPoints;

  return {
    normalBuilderEarningsPoints,
    l1AgentCommissionPoints,
    l2AgentCommissionPoints,
    totalCommissionPoints,
    totalEligibleEarningsPoints,
    pendingEarningsPoints,
    settledEarningsPoints,
    withdrawnPoints,
    l2Enabled,
  };
}

/**
 * F5 Prompt 3: Paginated Agent Commission Ledger with Date Range & Level Filters.
 */
export async function getAgentCommissionLedger(
  userId: string,
  filters: {
    level?: 'L1' | 'L2';
    sourceType?: 'coin_sale' | 'gift_earning';
    fromDate?: string;
    toDate?: string;
    limit?: number;
    offset?: number;
    includeL2Override?: boolean;
  } = {}
): Promise<{ items: any[]; total: number }> {
  const l2Enabled = filters.includeL2Override ?? isAgentL2FeatureEnabled();
  const conditions: string[] = [
    `host_user_id = $1`,
    `transaction_type = 'agent_commission'`,
  ];
  const params: any[] = [userId];

  if (!l2Enabled) {
    conditions.push(`COALESCE(metadata->>'commission_level', 'L1') = 'L1'`);
  } else if (filters.level) {
    params.push(filters.level);
    conditions.push(`COALESCE(metadata->>'commission_level', 'L1') = $${params.length}`);
  }

  if (filters.sourceType) {
    params.push(filters.sourceType);
    conditions.push(`metadata->>'source_type' = $${params.length}`);
  }
  if (filters.fromDate) {
    params.push(filters.fromDate);
    conditions.push(`created_at >= $${params.length}::timestamptz`);
  }
  if (filters.toDate) {
    params.push(filters.toDate);
    conditions.push(`created_at <= $${params.length}::timestamptz`);
  }

  const where = conditions.join(' AND ');
  const countRes = await query(`SELECT COUNT(*) AS total FROM popolive.points_transactions WHERE ${where};`, params);
  const total = parseInt(String(countRes[0]?.total || '0'), 10);

  const limit = Math.min(100, Math.max(1, filters.limit || 25));
  const offset = Math.max(0, filters.offset || 0);
  params.push(limit, offset);

  const rows = await query(
    `SELECT transaction_id, points_amount, source_gift_coins, share_percentage_applied,
            gift_source, status, reference_id, description, metadata, created_at
     FROM popolive.points_transactions
     WHERE ${where}
     ORDER BY created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length};`,
    params
  );

  return {
    items: rows.map((r) => ({
      transactionId: r.transaction_id,
      commissionLevel: r.metadata?.commission_level || 'L1',
      agentId: r.metadata?.agent_id || userId,
      subAgentId: r.metadata?.sub_agent_id || null,
      hostId: r.metadata?.host_id || null,
      sourceTransactionId: r.reference_id,
      sourceType: r.metadata?.source_type || r.gift_source,
      commissionAmount: parseInt(String(r.points_amount), 10),
      commissionPercent: parseFloat(String(r.share_percentage_applied)),
      settlementStatus: r.status,
      description: r.description,
      createdAt: new Date(r.created_at).toISOString(),
    })),
    total,
  };
}

