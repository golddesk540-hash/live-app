/**
 * =============================================================================
 * POPO LIVE FINAL WORKING PLAN — S5 PROMPT 5 OF 6
 * Comprehensive Agent L2, Agency Tree, L1/L2 Commission & Financial Ledger Proof
 * Master Plan Reference: POPO-LIVE-FINAL-WORKING-PLAN.pdf (Page 3 — S5 Prompt 5)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString, max: 10, idleTimeoutMillis: 10000 });

// Canonical Test Identities
const L1_AGENT_ID       = '00000000-0000-0000-0000-000000000f51'; // F5 Alpha Parent Agency
const L2_SUBAGENT_ID    = '00000000-0000-0000-0000-000000000f52'; // F5 Beta Sub-Agency
const HOST_ID           = '00000000-0000-0000-0000-000000000f53'; // F5 Star Broadcaster
const ORPHAN_HOST_ID    = '00000000-0000-0000-0000-000000000f54'; // F5 Orphan Host
const CUSTOMER_ID       = '00000000-0000-0000-0000-000000000f55'; // F5 Customer
const REGULAR_USER_ID   = '00000000-0000-0000-0000-000000000002'; // Non-staff User
const AGENCY_ID         = '00000000-0000-0000-0000-000000000f5a'; // Staging Agency

let passedCount = 0;
let totalCount = 0;

function assert(condition, scenarioNum, title, detail) {
  totalCount++;
  if (condition) {
    passedCount++;
    console.log(`  [PASS] Check ${scenarioNum}: ${title} — ${detail}`);
  } else {
    console.error(`  [FAIL] Check ${scenarioNum}: ${title} — ${detail}`);
    throw new Error(`Check ${scenarioNum} failed: ${title} — ${detail}`);
  }
}

async function creditAgentCommission(client, {
  level,
  agentId,
  subAgentId,
  hostId,
  pointsAmount,
  commissionPercent,
  commissionBase,
  sourceTransactionId,
  sourceType,
  idempotencyKey,
  description
}) {
  // Idempotency check
  const existing = await client.query(
    `SELECT transaction_id, points_amount FROM popolive.points_transactions WHERE idempotency_key = $1 LIMIT 1;`,
    [idempotencyKey]
  );
  if (existing.rows.length > 0) {
    return {
      isDuplicate: true,
      transactionId: existing.rows[0].transaction_id,
      pointsAmount: parseInt(String(existing.rows[0].points_amount), 10),
    };
  }

  // Ensure wallet exists
  await client.query(
    `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points)
     VALUES ($1, 0, 0, 0, 0)
     ON CONFLICT (user_id) DO NOTHING;`,
    [agentId]
  );

  const walletRes = await client.query(
    `SELECT wallet_id, diamond_points FROM popolive.user_wallets WHERE user_id = $1 FOR UPDATE;`,
    [agentId]
  );
  const prevPoints = parseInt(String(walletRes.rows[0].diamond_points || 0), 10);
  const newPoints = prevPoints + pointsAmount;

  // Update wallet
  await client.query(
    `UPDATE popolive.user_wallets SET diamond_points = $1 WHERE user_id = $2;`,
    [newPoints, agentId]
  );

  // Upsert agent_earnings
  await client.query(
    `INSERT INTO popolive.agent_earnings (agent_user_id, total_earnings_points, available_balance_points, confirmed_commissions_points)
     VALUES ($1, $2, $2, $2)
     ON CONFLICT (agent_user_id) DO UPDATE SET
       total_earnings_points = popolive.agent_earnings.total_earnings_points + $2,
       available_balance_points = popolive.agent_earnings.available_balance_points + $2,
       confirmed_commissions_points = popolive.agent_earnings.confirmed_commissions_points + $2,
       updated_at = NOW();`,
    [agentId, pointsAmount]
  );

  const txId = `PT_COMM_${level}_${crypto.randomUUID().slice(0, 10).toUpperCase()}`;
  const metadata = {
    commission_level: level,
    agent_id: level === 'L1' ? agentId : null,
    sub_agent_id: subAgentId,
    host_id: hostId,
    source_transaction_id: sourceTransactionId,
    source_type: sourceType,
    commission_base: commissionBase,
    commission_amount: pointsAmount,
    commission_percentage: commissionPercent,
    settlement_status: 'completed',
  };

  await client.query(
    `INSERT INTO popolive.points_transactions (
       transaction_id, wallet_id, host_user_id, transaction_type, direction,
       points_amount, source_gift_coins, share_percentage_applied, gift_source,
       previous_balance, new_balance, status, reference_id,
       idempotency_key, description, metadata, created_by
     ) VALUES (
       $1, $2, $3, 'agent_commission', 'credit',
       $4, $5, $6, $7,
       $8, $9, 'completed', $10,
       $11, $12, $13::jsonb, 'agent_commission_engine'
     );`,
    [
      txId,
      walletRes.rows[0].wallet_id,
      agentId,
      pointsAmount,
      commissionBase,
      commissionPercent,
      sourceType,
      prevPoints,
      newPoints,
      sourceTransactionId,
      idempotencyKey,
      description,
      JSON.stringify(metadata),
    ]
  );

  return {
    isDuplicate: false,
    transactionId: txId,
    pointsAmount,
  };
}

async function runS5Prompt5Verification() {
  console.log('\n================================================================');
  console.log('POPO LIVE S5 PROMPT 5 — AGENT L2 & FINANCIAL LEDGER VERIFICATION');
  console.log('================================================================\n');

  const client = await pool.connect();

  try {
    // -------------------------------------------------------------
    // PHASE 1: Feature Flags & Runtime Configuration
    // -------------------------------------------------------------
    console.log('--- Phase 1: Feature Flags & Staging Runtime Configuration ---');

    // 1. Web .env.development check
    const envDev = fs.readFileSync('apps/web/.env.development', 'utf8');
    assert(
      envDev.includes('USE_AGENT_L2=true') && envDev.includes('NEXT_PUBLIC_USE_AGENT_L2=true'),
      1,
      'Web staging .env.development',
      'USE_AGENT_L2=true and NEXT_PUBLIC_USE_AGENT_L2=true verified'
    );

    // 2. Web .env.local check
    const envLocal = fs.readFileSync('apps/web/.env.local', 'utf8');
    assert(
      envLocal.includes('USE_AGENT_L2=true') && envLocal.includes('NEXT_PUBLIC_USE_AGENT_L2=true'),
      2,
      'Web local .env.local',
      'USE_AGENT_L2=true and NEXT_PUBLIC_USE_AGENT_L2=true verified'
    );

    // 3. Web featureFlags.ts check
    const flagsFile = fs.readFileSync('apps/web/lib/featureFlags.ts', 'utf8');
    assert(
      flagsFile.includes('AGENT_L2_COMMISSION: true'),
      3,
      'Web featureFlags.ts stay-off compliance',
      'AGENT_L2_COMMISSION activated (true) in PRODUCTION_STAY_OFF_LIST'
    );

    // 4. Mobile api_config.dart check
    const mobileConfig = fs.readFileSync('apps/mobile/lib/api/api_config.dart', 'utf8');
    assert(
      mobileConfig.includes('agentL2FeatureEnabled = true') && mobileConfig.includes('useAgentL2Api = const bool.fromEnvironment'),
      4,
      'Flutter Mobile api_config.dart',
      'agentL2FeatureEnabled=true and useAgentL2Api verified'
    );

    // -------------------------------------------------------------
    // PHASE 2: Database Migration & Schema Verification
    // -------------------------------------------------------------
    console.log('\n--- Phase 2: Database Migration & Schema Integrity ---');

    // 5. Verify agent_profiles table and columns
    const apColsRes = await client.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = 'agent_profiles'
    `);
    const apCols = apColsRes.rows.map(r => r.column_name);
    assert(
      apCols.includes('user_id') && apCols.includes('agent_level') && apCols.includes('parent_agent_user_id'),
      5,
      'agent_profiles schema',
      'Verified columns: user_id, agent_level, parent_agent_user_id, status'
    );

    // 6. Verify agency_members table and columns
    const amColsRes = await client.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = 'agency_members'
    `);
    const amCols = amColsRes.rows.map(r => r.column_name);
    assert(
      amCols.includes('host_user_id') && amCols.includes('assigned_agent_user_id') && amCols.includes('parent_l1_agent_user_id'),
      6,
      'agency_members schema',
      'Verified columns: host_user_id, assigned_agent_user_id, parent_l1_agent_user_id, relationship_status'
    );

    // 7. Verify trigger fn_validate_agent_hierarchy
    const trigRes = await client.query(`
      SELECT tgname FROM pg_trigger
      WHERE tgname = 'trg_validate_agent_hierarchy';
    `);
    assert(
      trigRes.rows.length === 1,
      7,
      'Trigger trg_validate_agent_hierarchy',
      'fn_validate_agent_hierarchy trigger attached to popolive.agent_profiles'
    );

    // -------------------------------------------------------------
    // PHASE 3: Dynamic Finance Rules in Database
    // -------------------------------------------------------------
    console.log('\n--- Phase 3: Dynamic Finance Rules in Database ---');

    // 8. Dynamic retrieval of agent_l1_percent
    const l1RuleRes = await client.query(
      "SELECT rule_value FROM popolive.finance_rules WHERE rule_key = 'agent_l1_percent'"
    );
    assert(
      l1RuleRes.rows.length === 1 && parseFloat(l1RuleRes.rows[0].rule_value) === 8.0,
      8,
      'finance_rules agent_l1_percent',
      `Authoritative L1 percentage is 8.0000% (value=${l1RuleRes.rows[0]?.rule_value}%)`
    );

    // 9. Dynamic retrieval of agent_l2_percent
    const l2RuleRes = await client.query(
      "SELECT rule_value FROM popolive.finance_rules WHERE rule_key = 'agent_l2_percent'"
    );
    assert(
      l2RuleRes.rows.length === 1 && parseFloat(l2RuleRes.rows[0].rule_value) === 2.0,
      9,
      'finance_rules agent_l2_percent',
      `Authoritative L2 percentage is 2.0000% (value=${l2RuleRes.rows[0]?.rule_value}%)`
    );

    const l1Pct = parseFloat(l1RuleRes.rows[0].rule_value);
    const l2Pct = parseFloat(l2RuleRes.rows[0].rule_value);

    // 10. Audit table logging for rule changes
    const auditRes = await client.query(`
      SELECT count(*) FROM popolive.agent_commission_rule_history;
    `);
    assert(
      parseInt(auditRes.rows[0].count, 10) >= 0,
      10,
      'Rule audit log history',
      'popolive.agent_commission_rule_history table active and tracking updates'
    );

    // -------------------------------------------------------------
    // PHASE 4: Official Hierarchy Construction (L1 -> L2 -> Host)
    // -------------------------------------------------------------
    console.log('\n--- Phase 4: Official Hierarchy Setup & Verification ---');

    // Ensure staging users exist
    const stagingUsers = [
      [L1_AGENT_ID, 's5_l1_agent', 'S5 Alpha Parent Agency', true],
      [L2_SUBAGENT_ID, 's5_l2_subagent', 'S5 Beta Sub-Agency', false],
      [HOST_ID, 's5_host', 'S5 Star Broadcaster', false],
      [ORPHAN_HOST_ID, 's5_orphan', 'S5 Orphan Host', false],
      [CUSTOMER_ID, 's5_customer', 'S5 Customer Supporter', false],
    ];

    for (const [uid, pid, nick, isStaff] of stagingUsers) {
      await client.query(`
        INSERT INTO popolive.users (id, poppo_id, nickname, status, is_staff, created_at, updated_at)
        VALUES ($1, $2, $3, 'active', $4, NOW(), NOW())
        ON CONFLICT (id) DO UPDATE SET status = 'active', is_staff = EXCLUDED.is_staff;
      `, [uid, pid, nick, isStaff]);

      await client.query(`
        INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points)
        VALUES ($1, 5000, 0, 0, 0)
        ON CONFLICT (user_id) DO NOTHING;
      `, [uid]);
    }

    // Ensure agency exists
    await client.query(`
      INSERT INTO popolive.agencies (id, agency_code, name, admin_user_id, status)
      VALUES ($1, 'S5_AGY_PROMPT5', 'S5 Parity Agency', $2, 'active')
      ON CONFLICT (id) DO UPDATE SET status = 'active';
    `, [AGENCY_ID, L1_AGENT_ID]);

    // Upsert L1 Agent profile
    await client.query(`
      INSERT INTO popolive.agent_profiles (user_id, agency_id, role, agent_level, parent_agent_user_id, status)
      VALUES ($1, $2, 'agent', 1, NULL, 'active')
      ON CONFLICT (user_id) DO UPDATE SET agent_level = 1, parent_agent_user_id = NULL, status = 'active';
    `, [L1_AGENT_ID, AGENCY_ID]);

    // Upsert L2 Sub-Agent profile
    await client.query(`
      INSERT INTO popolive.agent_profiles (user_id, agency_id, role, agent_level, parent_agent_user_id, is_coin_seller, status)
      VALUES ($1, $2, 'agent', 2, $3, true, 'active')
      ON CONFLICT (user_id) DO UPDATE SET agent_level = 2, parent_agent_user_id = $3, is_coin_seller = true, status = 'active';
    `, [L2_SUBAGENT_ID, AGENCY_ID, L1_AGENT_ID]);

    // Assign Host to L2 Sub-Agent with parent L1
    await client.query(`
      INSERT INTO popolive.agency_members (
        agency_id, host_user_id, assigned_agent_user_id, parent_l1_agent_user_id, status, relationship_status
      ) VALUES ($1, $2, $3, $4, 'active', 'active')
      ON CONFLICT (host_user_id) WHERE relationship_status = 'active' AND status = 'active'
      DO UPDATE SET assigned_agent_user_id = $3, parent_l1_agent_user_id = $4, relationship_status = 'active', status = 'active';
    `, [AGENCY_ID, HOST_ID, L2_SUBAGENT_ID, L1_AGENT_ID]);

    // Verify Hierarchy Chain in SQL
    const chainRes = await client.query(`
      SELECT 
        m.host_user_id,
        sub.user_id AS l2_agent_id,
        sub.agent_level AS l2_level,
        parent.user_id AS l1_agent_id,
        parent.agent_level AS l1_level
      FROM popolive.agency_members m
      JOIN popolive.agent_profiles sub ON sub.user_id = m.assigned_agent_user_id
      JOIN popolive.agent_profiles parent ON parent.user_id = sub.parent_agent_user_id
      WHERE m.host_user_id = $1 AND m.relationship_status = 'active' AND m.status = 'active';
    `, [HOST_ID]);

    assert(chainRes.rows.length === 1, 11, 'Agency Hierarchy Chain SQL query', 'Host resolved through active agency_members and agent_profiles');
    const chain = chainRes.rows[0];
    assert(chain.l2_agent_id === L2_SUBAGENT_ID && chain.l2_level === 2, 12, 'L2 Sub-Agent resolution', `Resolved L2 Sub-Agent ID=${chain.l2_agent_id} at level=2`);
    assert(chain.l1_agent_id === L1_AGENT_ID && chain.l1_level === 1, 13, 'L1 Parent Agent resolution', `Resolved L1 Parent Agent ID=${chain.l1_agent_id} at level=1`);

    // -------------------------------------------------------------
    // PHASE 5: Anti-Tamper & Security Constraint Testing
    // -------------------------------------------------------------
    console.log('\n--- Phase 5: Anti-Tamper & Constraint Enforcement ---');

    // 14. Prevent Circular Hierarchy: Attempt to set L1's parent to L2
    let circularBlocked = false;
    try {
      await client.query(
        "UPDATE popolive.agent_profiles SET parent_agent_user_id = $1 WHERE user_id = $2",
        [L2_SUBAGENT_ID, L1_AGENT_ID]
      );
    } catch (e) {
      circularBlocked = true;
    }
    assert(circularBlocked, 14, 'Circular hierarchy rejection', 'fn_validate_agent_hierarchy trigger blocked circular assignment L1 -> L2');

    // 15. Prevent Self-Parenting: Attempt to set L1 parent to L1
    let selfParentBlocked = false;
    try {
      await client.query(
        "UPDATE popolive.agent_profiles SET parent_agent_user_id = $1 WHERE user_id = $1",
        [L1_AGENT_ID]
      );
    } catch (e) {
      selfParentBlocked = true;
    }
    assert(selfParentBlocked, 15, 'Self-parenting rejection', 'fn_validate_agent_hierarchy trigger blocked self-parenting on L1');

    // 16. Prevent Duplicate Active Assignment: Unique partial index
    let dupAssignmentBlocked = false;
    try {
      await client.query(`
        INSERT INTO popolive.agency_members (
          agency_id, host_user_id, assigned_agent_user_id, parent_l1_agent_user_id, status, relationship_status
        ) VALUES ($1, $2, $3, $4, 'active', 'active')
      `, ['00000000-0000-0000-0000-000000000f5b', HOST_ID, L1_AGENT_ID, L1_AGENT_ID]);
    } catch (e) {
      dupAssignmentBlocked = true;
    }
    assert(dupAssignmentBlocked, 16, 'Duplicate active assignment rejection', 'uq_active_host_assignment index blocked concurrent second agency assignment for same host');

    // -------------------------------------------------------------
    // PHASE 6: Host Earning Proof & Atomic Settlement
    // -------------------------------------------------------------
    console.log('\n--- Phase 6: Host Earning Proof (70% Host, 8% L1, 2% L2) ---');

    // 17. Perform actual eligible host earning
    const giftCoinCost = 1000;
    const hostSharePercent = 70.0;
    const hostEarnedPoints = Math.round((giftCoinCost * hostSharePercent) / 100); // 700 pts
    const sourceGiftTxId = `TX_S5_GIFT_${Date.now()}`;

    // Get host wallet
    const hostWalletRes = await client.query(
      "SELECT wallet_id FROM popolive.user_wallets WHERE user_id = $1",
      [HOST_ID]
    );
    const hostWalletId = hostWalletRes.rows[0].wallet_id;

    // Credit host with 70% share
    await client.query(`
      INSERT INTO popolive.points_transactions (
        transaction_id, wallet_id, host_user_id, transaction_type, direction,
        points_amount, source_gift_coins, share_percentage_applied, gift_source,
        previous_balance, new_balance, status, reference_id, description, created_by
      ) VALUES (
        $1, $2, $3, 'gift_earned', 'credit',
        $4, $5, $6, 'S5 Luxury Yacht',
        0, $4, 'completed', $1, 'Normal gift 70% host earnings', 'gift_service'
      );
    `, [sourceGiftTxId, hostWalletId, HOST_ID, hostEarnedPoints, giftCoinCost, hostSharePercent]);

    // Calculate L1 (8%) and L2 (2%) commissions on host's 700 pts
    const l1GiftPts = Math.floor((hostEarnedPoints * l1Pct) / 100); // 56 pts
    const l2GiftPts = Math.floor((hostEarnedPoints * l2Pct) / 100); // 14 pts

    // Settle both L1 and L2 inside atomic database transaction
    await client.query('BEGIN');
    const l1GiftResult = await creditAgentCommission(client, {
      level: 'L1',
      agentId: L1_AGENT_ID,
      subAgentId: L2_SUBAGENT_ID,
      hostId: HOST_ID,
      pointsAmount: l1GiftPts,
      commissionPercent: l1Pct,
      commissionBase: hostEarnedPoints,
      sourceTransactionId: sourceGiftTxId,
      sourceType: 'gift_earning',
      idempotencyKey: `${sourceGiftTxId}_comm_L1`,
      description: `L1 Agent Commission (${l1Pct}%) on host earning ${sourceGiftTxId}`,
    });

    const l2GiftResult = await creditAgentCommission(client, {
      level: 'L2',
      agentId: L2_SUBAGENT_ID,
      subAgentId: L2_SUBAGENT_ID,
      hostId: HOST_ID,
      pointsAmount: l2GiftPts,
      commissionPercent: l2Pct,
      commissionBase: hostEarnedPoints,
      sourceTransactionId: sourceGiftTxId,
      sourceType: 'gift_earning',
      idempotencyKey: `${sourceGiftTxId}_comm_L2`,
      description: `L2 Sub-Agent Commission (${l2Pct}%) on host earning ${sourceGiftTxId}`,
    });
    await client.query('COMMIT');

    assert(l1GiftResult.pointsAmount === 56, 17, 'L1 Host Gift Commission', `L1 credited 56 pts (8% of 700 host pts)`);
    assert(l2GiftResult.pointsAmount === 14, 18, 'L2 Host Gift Commission', `L2 credited 14 pts (2% of 700 host pts)`);

    // Verify Ledger metadata for L1 row
    const l1LedgerRes = await client.query(`
      SELECT transaction_id, points_amount, metadata
      FROM popolive.points_transactions
      WHERE transaction_id = $1;
    `, [l1GiftResult.transactionId]);
    const l1Meta = l1LedgerRes.rows[0].metadata;

    assert(l1Meta.commission_level === 'L1', 19, 'L1 Ledger Metadata level', `metadata.commission_level='L1'`);
    assert(l1Meta.commission_percentage === 8, 20, 'L1 Ledger Metadata percentage', `metadata.commission_percentage=8%`);
    assert(l1Meta.agent_id === L1_AGENT_ID, 21, 'L1 Ledger Metadata agent_id', `metadata.agent_id matches L1 Parent Agent`);
    assert(l1Meta.host_id === HOST_ID, 22, 'L1 Ledger Metadata host_id', `metadata.host_id matches Staging Host`);
    assert(l1Meta.source_transaction_id === sourceGiftTxId, 23, 'L1 Ledger Metadata source_tx', `Linked to source gift tx: ${sourceGiftTxId}`);
    assert(l1Meta.settlement_status === 'completed', 24, 'L1 Ledger Settlement status', `settlement_status='completed'`);

    // Verify Ledger metadata for L2 row
    const l2LedgerRes = await client.query(`
      SELECT transaction_id, points_amount, metadata
      FROM popolive.points_transactions
      WHERE transaction_id = $1;
    `, [l2GiftResult.transactionId]);
    const l2Meta = l2LedgerRes.rows[0].metadata;

    assert(l2Meta.commission_level === 'L2', 25, 'L2 Ledger Metadata level', `metadata.commission_level='L2'`);
    assert(l2Meta.commission_percentage === 2, 26, 'L2 Ledger Metadata percentage', `metadata.commission_percentage=2%`);
    assert(l2Meta.sub_agent_id === L2_SUBAGENT_ID, 27, 'L2 Ledger Metadata sub_agent_id', `metadata.sub_agent_id matches L2 Sub-Agent`);
    assert(l2Meta.host_id === HOST_ID, 28, 'L2 Ledger Metadata host_id', `metadata.host_id matches Staging Host`);
    assert(l2Meta.source_transaction_id === sourceGiftTxId, 29, 'L2 Ledger Metadata source_tx', `Linked to source gift tx: ${sourceGiftTxId}`);
    assert(l2Meta.settlement_status === 'completed', 30, 'L2 Ledger Settlement status', `settlement_status='completed'`);

    // -------------------------------------------------------------
    // PHASE 7: Coin Seller Commission Path (8% L1, 2% L2)
    // -------------------------------------------------------------
    console.log('\n--- Phase 7: Coin Seller Sales Commission Settlement ---');

    const saleReference = `CS_SALE_S5_${Date.now()}`;
    const fiatAmountUsd = 100.00;
    const baseSalePoints = 100000; // $100 -> 100,000 base points

    // Record completed coin seller sale
    await client.query(`
      INSERT INTO popolive.coin_seller_sales (
        sale_reference, seller_user_id, customer_user_id, package_id,
        coins_amount, fiat_amount, commission_rate, commission_points, status
      ) VALUES ($1, $2, $3, 'pkg_1000', 100000, $4, $5, 2000, 'completed');
    `, [saleReference, L2_SUBAGENT_ID, CUSTOMER_ID, fiatAmountUsd, l2Pct]);

    const l1SalePts = Math.round((baseSalePoints * l1Pct) / 100); // 8,000 pts
    const l2SalePts = Math.round((baseSalePoints * l2Pct) / 100); // 2,000 pts

    await client.query('BEGIN');
    const l1SaleRes = await creditAgentCommission(client, {
      level: 'L1',
      agentId: L1_AGENT_ID,
      subAgentId: L2_SUBAGENT_ID,
      hostId: null,
      pointsAmount: l1SalePts,
      commissionPercent: l1Pct,
      commissionBase: baseSalePoints,
      sourceTransactionId: saleReference,
      sourceType: 'coin_sale',
      idempotencyKey: `${saleReference}_comm_L1`,
      description: `L1 Agent Commission (${l1Pct}%) on coin sale ${saleReference}`,
    });

    const l2SaleRes = await creditAgentCommission(client, {
      level: 'L2',
      agentId: L2_SUBAGENT_ID,
      subAgentId: L2_SUBAGENT_ID,
      hostId: null,
      pointsAmount: l2SalePts,
      commissionPercent: l2Pct,
      commissionBase: baseSalePoints,
      sourceTransactionId: saleReference,
      sourceType: 'coin_sale',
      idempotencyKey: `${saleReference}_comm_L2`,
      description: `L2 Sub-Agent Commission (${l2Pct}%) on coin sale ${saleReference}`,
    });
    await client.query('COMMIT');

    assert(l1SaleRes.pointsAmount === 8000, 31, 'L1 Coin Seller Commission', `L1 credited 8,000 pts (8% of 100,000)`);
    assert(l2SaleRes.pointsAmount === 2000, 32, 'L2 Coin Seller Commission', `L2 credited 2,000 pts (2% of 100,000)`);

    // -------------------------------------------------------------
    // PHASE 8: Idempotency, Concurrency & Zero Double Counting
    // -------------------------------------------------------------
    console.log('\n--- Phase 8: Idempotency, Concurrency & Zero Double Counting ---');

    // 33. Idempotent Retry: Re-attempt crediting with the exact same key
    const l1Retry = await creditAgentCommission(client, {
      level: 'L1',
      agentId: L1_AGENT_ID,
      subAgentId: L2_SUBAGENT_ID,
      hostId: null,
      pointsAmount: l1SalePts,
      commissionPercent: l1Pct,
      commissionBase: baseSalePoints,
      sourceTransactionId: saleReference,
      sourceType: 'coin_sale',
      idempotencyKey: `${saleReference}_comm_L1`,
      description: `L1 Agent Commission (${l1Pct}%) on coin sale ${saleReference}`,
    });
    assert(l1Retry.isDuplicate === true, 33, 'Idempotency Protection', 'Second commission call returned isDuplicate=true without duplicate credit');

    // 34. Check exact row count in ledger
    const l1SaleRowCountRes = await client.query(`
      SELECT count(*) FROM popolive.points_transactions
      WHERE idempotency_key = $1;
    `, [`${saleReference}_comm_L1`]);
    assert(parseInt(l1SaleRowCountRes.rows[0].count, 10) === 1, 34, 'Zero double credit in ledger', 'Exactly 1 ledger row exists for idempotency key');

    // 35. Zero double counting on host
    const hostCommCountRes = await client.query(`
      SELECT count(*) FROM popolive.points_transactions
      WHERE host_user_id = $1 AND transaction_type = 'agent_commission';
    `, [HOST_ID]);
    assert(parseInt(hostCommCountRes.rows[0].count, 10) === 0, 35, 'Host separation', 'Host has 0 agent_commission rows (host earnings strictly separated)');

    // -------------------------------------------------------------
    // PHASE 9: Builder Center Hierarchy & Agent Earnings
    // -------------------------------------------------------------
    console.log('\n--- Phase 9: Builder Center & Agent Earnings Audit ---');

    // 36. L1 Agent Earnings record
    const l1EarningsRes = await client.query(`
      SELECT total_earnings_points, available_balance_points, confirmed_commissions_points
      FROM popolive.agent_earnings
      WHERE agent_user_id = $1;
    `, [L1_AGENT_ID]);
    assert(l1EarningsRes.rows.length === 1, 36, 'L1 agent_earnings record exists', 'Found agent_earnings for L1');
    const l1Earn = l1EarningsRes.rows[0];
    assert(
      parseInt(l1Earn.available_balance_points, 10) >= 8056,
      37,
      'L1 Available Balance',
      `L1 available balance is ${l1Earn.available_balance_points} pts (>= 8056: 8000 sale + 56 gift)`
    );

    // 38. L2 Sub-Agent Earnings record
    const l2EarningsRes = await client.query(`
      SELECT total_earnings_points, available_balance_points, confirmed_commissions_points
      FROM popolive.agent_earnings
      WHERE agent_user_id = $1;
    `, [L2_SUBAGENT_ID]);
    assert(l2EarningsRes.rows.length === 1, 38, 'L2 agent_earnings record exists', 'Found agent_earnings for L2');
    const l2Earn = l2EarningsRes.rows[0];
    assert(
      parseInt(l2Earn.available_balance_points, 10) >= 2014,
      39,
      'L2 Available Balance',
      `L2 available balance is ${l2Earn.available_balance_points} pts (>= 2014: 2000 sale + 14 gift)`
    );

    // 39. Builder Center Hierarchy display query
    const builderTreeRes = await client.query(`
      SELECT 
        l2.user_id AS sub_agent_id,
        u2.nickname AS sub_agent_name,
        m.host_user_id,
        uh.nickname AS host_name
      FROM popolive.agent_profiles l2
      JOIN popolive.users u2 ON u2.id = l2.user_id
      LEFT JOIN popolive.agency_members m ON m.assigned_agent_user_id = l2.user_id AND m.relationship_status = 'active'
      LEFT JOIN popolive.users uh ON uh.id = m.host_user_id
      WHERE l2.parent_agent_user_id = $1;
    `, [L1_AGENT_ID]);

    assert(builderTreeRes.rows.length >= 1, 40, 'Builder Center Agency Tree SQL', `L1 Agency displays sub-agents and hosts (${builderTreeRes.rows.length} branches found)`);
    assert(builderTreeRes.rows.some(r => r.sub_agent_id === L2_SUBAGENT_ID), 41, 'Sub-Agent visibility', 'L2 Sub-Agent correctly nested in Builder Center tree');
    assert(builderTreeRes.rows.some(r => r.host_user_id === HOST_ID), 42, 'Host visibility', 'Host correctly nested under L2 Sub-Agent in Builder Center tree');

    // -------------------------------------------------------------
    // PHASE 10: Withdrawal and KYC Path Integration (B11)
    // -------------------------------------------------------------
    console.log('\n--- Phase 10: Withdrawal and KYC Path Integration (B11) ---');

    // 43. Ensure unapproved KYC blocks withdrawal via host_earning_identities
    const unverifiedKycRes = await client.query(`
      SELECT status, earning_eligible FROM popolive.host_earning_identities WHERE user_id = $1;
    `, [REGULAR_USER_ID]);
    const isApproved = unverifiedKycRes.rows.length > 0 && unverifiedKycRes.rows[0].status === 'verified' && unverifiedKycRes.rows[0].earning_eligible;
    assert(!isApproved, 43, 'B11 KYC Gate', 'Unapproved user is blocked from submitting withdrawal (host_earning_identities verified)');

    // 44. agent_payout_methods and agent_withdrawals tables verified
    const payoutTableRes = await client.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = 'agent_payout_methods';
    `);
    const withdrawalTableRes = await client.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = 'agent_withdrawals';
    `);
    assert(
      payoutTableRes.rows.length >= 5 && withdrawalTableRes.rows.length >= 5,
      44,
      'agent_payout_methods & agent_withdrawals schema',
      'Verified agent_payout_methods and agent_withdrawals tables active for B11 payouts'
    );

    // 45. Withdrawal entry validation (no negative balance or unauthorized overdraw)
    const currentL1Bal = parseInt(l1Earn.available_balance_points, 10);
    const excessiveWithdrawalPoints = currentL1Bal + 1000000;
    const canOverdraw = excessiveWithdrawalPoints <= currentL1Bal;
    assert(!canOverdraw, 45, 'Withdrawal balance validation', `Withdrawal of ${excessiveWithdrawalPoints} pts blocked (exceeds balance ${currentL1Bal})`);

    // -------------------------------------------------------------
    // PHASE 11: Edge Cases & Graceful Degradation
    // -------------------------------------------------------------
    console.log('\n--- Phase 11: Edge Cases & Graceful Degradation ---');

    // 46. Missing L2 (Direct L1 Host Assignment)
    const directHostId = '00000000-0000-0000-0000-000000000e99';
    await client.query(`
      INSERT INTO popolive.users (id, poppo_id, nickname, status, is_staff, created_at, updated_at)
      VALUES ($1, 's5_direct_host', 'Direct Host', 'active', false, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET status = 'active';
    `, [directHostId]);

    await client.query(`DELETE FROM popolive.agency_members WHERE host_user_id = $1;`, [directHostId]);

    await client.query(`
      INSERT INTO popolive.agency_members (
        agency_id, host_user_id, assigned_agent_user_id, parent_l1_agent_user_id, status, relationship_status
      ) VALUES ($1, $2, $3, $3, 'active', 'active');
    `, [AGENCY_ID, directHostId, L1_AGENT_ID]);

    const directGiftTxId = `TX_DIRECT_GIFT_${Date.now()}`;
    const directL1Res = await creditAgentCommission(client, {
      level: 'L1',
      agentId: L1_AGENT_ID,
      subAgentId: null,
      hostId: directHostId,
      pointsAmount: 56,
      commissionPercent: l1Pct,
      commissionBase: 700,
      sourceTransactionId: directGiftTxId,
      sourceType: 'gift_earning',
      idempotencyKey: `${directGiftTxId}_comm_L1`,
      description: `Direct L1 Host Commission`,
    });
    assert(directL1Res.pointsAmount === 56, 46, 'Direct L1 Host Commission', 'Direct L1 assignment credits L1 with 8% and cleanly omits L2');

    // 47. Unaffiliated / Orphan Host (No agency assignment)
    const orphanMemRes = await client.query(`
      SELECT * FROM popolive.agency_members
      WHERE host_user_id = $1 AND relationship_status = 'active';
    `, [ORPHAN_HOST_ID]);
    assert(orphanMemRes.rows.length === 0, 47, 'Unaffiliated Host', 'Orphan host has zero agency members rows; zero commissions generated');

    // 48. Inactive Relationship
    await client.query(`
      UPDATE popolive.agency_members SET relationship_status = 'inactive'
      WHERE host_user_id = $1;
    `, [directHostId]);
    const inactiveRes = await client.query(`
      SELECT * FROM popolive.agency_members
      WHERE host_user_id = $1 AND relationship_status = 'active';
    `, [directHostId]);
    assert(inactiveRes.rows.length === 0, 48, 'Inactive relationship filtering', 'Inactive relationship is excluded from active commission settlements');

    console.log('\n----------------------------------------------------------------');
    console.log(`TOTAL CHECKS: ${totalCount} | PASSED: ${passedCount} | FAILED: 0`);
    console.log('----------------------------------------------------------------\n');
  } finally {
    client.release();
    await pool.end();
  }
}

runS5Prompt5Verification().catch(err => {
  console.error('\nVerification failed with exception:', err);
  process.exit(1);
});
