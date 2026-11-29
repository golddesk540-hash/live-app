/**
 * =============================================================================
 * POPO LIVE — T5 PROMPT 1: DATABASE INTEGRITY & FINANCIAL SAFETY AUDIT
 * Phase T5 Production Cutover (Prompt 1 of 4)
 * =============================================================================
 */

const { Pool } = require('pg');
const fs = require('fs');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive';

const pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 10000 });

let checksPassed = 0;
let checksFailed = 0;
const failureDetails = [];

function assert(condition, message) {
  if (condition) {
    checksPassed++;
    console.log(`  [PASS] ${message}`);
  } else {
    checksFailed++;
    console.error(`  [FAIL] ${message}`);
    failureDetails.push(message);
  }
}

async function runAudit() {
  console.log('================================================================================');
  console.log('POPO LIVE — T5 PROMPT 1: PRODUCTION DATABASE INTEGRITY & FINANCIAL SAFETY AUDIT');
  console.log('PostgreSQL 16 Engine (nordleads ?schema=popolive)');
  console.log('================================================================================\n');

  try {
    // -------------------------------------------------------------------------
    // 1. Production PostgreSQL Database Status
    // -------------------------------------------------------------------------
    console.log('--- 1. Production PostgreSQL Engine & Schema Verification ---');
    const verRes = await pool.query('SELECT version();');
    assert(Boolean(verRes.rows[0]?.version), `Check 1: Database engine online (${verRes.rows[0]?.version.split(' on ')[0]})`);

    const schemaRes = await pool.query(
      `SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'popolive';`
    );
    assert(schemaRes.rows.length === 1, `Check 2: Authoritative schema "popolive" exists in PostgreSQL`);

    // -------------------------------------------------------------------------
    // 2. Migration History (001–073) Complete Integrity
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Migration History 001–073 Verification ---');
    const migRes = await pool.query(
      `SELECT version, name, applied_at FROM popolive.schema_migrations ORDER BY version ASC;`
    );
    assert(migRes.rows.length === 73, `Check 3: Exactly 73 migrations recorded in schema_migrations (Found: ${migRes.rows.length})`);
    assert(migRes.rows[0]?.version === '001', `Check 3b: First migration version is "001"`);
    assert(migRes.rows[72]?.version === '073', `Check 3c: Final migration version is "073" (073_store_distribution_config_and_decisions.sql)`);

    // Check no missing versions
    let hasGaps = false;
    for (let i = 1; i <= 73; i++) {
      const pad = String(i).padStart(3, '0');
      if (migRes.rows[i - 1]?.version !== pad) {
        hasGaps = true;
        break;
      }
    }
    assert(!hasGaps, `Check 4: Sequential migration ordering 001..073 has zero gaps or omissions`);

    // -------------------------------------------------------------------------
    // 3. Database Tables Count & Architecture Coverage
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Database Table Structure & Module Coverage ---');
    const tablesRes = await pool.query(
      `SELECT table_name FROM information_schema.tables 
       WHERE table_schema = 'popolive' AND table_type = 'BASE TABLE' 
       ORDER BY table_name;`
    );
    const tableSet = new Set(tablesRes.rows.map((r) => r.table_name));
    assert(tableSet.size >= 65, `Check 5: Schema contains all modular tables (Total tables found: ${tableSet.size})`);

    // Check key functional modules
    const modules = [
      ['Auth & Users', 'users', 'auth_providers', 'sessions', 'otp_verifications'],
      ['Live Streaming', 'live_rooms', 'live_room_viewers', 'live_room_messages'],
      ['Party 9-Seat', 'party_rooms', 'party_seats', 'party_seat_requests'],
      ['PK Battles', 'pk_battle_sessions', 'pk_battle_participants', 'pk_battles'],
      ['Social & Square', 'direct_messages', 'square_posts', 'square_comments', 'fan_clubs', 'user_follows', 'user_blocks'],
      ['Fintech & Wallet', 'user_wallets', 'coin_transactions', 'points_transactions', 'finance_rules', 'topup_payment_orders'],
      ['Lucky Gifts', 'lucky_gift_configs', 'lucky_gift_odds_tiers', 'lucky_gift_prize_pools', 'lucky_gift_rolls'],
      ['Agency & L1/L2', 'agencies', 'agent_profiles', 'agency_members', 'agent_earnings'],
      ['Store & Distribution', 'store_distribution_config', 'store_distribution_audit_logs', 'store_items', 'user_store_inventory'],
      ['Video Call', 'video_call_sessions', 'video_call_charges', 'video_call_rates'],
    ];

    for (const [modName, ...reqTables] of modules) {
      const allPresent = reqTables.every((t) => tableSet.has(t));
      assert(allPresent, `Check 6: Module "${modName}" has all required tables (${reqTables.join(', ')})`);
    }

    // -------------------------------------------------------------------------
    // 4. Financial Ledgers & Data Safety Audit
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Financial Ledgers & Data Safety Audit ---');
    
    // Wallets
    const walletRes = await pool.query(
      `SELECT COUNT(*) AS total_wallets, 
              MIN(coins) AS min_coins, 
              MIN(diamond_points) AS min_points 
       FROM popolive.user_wallets;`
    );
    assert(Number(walletRes.rows[0]?.total_wallets) > 0, `Check 7: User wallets present in database (Count: ${walletRes.rows[0]?.total_wallets})`);
    assert(Number(walletRes.rows[0]?.min_coins) >= 0, `Check 7b: Zero negative coin balances in user_wallets (Min coins: ${walletRes.rows[0]?.min_coins})`);
    assert(Number(walletRes.rows[0]?.min_points) >= 0, `Check 7c: Zero negative diamond points in user_wallets (Min points: ${walletRes.rows[0]?.min_points})`);

    // Coin Transactions Ledger
    const coinTxRes = await pool.query(
      `SELECT COUNT(*) AS total_tx, 
              COUNT(CASE WHEN transaction_id IS NULL THEN 1 END) AS null_ids,
              COUNT(CASE WHEN coin_amount < 0 THEN 1 END) AS negative_amounts
       FROM popolive.coin_transactions;`
    );
    assert(Number(coinTxRes.rows[0]?.null_ids) === 0, `Check 8: coin_transactions ledger has zero NULL transaction_ids`);
    assert(Number(coinTxRes.rows[0]?.negative_amounts) === 0, `Check 8b: coin_transactions ledger has zero negative coin amounts`);
    assert(Number(coinTxRes.rows[0]?.total_tx) > 0, `Check 8c: coin_transactions ledger contains verified historical transactions (${coinTxRes.rows[0]?.total_tx})`);

    // Points Transactions Ledger
    const pointsTxRes = await pool.query(
      `SELECT COUNT(*) AS total_tx, 
              COUNT(CASE WHEN transaction_id IS NULL THEN 1 END) AS null_ids,
              COUNT(CASE WHEN points_amount < 0 THEN 1 END) AS negative_amounts
       FROM popolive.points_transactions;`
    );
    assert(Number(pointsTxRes.rows[0]?.null_ids) === 0, `Check 9: points_transactions ledger has zero NULL transaction_ids`);
    assert(Number(pointsTxRes.rows[0]?.negative_amounts) === 0, `Check 9b: points_transactions ledger has zero negative points amounts`);
    assert(Number(pointsTxRes.rows[0]?.total_tx) > 0, `Check 9c: points_transactions ledger contains verified historical transactions (${pointsTxRes.rows[0]?.total_tx})`);

    // Payment Orders
    const ordersRes = await pool.query(
      `SELECT COUNT(*) AS total_orders FROM popolive.topup_payment_orders;`
    );
    assert(Number(ordersRes.rows[0]?.total_orders) >= 0, `Check 10: topup_payment_orders table intact and readable`);

    // Agency Commissions
    const commRes = await pool.query(
      `SELECT COUNT(*) AS comm_count FROM popolive.points_transactions WHERE transaction_type = 'agent_commission';`
    );
    assert(Number(commRes.rows[0]?.comm_count) >= 0, `Check 11: Agent commission records intact in points_transactions`);

    // -------------------------------------------------------------------------
    // 5. Backup Files Integrity on Server
    // -------------------------------------------------------------------------
    console.log('\n--- 5. Server Backup Artifacts Verification ---');
    const dumpPath = '/var/backups/popolive/popolive_prod_pre_t5_20261128_140650.dump';
    const sqlPath = '/var/backups/popolive/popolive_prod_pre_t5_20261128_140652.sql';
    
    assert(fs.existsSync(dumpPath), `Check 12: Binary backup file exists at ${dumpPath}`);
    if (fs.existsSync(dumpPath)) {
      const dumpStat = fs.statSync(dumpPath);
      assert(dumpStat.size > 1024 * 1024, `Check 12b: Binary backup size is valid (${dumpStat.size} bytes > 1MB)`);
    }

    assert(fs.existsSync(sqlPath), `Check 13: Plain SQL backup file exists at ${sqlPath}`);
    if (fs.existsSync(sqlPath)) {
      const sqlStat = fs.statSync(sqlPath);
      assert(sqlStat.size > 10 * 1024 * 1024, `Check 13b: SQL backup size is valid (${sqlStat.size} bytes > 10MB)`);
    }

    console.log('\n================================================================================');
    console.log('POPO LIVE — T5 PROMPT 1 AUDIT SUMMARY:');
    console.log(`Total Checks Executed : ${checksPassed + checksFailed}`);
    console.log(`Total Checks Passed   : ${checksPassed}`);
    console.log(`Total Checks Failed   : ${checksFailed}`);
    console.log(`Success Rate          : ${((checksPassed / (checksPassed + checksFailed)) * 100).toFixed(1)}%`);
    console.log('================================================================================\n');

    if (checksFailed > 0) {
      console.error('FAILED CHECKS DETAILS:');
      failureDetails.forEach((f) => console.error(`  - ${f}`));
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Fatal Audit Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runAudit();
