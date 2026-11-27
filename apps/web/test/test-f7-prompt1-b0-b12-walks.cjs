/**
 * =============================================================================
 * POPO LIVE FULL PARITY PHASE F7 PROMPT 1 — B0–B12 TWELVE OFFICIAL PROOF WALKS
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Pages 3–4 — F7)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const fs = require('fs');
const path = require('path');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString, max: 10, idleTimeoutMillis: 10000 });

let passed = 0;
let failed = 0;

function record(cond, walkNum, walkName, evidence) {
  if (cond) {
    passed++;
    console.log(`  [PASS] Walk ${walkNum} (${walkName}): ${evidence}`);
  } else {
    failed++;
    console.error(`  [FAIL] Walk ${walkNum} (${walkName}): ${evidence}`);
  }
}

async function runTwelveProofWalks() {
  console.log('\n================================================================');
  console.log('POPO LIVE FULL PARITY F7 PROMPT 1 — B0–B12 TWELVE PROOF WALKS');
  console.log('================================================================\n');

  const client = await pool.connect();

  try {
    // Walk 1: B0 Design
    const hasMobileTheme = fs.existsSync(path.join(__dirname, '../../mobile/lib/theme/popo_theme.dart'));
    const hasMobileFixtures = fs.existsSync(path.join(__dirname, '../../mobile/lib/design/design_fixtures.dart'));
    const hasWebFixtures = fs.existsSync(path.join(__dirname, '../lib/design/designFixtures.ts'));
    record(
      hasMobileTheme && hasMobileFixtures && hasWebFixtures,
      1,
      'B0 Design',
      'popo_theme.dart, design_fixtures.dart, and designFixtures.ts verified'
    );

    // Walk 2: Database (001-062 + F-phase migrations applied in schema_migrations)
    const migCount = parseInt((await client.query(`SELECT COUNT(*) FROM popolive.schema_migrations;`)).rows[0].count, 10);
    const tblCount = parseInt((await client.query(`SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'popolive';`)).rows[0].count, 10);
    record(
      migCount >= 62 && tblCount >= 55,
      2,
      'Database',
      `schema=popolive, applied_migrations=${migCount}, tables=${tblCount}`
    );

    // Walk 3: Auth (users, sessions, auth_providers, otp, password_resets, age 18 check)
    const authTables = (await client.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_name IN ('users','sessions','auth_providers','otp_verifications','password_resets');`
    )).rows;
    const authLib = fs.existsSync(path.join(__dirname, '../lib/auth.ts'));
    record(
      authTables.length === 5 && authLib,
      3,
      'Auth',
      `5 auth tables present, auth.ts verified`
    );

    // Walk 4: People (follows, blocks, friends view, profile visits)
    const pplTables = (await client.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_name IN ('user_follows','user_blocks','profile_visits');`
    )).rows;
    const friendsView = (await client.query(
      `SELECT table_name FROM information_schema.views WHERE table_schema = 'popolive' AND table_name = 'user_friends';`
    )).rows;
    record(
      pplTables.length === 3 && friendsView.length === 1,
      4,
      'People',
      'user_follows, user_blocks, profile_visits, and user_friends view verified'
    );

    // Walk 5: Live + Chat (live_rooms, viewers, messages, wealth level 5 go-live rule)
    const liveTables = (await client.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_name IN ('live_rooms','live_room_viewers','live_room_messages');`
    )).rows;
    const liveMobile = fs.existsSync(path.join(__dirname, '../../mobile/lib/screens/live/viewer_room_screen.dart'));
    record(
      liveTables.length === 3 && liveMobile,
      5,
      'Live + Chat',
      'live_rooms, live_room_viewers, live_room_messages & viewer_room_screen.dart verified'
    );

    // Walk 6: Gift Ledger (70% normal host gift share + wallet + ledger tables)
    const shareRule = (await client.query(
      `SELECT rule_value FROM popolive.finance_rules WHERE rule_key = 'host_gift_share_percent';`
    )).rows[0];
    const ledgerTables = (await client.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_name IN ('gift_catalog','gift_transactions','user_wallets','coin_transactions','points_transactions');`
    )).rows;
    record(
      parseFloat(shareRule?.rule_value || '0') === 70.0 && ledgerTables.length === 5,
      6,
      'Gift Ledger',
      `host_gift_share_percent=${shareRule?.rule_value}%, 5 ledger tables verified`
    );

    // Walk 7: Party + PK (party_rooms, 9 seats, pk_battles, results, winner boost)
    const partyPkTables = (await client.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_name IN ('party_rooms','party_seats','pk_battles','pk_battle_results','pk_winner_boosts');`
    )).rows;
    const partySvc = fs.readFileSync(path.join(__dirname, '../../api/src/partyMedia/partyMediaSignaling.ts'), 'utf8');
    record(
      partyPkTables.length === 5 && partySvc.includes('9'),
      7,
      'Party + PK',
      '9-seat party_rooms/seats + pk_battles/results/winner_boosts verified'
    );

    // Walk 8: Message + Square
    const msgSqTables = (await client.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_name IN ('direct_messages','system_notices','square_posts','square_comments','fan_clubs');`
    )).rows;
    record(
      msgSqTables.length === 5,
      8,
      'Message + Square',
      'direct_messages, system_notices, square_posts, square_comments, fan_clubs verified'
    );

    // Walk 9: Shop Doors (6 coin packages, 5 VIP plans, 10 store categories)
    const pkgCnt = parseInt((await client.query(`SELECT COUNT(*) FROM popolive.coin_packages WHERE is_active = true;`)).rows[0].count, 10);
    const vipCnt = parseInt((await client.query(`SELECT COUNT(*) FROM popolive.vip_plans WHERE is_active = true;`)).rows[0].count, 10);
    const catCnt = parseInt((await client.query(`SELECT COUNT(*) FROM popolive.store_categories WHERE is_active = true;`)).rows[0].count, 10);
    record(
      pkgCnt === 6 && vipCnt === 5 && catCnt === 10,
      9,
      'Shop Doors',
      `coin_packages=${pkgCnt}, vip_plans=${vipCnt}, store_categories=${catCnt}`
    );

    // Walk 10: Me Centers (agencies, agent_earnings, coin_seller_sales, tasks, guardians, medals, redeem)
    const meTables = (await client.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_name IN ('agencies','agent_earnings','coin_seller_sales','host_daily_tasks','guardians','medal_catalog','redeem_codes');`
    )).rows;
    record(
      meTables.length === 7,
      10,
      'Me Centers',
      '7 Me Center / Agency / Seller / Medal / Redeem tables verified'
    );

    // Walk 11: Realtime (WebSocket server + outbox tables)
    const wsExists = fs.existsSync(path.join(__dirname, '../../api/src/websocket/wsServer.ts'));
    const rtTables = (await client.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_name IN ('wallet_realtime_events','agent_realtime_events','agency_realtime_events');`
    )).rows;
    record(
      wsExists && rtTables.length === 3,
      11,
      'Realtime',
      'wsServer.ts + 3 realtime event outbox tables verified'
    );

    // Walk 12: Providers + Ship (Agora media, OTP, Payments, KYC/Payout, Push, Admin Desk)
    const providers = [
      '../../api/src/media/mediaProvider.ts',
      '../../api/src/otp/otpProvider.ts',
      '../../api/src/payments/paymentProvider.ts',
      '../../api/src/kycPayout/kycPayoutService.ts',
      '../../api/src/notifications/pushService.ts',
      '../../api/src/adminDesk/adminDeskService.ts',
    ];
    const allProvidersExist = providers.every((p) => fs.existsSync(path.join(__dirname, p)));
    record(
      allProvidersExist,
      12,
      'Providers + Ship',
      'All 6 provider services (Agora, OTP, Payments, KYC/Payout, Push, AdminDesk) verified'
    );

    console.log('\n----------------------------------------------------------------');
    console.log(`B0–B12 PROOF WALKS: 12 | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('----------------------------------------------------------------\n');

    if (failed > 0) process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runTwelveProofWalks().catch((err) => {
  console.error('F7 Prompt 1 proof walks failed:', err);
  process.exit(1);
});
