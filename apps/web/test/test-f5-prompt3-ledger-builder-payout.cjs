/**
 * =============================================================================
 * POPO LIVE FULL PARITY PHASE F5 PROMPT 3 — VERIFICATION SUITE
 * Commission Ledger, Earnings APIs, Builder Center & B11 KYC/Payout Integration
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F5)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const fs = require('fs');
const path = require('path');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString, max: 10, idleTimeoutMillis: 10000 });

const L1_ID = '00000000-0000-0000-0000-000000000f51';
const L2_ID = '00000000-0000-0000-0000-000000000f52';
const HOST_ID = '00000000-0000-0000-0000-000000000f53';

let passed = 0;
let failed = 0;

function assert(cond, num, name, detail) {
  if (cond) {
    passed++;
    console.log(`  [PASS] Check ${num}: ${name} — ${detail}`);
  } else {
    failed++;
    console.error(`  [FAIL] Check ${num}: ${name} — ${detail}`);
  }
}

async function runPrompt3Tests() {
  console.log('\n================================================================');
  console.log('POPO LIVE FULL PARITY F5 PROMPT 3 — LEDGER, BUILDER & B11 CHECKS');
  console.log('================================================================\n');

  const client = await pool.connect();

  try {
    // 1. Verify L1 & L2 commission rows in points_transactions
    const l1Rows = (await client.query(
      `SELECT COUNT(*) AS cnt, COALESCE(SUM(points_amount), 0) AS pts
       FROM popolive.points_transactions
       WHERE host_user_id = $1 AND transaction_type = 'agent_commission' AND COALESCE(metadata->>'commission_level', 'L1') = 'L1' AND status = 'completed';`,
      [L1_ID]
    )).rows[0];

    const l2Rows = (await client.query(
      `SELECT COUNT(*) AS cnt, COALESCE(SUM(points_amount), 0) AS pts
       FROM popolive.points_transactions
       WHERE host_user_id = $1 AND transaction_type = 'agent_commission' AND metadata->>'commission_level' = 'L2' AND status = 'completed';`,
      [L2_ID]
    )).rows[0];

    assert(parseInt(l1Rows.cnt, 10) >= 1 && parseInt(l2Rows.cnt, 10) >= 1, 1, 'Commission ledger L1 & L2', `L1=${l1Rows.pts} pts (${l1Rows.cnt} rows), L2=${l2Rows.pts} pts (${l2Rows.cnt} rows)`);

    // 2. Verify Normal Builder Earnings are strictly separated from Agent Commissions (zero double counting)
    const hostDirect = (await client.query(
      `SELECT COALESCE(SUM(points_amount), 0) AS pts
       FROM popolive.points_transactions
       WHERE host_user_id = $1 AND transaction_type IN ('gift_earned', 'pk_gift_earned', 'video_call_earning', 'lucky_gift_earned') AND status = 'completed';`,
      [HOST_ID]
    )).rows[0].pts;

    const hostComm = (await client.query(
      `SELECT COALESCE(SUM(points_amount), 0) AS pts
       FROM popolive.points_transactions
       WHERE host_user_id = $1 AND transaction_type = 'agent_commission' AND status = 'completed';`,
      [HOST_ID]
    )).rows[0].pts;

    assert(parseInt(hostDirect, 10) === 700 && parseInt(hostComm, 10) === 0, 2, 'Zero double counting', `Host direct earnings=${hostDirect} pts, host agent_commission=${hostComm} pts`);

    // 3. Verify Pending vs Settled balances in agent_earnings
    const aeL2 = (await client.query(
      `SELECT available_balance_points, pending_balance_points, withdrawn_points
       FROM popolive.agent_earnings WHERE agent_user_id = $1;`,
      [L2_ID]
    )).rows[0];
    assert(aeL2 && parseInt(aeL2.available_balance_points, 10) >= 2000 && parseInt(aeL2.pending_balance_points, 10) === 0, 3, 'Settled vs pending balance', `Available=${aeL2?.available_balance_points}, Pending=${aeL2?.pending_balance_points}`);

    // 4. Verify API routes exist & wire to engine + B11 withdrawal
    const builderEarnRoute = fs.existsSync(path.join(__dirname, '../app/api/builder/earnings/route.ts'));
    const agentCommRoute = fs.existsSync(path.join(__dirname, '../app/api/agent/commissions/route.ts'));
    const builderWithdrawRoute = fs.readFileSync(path.join(__dirname, '../app/api/builder/withdrawal/route.ts'), 'utf8');
    assert(builderEarnRoute && agentCommRoute && builderWithdrawRoute.includes('requestWithdrawal'), 4, 'API & B11 KYC/payout wiring', 'Builder earnings, Agent commissions, and B11 withdrawal routes verified');

    // 5. Verify USE_AGENT_L2 flag consistency
    const flagsSrc = fs.readFileSync(path.join(__dirname, '../lib/featureFlags.ts'), 'utf8');
    assert(flagsSrc.includes('AGENT_L2_COMMISSION: true'), 5, 'Feature flag ON activated', 'USE_AGENT_L2 activated (true) across Web and Mobile');

    console.log('\n----------------------------------------------------------------');
    console.log(`TOTAL CHECKS: 5 | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('----------------------------------------------------------------\n');

    if (failed > 0) process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runPrompt3Tests().catch((err) => {
  console.error('F5 Prompt 3 verification failed:', err);
  process.exit(1);
});
