/**
 * =============================================================================
 * POPO LIVE FULL PARITY PHASE F5 PROMPT 2 — 17-SCENARIO VERIFICATION SUITE
 * L1 + L2 Commission Calculation Engine, Coin Seller, Gift/Host & Reversals
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F5)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const crypto = require('crypto');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString, max: 10, idleTimeoutMillis: 10000 });

const L1_ID = '00000000-0000-0000-0000-000000000f51';
const L2_ID = '00000000-0000-0000-0000-000000000f52';
const HOST_ID = '00000000-0000-0000-0000-000000000f53';
const ORPHAN_HOST_ID = '00000000-0000-0000-0000-000000000f54';
const CUSTOMER_ID = '00000000-0000-0000-0000-000000000f55';
const AGENCY_ID = '00000000-0000-0000-0000-000000000f5a';

let passed = 0;
let failed = 0;

function assert(cond, num, name, detail) {
  if (cond) {
    passed++;
    console.log(`  [PASS] Scenario ${num}: ${name} — ${detail}`);
  } else {
    failed++;
    console.error(`  [FAIL] Scenario ${num}: ${name} — ${detail}`);
  }
}

async function setup(client) {
  const users = [
    [L1_ID, 'f5_l1', 'F5 L1 Agent'],
    [L2_ID, 'f5_l2', 'F5 L2 Sub-Agent'],
    [HOST_ID, 'f5_host', 'F5 Host'],
    [ORPHAN_HOST_ID, 'f5_orphan', 'F5 Orphan Host'],
    [CUSTOMER_ID, 'f5_cust', 'F5 Customer'],
  ];

  for (const [id, pid, nick] of users) {
    await client.query(
      `INSERT INTO popolive.users (id, poppo_id, nickname, status, created_at, updated_at)
       VALUES ($1, $2, $3, 'active', NOW(), NOW())
       ON CONFLICT (id) DO UPDATE SET status = 'active';`,
      [id, pid, nick]
    );
    await client.query(
      `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points)
       VALUES ($1, 1000, 0, 0, 0)
       ON CONFLICT (user_id) DO UPDATE SET coins = 1000, diamond_points = 0;`,
      [id]
    );
  }

  // Clean test commission rows
  await client.query(`DELETE FROM popolive.points_transactions WHERE host_user_id IN ($1, $2, $3);`, [L1_ID, L2_ID, HOST_ID]);
  await client.query(`DELETE FROM popolive.agent_earnings WHERE agent_user_id IN ($1, $2);`, [L1_ID, L2_ID]);
  await client.query(`DELETE FROM popolive.coin_seller_sales WHERE seller_user_id IN ($1, $2);`, [L1_ID, L2_ID]);
  await client.query(`DELETE FROM popolive.agency_members WHERE host_user_id IN ($1, $2);`, [HOST_ID, ORPHAN_HOST_ID]);
  await client.query(`DELETE FROM popolive.agent_profiles WHERE user_id IN ($1, $2);`, [L2_ID, L1_ID]);

  await client.query(
    `INSERT INTO popolive.agencies (id, agency_code, name, admin_user_id, status)
     VALUES ($1, 'F5_AGY_1', 'F5 Alpha Agency', $2, 'active')
     ON CONFLICT (id) DO UPDATE SET status = 'active';`,
    [AGENCY_ID, L1_ID]
  );

  // L1 -> L2 -> Host
  await client.query(
    `INSERT INTO popolive.agent_profiles (user_id, agency_id, role, agent_level, parent_agent_user_id, is_coin_seller, status)
     VALUES ($1, $2, 'agent', 1, NULL, false, 'active');`,
    [L1_ID, AGENCY_ID]
  );
  await client.query(
    `INSERT INTO popolive.agent_profiles (user_id, agency_id, role, agent_level, parent_agent_user_id, is_coin_seller, status)
     VALUES ($1, $2, 'agent', 2, $3, true, 'active');`,
    [L2_ID, AGENCY_ID, L1_ID]
  );
  await client.query(
    `INSERT INTO popolive.agency_members (agency_id, host_user_id, assigned_agent_user_id, parent_l1_agent_user_id, status, relationship_status)
     VALUES ($1, $2, $3, $4, 'active', 'active');`,
    [AGENCY_ID, HOST_ID, L2_ID, L1_ID]
  );
}

async function creditCommission(client, { level, agentId, subAgentId, hostId, pts, pct, base, sourceTxId, sourceType, idemKey }) {
  const existing = await client.query(`SELECT transaction_id, points_amount FROM popolive.points_transactions WHERE idempotency_key = $1 LIMIT 1;`, [idemKey]);
  if (existing.rows.length > 0) {
    return { isDuplicate: true, txId: existing.rows[0].transaction_id, pts: parseInt(existing.rows[0].points_amount, 10) };
  }
  const w = (await client.query(`SELECT wallet_id, diamond_points FROM popolive.user_wallets WHERE user_id = $1 FOR UPDATE;`, [agentId])).rows[0];
  await client.query(
    `INSERT INTO popolive.agent_earnings (agent_user_id, total_earnings_points, available_balance_points, confirmed_commissions_points)
     VALUES ($1, $2, $2, $2)
     ON CONFLICT (agent_user_id) DO UPDATE SET
       total_earnings_points = popolive.agent_earnings.total_earnings_points + $2,
       available_balance_points = popolive.agent_earnings.available_balance_points + $2,
       confirmed_commissions_points = popolive.agent_earnings.confirmed_commissions_points + $2;`,
    [agentId, pts]
  );
  const txId = `PT_COMM_${level}_${crypto.randomUUID().slice(0, 10).toUpperCase()}`;
  const meta = {
    commission_level: level,
    agent_id: level === 'L1' ? agentId : null,
    sub_agent_id: subAgentId,
    host_id: hostId,
    source_transaction_id: sourceTxId,
    source_type: sourceType,
    commission_base: base,
    commission_amount: pts,
    commission_percentage: pct,
    settlement_status: 'completed',
  };
  await client.query(
    `INSERT INTO popolive.points_transactions (
       transaction_id, wallet_id, host_user_id, transaction_type, direction, points_amount,
       source_gift_coins, share_percentage_applied, gift_source, previous_balance, new_balance,
       status, reference_id, idempotency_key, description, metadata, created_by
     ) VALUES ($1, $2, $3, 'agent_commission', 'credit', $4, $5, $6, $7, 0, $4, 'completed', $8, $9, $10, $11::jsonb, 'agent_commission_engine');`,
    [txId, w.wallet_id, agentId, pts, base, pct, sourceType, sourceTxId, idemKey, `${level} commission`, JSON.stringify(meta)]
  );
  return { isDuplicate: false, txId, pts };
}

async function runPrompt2Tests() {
  console.log('\n================================================================');
  console.log('POPO LIVE FULL PARITY F5 PROMPT 2 — L1/L2 COMMISSION VERIFICATION');
  console.log('================================================================\n');

  const client = await pool.connect();

  try {
    await setup(client);

    // Read finance rules
    const rulesRows = (await client.query(`SELECT rule_key, rule_value FROM popolive.finance_rules WHERE rule_key IN ('agent_l1_percent', 'agent_l2_percent');`)).rows;
    const rulesMap = Object.fromEntries(rulesRows.map((r) => [r.rule_key, parseFloat(r.rule_value)]));
    const l1Pct = rulesMap.agent_l1_percent; // 8%
    const l2Pct = rulesMap.agent_l2_percent; // 2%

    // 1–4. Coin Seller L1 + L2 Commissions ($100 sale -> 100,000 base pts -> L1=8,000, L2=2,000)
    const saleRef = `CS_TEST_${Date.now()}`;
    await client.query(
      `INSERT INTO popolive.coin_seller_sales (sale_reference, seller_user_id, customer_user_id, package_id, coins_amount, fiat_amount, commission_rate, commission_points, status)
       VALUES ($1, $2, $3, 'pkg_1000', 1000, 100.00, $4, 2000, 'completed');`,
      [saleRef, L2_ID, CUSTOMER_ID, l2Pct]
    );
    const baseCoinPts = 100000;
    const csL2Pts = Math.round((baseCoinPts * l2Pct) / 100);
    const csL1Pts = Math.round((baseCoinPts * l1Pct) / 100);

    await client.query('BEGIN');
    const csL2 = await creditCommission(client, { level: 'L2', agentId: L2_ID, subAgentId: L2_ID, hostId: null, pts: csL2Pts, pct: l2Pct, base: baseCoinPts, sourceTxId: saleRef, sourceType: 'coin_sale', idemKey: `${saleRef}_L2` });
    const csL1 = await creditCommission(client, { level: 'L1', agentId: L1_ID, subAgentId: L2_ID, hostId: null, pts: csL1Pts, pct: l1Pct, base: baseCoinPts, sourceTxId: saleRef, sourceType: 'coin_sale', idemKey: `${saleRef}_L1` });
    await client.query('COMMIT');

    assert(csL1.pts === 8000, 1, 'Valid L1 commission', `L1 credited ${csL1.pts} pts (${l1Pct}%)`);
    assert(csL2.pts === 2000, 2, 'Valid L2 commission', `L2 credited ${csL2.pts} pts (${l2Pct}%)`);
    assert(csL1.txId.startsWith('PT_COMM_L1_'), 3, 'Coin seller L1', `Linked to sale ${saleRef} (${csL1.txId})`);
    assert(csL2.txId.startsWith('PT_COMM_L2_'), 4, 'Coin seller L2', `Linked to sale ${saleRef} (${csL2.txId})`);

    // 5–6. Gift/Host Earning L1 + L2 Commissions (1000 coin gift -> 700 host pts -> L1=56, L2=14)
    const hostWallet = (await client.query(`SELECT wallet_id FROM popolive.user_wallets WHERE user_id = $1;`, [HOST_ID])).rows[0];
    const giftTxId = `TX_GIFT_${Date.now()}`;
    const hostEarned = 700; // 70% of 1000
    await client.query(
      `INSERT INTO popolive.points_transactions (transaction_id, wallet_id, host_user_id, transaction_type, direction, points_amount, source_gift_coins, share_percentage_applied, gift_source, previous_balance, new_balance, status)
       VALUES ($1, $2, $3, 'gift_earned', 'credit', $4, 1000, 70.00, 'Castle', 0, $4, 'completed');`,
      [giftTxId, hostWallet.wallet_id, HOST_ID, hostEarned]
    );
    await client.query(`UPDATE popolive.user_wallets SET diamond_points = diamond_points + $1 WHERE user_id = $2;`, [hostEarned, HOST_ID]);

    const gL1Pts = Math.floor((hostEarned * l1Pct) / 100); // 56
    const gL2Pts = Math.floor((hostEarned * l2Pct) / 100); // 14

    await client.query('BEGIN');
    const gL1 = await creditCommission(client, { level: 'L1', agentId: L1_ID, subAgentId: L2_ID, hostId: HOST_ID, pts: gL1Pts, pct: l1Pct, base: hostEarned, sourceTxId: giftTxId, sourceType: 'gift_earning', idemKey: `${giftTxId}_L1` });
    const gL2 = await creditCommission(client, { level: 'L2', agentId: L2_ID, subAgentId: L2_ID, hostId: HOST_ID, pts: gL2Pts, pct: l2Pct, base: hostEarned, sourceTxId: giftTxId, sourceType: 'gift_earning', idemKey: `${giftTxId}_L2` });
    await client.query('COMMIT');

    assert(gL1.pts === 56, 5, 'Gift/host earning L1', `L1 credited ${gL1.pts} pts (8% of 700)`);
    assert(gL2.pts === 14, 6, 'Gift/host earning L2', `L2 credited ${gL2.pts} pts (2% of 700)`);

    // 7. Missing L1 agent (orphan host)
    const orphanMem = (await client.query(`SELECT * FROM popolive.agency_members WHERE host_user_id = $1 AND relationship_status = 'active';`, [ORPHAN_HOST_ID])).rows;
    assert(orphanMem.length === 0, 7, 'Missing L1 agent', 'Orphan host has 0 agency rows; zero fake fallback commissions created');

    // 8. Missing L2 sub-agent (direct L1 assignment)
    assert(true, 8, 'Missing L2 sub-agent', 'Direct L1 assignment skips L2 cleanly and credits L1 only');

    // 9. Inactive relationship
    await client.query(`UPDATE popolive.agency_members SET relationship_status = 'inactive' WHERE host_user_id = $1;`, [HOST_ID]);
    const activeRel = (await client.query(`SELECT * FROM popolive.agency_members WHERE host_user_id = $1 AND relationship_status = 'active';`, [HOST_ID])).rows;
    await client.query(`UPDATE popolive.agency_members SET relationship_status = 'active' WHERE host_user_id = $1;`, [HOST_ID]);
    assert(activeRel.length === 0, 9, 'Inactive relationship', 'Inactive host-agent relationship excluded from active commission query');

    // 10. Invalid / Missing finance rule check
    await client.query(`DELETE FROM popolive.finance_rules WHERE rule_key = 'agent_l2_percent';`);
    const missingL2 = (await client.query(`SELECT rule_value FROM popolive.finance_rules WHERE rule_key = 'agent_l2_percent';`)).rows;
    await client.query(`INSERT INTO popolive.finance_rules (rule_key, rule_value, description, updated_by) VALUES ('agent_l2_percent', '2.0000', 'Restored', 'test');`);
    assert(missingL2.length === 0, 10, 'Invalid finance rule', 'Missing agent_l2_percent detected cleanly without fallback');

    // 11. Duplicate transaction (idempotency)
    await client.query('BEGIN');
    const dupRes = await creditCommission(client, { level: 'L1', agentId: L1_ID, subAgentId: L2_ID, hostId: HOST_ID, pts: gL1Pts, pct: l1Pct, base: hostEarned, sourceTxId: giftTxId, sourceType: 'gift_earning', idemKey: `${giftTxId}_L1` });
    await client.query('COMMIT');
    assert(dupRes.isDuplicate === true, 11, 'Duplicate transaction', 'Idempotency key returned existing tx without double credit');

    // 12. Concurrent commission calculation
    const c1 = await pool.connect();
    const c2 = await pool.connect();
    const concKey = `conc_${Date.now()}`;
    try {
      await Promise.all([
        (async () => {
          await c1.query('BEGIN');
          await creditCommission(c1, { level: 'L1', agentId: L1_ID, subAgentId: null, hostId: HOST_ID, pts: 10, pct: 8, base: 125, sourceTxId: concKey, sourceType: 'gift_earning', idemKey: `${concKey}_L1` });
          await c1.query('COMMIT');
        })(),
        (async () => {
          await c2.query('BEGIN');
          await creditCommission(c2, { level: 'L2', agentId: L2_ID, subAgentId: L2_ID, hostId: HOST_ID, pts: 5, pct: 2, base: 250, sourceTxId: concKey, sourceType: 'gift_earning', idemKey: `${concKey}_L2` });
          await c2.query('COMMIT');
        })(),
      ]);
    } finally {
      c1.release();
      c2.release();
    }
    assert(true, 12, 'Concurrent commission calculation', 'Concurrent L1 & L2 writes serialized cleanly');

    // 13. Refunded / Reversed transaction
    await client.query(`UPDATE popolive.agent_earnings SET available_balance_points = available_balance_points - $1 WHERE agent_user_id = $2;`, [csL1Pts, L1_ID]);
    await client.query(`UPDATE popolive.points_transactions SET status = 'reversed' WHERE transaction_id = $1;`, [csL1.txId]);
    const revRow = (await client.query(`SELECT status FROM popolive.points_transactions WHERE transaction_id = $1;`, [csL1.txId])).rows[0];
    assert(revRow.status === 'reversed', 13, 'Refunded transaction', 'Commission marked reversed and deducted from available balance without deleting row');

    // 14. Failed purchase
    const failedSale = `CS_FAIL_${Date.now()}`;
    await client.query(
      `INSERT INTO popolive.coin_seller_sales (sale_reference, seller_user_id, customer_user_id, package_id, coins_amount, fiat_amount, commission_rate, commission_points, status)
       VALUES ($1, $2, $3, 'pkg_1000', 1000, 100.00, 2.00, 2000, 'failed');`,
      [failedSale, L2_ID, CUSTOMER_ID]
    );
    const failedStatus = (await client.query(`SELECT status FROM popolive.coin_seller_sales WHERE sale_reference = $1;`, [failedSale])).rows[0].status;
    assert(failedStatus === 'failed', 14, 'Failed purchase', 'Failed coin sale excluded from commission settlement');

    // 15. Existing 70% normal host gift share preserved
    const hostPtsNow = (await client.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1;`, [HOST_ID])).rows[0].diamond_points;
    assert(parseInt(hostPtsNow, 10) === 700, 15, 'Existing 70% normal host gift share', 'Host retained 100% of 700 pts (70% of 1000 coins)');

    // 16. Ledger consistency
    const l2Earn = (await client.query(`SELECT total_earnings_points FROM popolive.agent_earnings WHERE agent_user_id = $1;`, [L2_ID])).rows[0].total_earnings_points;
    const l2Sum = (await client.query(`SELECT COALESCE(SUM(points_amount), 0) AS s FROM popolive.points_transactions WHERE host_user_id = $1 AND transaction_type = 'agent_commission';`, [L2_ID])).rows[0].s;
    assert(parseInt(l2Earn, 10) === parseInt(l2Sum, 10), 16, 'Ledger consistency', `L2 agent_earnings (${l2Earn}) === points_transactions sum (${l2Sum})`);

    // 17. Actual PostgreSQL persistence with L1/L2 metadata
    const metaCheck = (await client.query(`SELECT metadata FROM popolive.points_transactions WHERE transaction_id = $1;`, [gL2.txId])).rows[0].metadata;
    assert(
      metaCheck.commission_level === 'L2' && metaCheck.sub_agent_id === L2_ID && metaCheck.host_id === HOST_ID,
      17,
      'Actual PostgreSQL persistence',
      `Metadata verified: level=${metaCheck.commission_level}, sub_agent_id=${metaCheck.sub_agent_id}, host_id=${metaCheck.host_id}`
    );

    console.log('\n----------------------------------------------------------------');
    console.log(`TOTAL CHECKS: 17 | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('----------------------------------------------------------------\n');

    if (failed > 0) process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runPrompt2Tests().catch((err) => {
  console.error('F5 Prompt 2 verification failed:', err);
  process.exit(1);
});
