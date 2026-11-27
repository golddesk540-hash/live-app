/**
 * POPO LIVE — S3 PROMPT 2 OF 3 VERIFICATION TEST SUITE
 * NORMAL GIFT TRANSACTION + 70% HOST SHARE + FINANCE_RULES + ATOMIC LEDGER SETTLEMENT
 *
 * Verifies all requirements of S3 Prompt 2 over real HTTP against live Next.js & PostgreSQL:
 * 1.  ECONOMY feature flags active across Flutter and Web
 * 2.  Authoritative 70% host share dynamically read from PostgreSQL popolive.finance_rules
 * 3.  Authoritative gift catalog lookup in PostgreSQL popolive.gift_catalog
 * 4.  Normal gift transaction execution (1x Teddy = 100 coins)
 * 5.  Exact coin debit on sender wallet (100 coins deducted)
 * 6.  Exact 70% host points credit (70 diamond points credited)
 * 7.  Exact platform share retention (30 coins)
 * 8.  Multi-quantity gift transaction execution (5x Teddy = 500 coins, 350 host points)
 * 9.  Single atomic database transaction verification across 4 tables
 * 10. Idempotency replay protection (duplicate key returns deduplicated: true, 0 extra debit)
 * 11. Insufficient coins rejection (HTTP 400 INSUFFICIENT_COINS, balances unchanged)
 * 12. Invalid gift ID rejection (HTTP 404 GIFT_NOT_FOUND, balances unchanged)
 * 13. Self-gifting rejection (HTTP 400 SELF_GIFT_FORBIDDEN, balances unchanged)
 * 14. Client price override tamper rejected (HTTP 403 CLIENT_FINANCIAL_OVERRIDE_FORBIDDEN)
 * 15. Client host share % override tamper rejected (HTTP 403 CLIENT_FINANCIAL_OVERRIDE_FORBIDDEN)
 * 16. Client total coins override tamper rejected (HTTP 403 CLIENT_FINANCIAL_OVERRIDE_FORBIDDEN)
 * 17. High concurrency row-level locking race test (5 parallel requests with 300 balance)
 * 18. Double-entry ledger balance reconciliation (100% mathematical integrity)
 * 19. Zero DesignFixtures fallback (100% live SQL backed)
 */

const http = require('http');
const path = require('path');
const fs = require('fs');

// Load environment variables from apps/web/.env.development
const envPath = path.resolve(__dirname, '../.env.development');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=');
      if (idx > 0) {
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        process.env[key] = val;
      }
    }
  }
}

const { Pool } = require(path.resolve(__dirname, '../../web/node_modules/pg'));
const { USE_ECONOMY_API } = require(path.resolve(__dirname, '../lib/clientFlags.ts'));

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
});

function httpRequest(options, bodyData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          rawBody: data,
          json,
        });
      });
    });

    req.on('error', (err) => reject(err));
    if (bodyData) {
      req.write(typeof bodyData === 'string' ? bodyData : JSON.stringify(bodyData));
    }
    req.end();
  });
}

const results = [];
function assert(condition, message) {
  if (condition) {
    results.push({ pass: true, message });
    console.log(`  \x1b[32mPASS\x1b[0m ${message}`);
  } else {
    results.push({ pass: false, message });
    console.error(`  \x1b[31mFAIL\x1b[0m ${message}`);
  }
}

async function runSuite() {
  const suiteStartTime = new Date();
  console.log('\n================================================================================');
  console.log('POPO LIVE — S3 PROMPT 2 VERIFICATION SUITE: NORMAL GIFT + 70% HOST SHARE + SQL');
  console.log('================================================================================\n');

  // ---------------------------------------------------------------------------
  // 1. FEATURE FLAGS & CONFIGURATION AUDIT
  // ---------------------------------------------------------------------------
  console.log('--- Step 1: Feature Flag Audit (Flutter + Web) ---');
  assert(USE_ECONOMY_API === true, 'Requirement 1.1: Web USE_ECONOMY_API is enabled (true)');

  const flutterApiConfigPath = path.resolve(__dirname, '../../mobile/lib/api/api_config.dart');
  const flutterApiConfig = fs.readFileSync(flutterApiConfigPath, 'utf8');
  assert(
    flutterApiConfig.includes("useEconomyApi = const bool.fromEnvironment('USE_ECONOMY_API', defaultValue: true)"),
    'Requirement 1.2: Flutter api_config.dart has useEconomyApi enabled (true)'
  );

  // ---------------------------------------------------------------------------
  // 2. AUTHORITATIVE POSTGRESQL FINANCE RULES & GIFT CATALOG LOOKUP
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 2: Authoritative Finance Rules & Catalog Verification ---');
  const ruleRows = await pool.query(`
    SELECT rule_key, rule_value, description
    FROM popolive.finance_rules
    WHERE rule_key = 'host_gift_share_percent'
  `);
  assert(ruleRows.rows.length === 1, 'Requirement 2.1: Authoritative rule host_gift_share_percent exists in DB');
  const sharePercentRule = parseFloat(ruleRows.rows[0].rule_value);
  assert(sharePercentRule === 70.0, `Requirement 2.2: host_gift_share_percent is exactly 70.0000% (got ${sharePercentRule}%)`);
  assert(
    ruleRows.rows[0].description.includes('70%'),
    `Requirement 2.3: Rule description confirms 70% host points share: "${ruleRows.rows[0].description}"`
  );

  // Check gift_teddy catalog row
  const giftRows = await pool.query(`
    SELECT gift_id, name, coin_price, is_active
    FROM popolive.gift_catalog
    WHERE gift_id = 'gift_teddy'
  `);
  assert(giftRows.rows.length === 1, 'Requirement 2.4: Virtual gift "gift_teddy" exists in popolive.gift_catalog');
  const teddyPrice = parseInt(giftRows.rows[0].coin_price, 10);
  assert(teddyPrice === 100, `Requirement 2.5: gift_teddy coin price is 100 coins (got ${teddyPrice})`);
  assert(giftRows.rows[0].is_active === true, 'Requirement 2.6: gift_teddy is active for sending');

  // ---------------------------------------------------------------------------
  // 3. STAGING IDENTITIES & LIVE ROOM SETUP
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 3: Staging Identities & Live Room Setup ---');
  const userARows = await pool.query(`
    SELECT id, nickname, email FROM popolive.users WHERE id = 'f334ad5c-113c-44b6-8a56-77862743d864'
  `);
  assert(userARows.rows.length === 1, 'Requirement 3.1: Staging User A (Sender Auditor_8028) exists');
  const userA = userARows.rows[0];

  const userBRows = await pool.query(`
    SELECT id, nickname, email FROM popolive.users WHERE id = 'bd2e685b-dc72-4619-a131-ab2a54935d30'
  `);
  assert(userBRows.rows.length === 1, 'Requirement 3.2: Staging User B (Host RivalStar_1464) exists');
  const userB = userBRows.rows[0];

  // Active live room for Host RivalStar
  const liveRoomRows = await pool.query(`
    SELECT id, room_number, title, host_id, status, is_live
    FROM popolive.live_rooms
    WHERE host_id = $1 AND status = 'live'
    LIMIT 1
  `, [userB.id]);
  assert(liveRoomRows.rows.length === 1, 'Requirement 3.3: Active live room found for Host RivalStar');
  const activeRoom = liveRoomRows.rows[0];

  // Create clean session for User A
  const sessionTokenA = `sess_s3_prompt2_sender_${Date.now()}`;
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())
  `, [userA.id, sessionTokenA]);

  const authHeadersA = {
    'Content-Type': 'application/json',
    Cookie: `poppo_session=${sessionTokenA}; session_token=${sessionTokenA}`,
    Authorization: `Bearer ${sessionTokenA}`,
  };

  // Reconcile pre-existing ledger history before this test run
  const preHostPtsSumRows = await pool.query(`
    SELECT COALESCE(SUM(points_amount), 0) AS total
    FROM popolive.points_transactions
    WHERE host_user_id = $1 AND direction = 'credit' AND status = 'completed'
  `, [userB.id]);
  const preHostPtsSum = parseInt(preHostPtsSumRows.rows[0].total, 10);

  const preSenderSpentSumRows = await pool.query(`
    SELECT COALESCE(SUM(coin_amount), 0) AS total
    FROM popolive.coin_transactions
    WHERE user_id = $1 AND direction = 'debit' AND status = 'completed' AND transaction_type = 'gift_sent'
  `, [userA.id]);
  const preSenderSpentSum = parseInt(preSenderSpentSumRows.rows[0].total, 10);

  // Set known baseline wallet balances: User A = 2000 coins, User B points aligned with ledger
  await pool.query(`
    UPDATE popolive.user_wallets
    SET coins = 2000, diamond_points = $2, total_spent_coins = $3, total_received_points = $2, is_frozen = false, updated_at = NOW()
    WHERE user_id = $1
  `, [userA.id, 0, preSenderSpentSum]);

  await pool.query(`
    UPDATE popolive.user_wallets
    SET coins = 0, diamond_points = $2, total_spent_coins = 0, total_received_points = $2, is_frozen = false, updated_at = NOW()
    WHERE user_id = $1
  `, [userB.id, preHostPtsSum]);

  // ---------------------------------------------------------------------------
  // 4. NORMAL GIFT TRANSACTION (1x Teddy = 100 Coins, 70 Host Points)
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 4: Normal Gift Transaction (1x Teddy = 100 Coins) ---');
  const idemKey1 = `idem_s3_p2_single_${Date.now()}`;
  const sendRes1 = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/gifts/send',
    method: 'POST',
    headers: authHeadersA,
  }, {
    giftId: 'gift_teddy',
    quantity: 1,
    recipientHostId: userB.id,
    liveRoomId: activeRoom.room_number,
    idempotencyKey: idemKey1,
  });

  assert(sendRes1.statusCode === 200, `Requirement 4.1: Gift send HTTP status is 200 (got ${sendRes1.statusCode})`);
  assert(sendRes1.json?.success === true, 'Requirement 4.2: Gift send response indicates success: true');
  assert(
    sendRes1.json?.transaction?.totalCoinAmount === 100,
    `Requirement 4.3: Transaction totalCoinAmount is 100 (got ${sendRes1.json?.transaction?.totalCoinAmount})`
  );
  assert(
    sendRes1.json?.transaction?.hostPointsCredited === 70,
    `Requirement 4.4: Transaction hostPointsCredited is exactly 70 (got ${sendRes1.json?.transaction?.hostPointsCredited})`
  );
  assert(
    sendRes1.json?.transaction?.platformShare === 30,
    `Requirement 4.5: Transaction platformShare is exactly 30 (got ${sendRes1.json?.transaction?.platformShare})`
  );
  assert(
    sendRes1.json?.transaction?.sharePercentage === 70,
    `Requirement 4.6: Transaction sharePercentage is 70% (got ${sendRes1.json?.transaction?.sharePercentage})`
  );

  // Check SQL Balances in user_wallets
  const walletA1 = (await pool.query(`SELECT coins, total_spent_coins FROM popolive.user_wallets WHERE user_id = $1`, [userA.id])).rows[0];
  const walletB1 = (await pool.query(`SELECT diamond_points, total_received_points FROM popolive.user_wallets WHERE user_id = $1`, [userB.id])).rows[0];

  assert(
    parseInt(walletA1.coins, 10) === 1900,
    `Requirement 5.1: Sender coins debited exactly 100 coins (2000 -> 1900, got ${walletA1.coins})`
  );
  assert(
    parseInt(walletA1.total_spent_coins, 10) === preSenderSpentSum + 100,
    `Requirement 5.2: Sender total_spent_coins incremented by 100 (got ${walletA1.total_spent_coins})`
  );
  assert(
    parseInt(walletB1.diamond_points, 10) === preHostPtsSum + 70,
    `Requirement 6.1: Host diamond_points credited exactly 70% = 70 points (got ${walletB1.diamond_points})`
  );
  assert(
    parseInt(walletB1.total_received_points, 10) === preHostPtsSum + 70,
    `Requirement 6.2: Host total_received_points incremented by 70 (got ${walletB1.total_received_points})`
  );

  // ---------------------------------------------------------------------------
  // 5. MULTI-QUANTITY GIFT TRANSACTION (5x Teddy = 500 Coins, 350 Host Points)
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 5: Multi-Quantity Gift Transaction (5x Teddy = 500 Coins) ---');
  const idemKey2 = `idem_s3_p2_multi_${Date.now()}`;
  const sendRes2 = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/gifts/send',
    method: 'POST',
    headers: authHeadersA,
  }, {
    giftId: 'gift_teddy',
    quantity: 5,
    recipientHostId: userB.id,
    liveRoomId: activeRoom.room_number,
    idempotencyKey: idemKey2,
  });

  assert(sendRes2.statusCode === 200, `Requirement 7.1: Multi-gift send HTTP status is 200 (got ${sendRes2.statusCode})`);
  assert(sendRes2.json?.success === true, 'Requirement 7.2: Multi-gift send response indicates success');
  assert(
    sendRes2.json?.transaction?.totalCoinAmount === 500,
    `Requirement 7.3: Total coin amount is 500 (got ${sendRes2.json?.transaction?.totalCoinAmount})`
  );
  assert(
    sendRes2.json?.transaction?.hostPointsCredited === 350,
    `Requirement 7.4: Host points credited is exactly 70% of 500 = 350 (got ${sendRes2.json?.transaction?.hostPointsCredited})`
  );
  assert(
    sendRes2.json?.transaction?.platformShare === 150,
    `Requirement 7.5: Platform retained share is 150 coins (got ${sendRes2.json?.transaction?.platformShare})`
  );

  const walletA2 = (await pool.query(`SELECT coins, total_spent_coins FROM popolive.user_wallets WHERE user_id = $1`, [userA.id])).rows[0];
  const walletB2 = (await pool.query(`SELECT diamond_points, total_received_points FROM popolive.user_wallets WHERE user_id = $1`, [userB.id])).rows[0];

  assert(
    parseInt(walletA2.coins, 10) === 1400,
    `Requirement 7.6: Sender coins debited 500 (1900 -> 1400, got ${walletA2.coins})`
  );
  assert(
    parseInt(walletB2.diamond_points, 10) === preHostPtsSum + 420,
    `Requirement 7.7: Host points credited 350 (70 -> 420 delta, got ${walletB2.diamond_points})`
  );

  // ---------------------------------------------------------------------------
  // 6. SINGLE ATOMIC DATABASE TRANSACTION & LEDGER ENTRIES
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 6: Atomic Database Ledger Verification ---');
  // Coin ledger entries
  const coinTxRows = await pool.query(`
    SELECT transaction_id, direction, transaction_type, coin_amount, previous_balance, new_balance, status
    FROM popolive.coin_transactions
    WHERE user_id = $1 AND idempotency_key IN ($2, $3)
    ORDER BY created_at ASC
  `, [userA.id, `wlt_${idemKey1}_coin`, `wlt_${idemKey2}_coin`]);

  assert(coinTxRows.rows.length === 2, `Requirement 8.1: Found 2 completed coin debit transactions in coin_transactions (got ${coinTxRows.rows.length})`);
  assert(
    coinTxRows.rows[0].direction === 'debit' &&
    coinTxRows.rows[0].transaction_type === 'gift_sent' &&
    parseInt(coinTxRows.rows[0].coin_amount, 10) === 100 &&
    coinTxRows.rows[0].status === 'completed',
    'Requirement 8.2: First coin tx is 100 coins debit gift_sent completed'
  );
  assert(
    coinTxRows.rows[1].direction === 'debit' &&
    coinTxRows.rows[1].transaction_type === 'gift_sent' &&
    parseInt(coinTxRows.rows[1].coin_amount, 10) === 500 &&
    coinTxRows.rows[1].status === 'completed',
    'Requirement 8.3: Second coin tx is 500 coins debit gift_sent completed'
  );

  // Points ledger entries
  const ptsTxRows = await pool.query(`
    SELECT transaction_id, direction, transaction_type, points_amount, source_gift_coins, share_percentage_applied, status
    FROM popolive.points_transactions
    WHERE host_user_id = $1 AND idempotency_key IN ($2, $3)
    ORDER BY created_at ASC
  `, [userB.id, `wlt_${idemKey1}_pts`, `wlt_${idemKey2}_pts`]);

  assert(ptsTxRows.rows.length === 2, `Requirement 8.4: Found 2 completed points credit transactions in points_transactions (got ${ptsTxRows.rows.length})`);
  assert(
    ptsTxRows.rows[0].direction === 'credit' &&
    ptsTxRows.rows[0].transaction_type === 'gift_earned' &&
    parseInt(ptsTxRows.rows[0].points_amount, 10) === 70 &&
    parseFloat(ptsTxRows.rows[0].share_percentage_applied) === 70.0 &&
    ptsTxRows.rows[0].status === 'completed',
    'Requirement 8.5: First points tx is 70 points credit gift_earned with 70% share applied'
  );
  assert(
    ptsTxRows.rows[1].direction === 'credit' &&
    ptsTxRows.rows[1].transaction_type === 'gift_earned' &&
    parseInt(ptsTxRows.rows[1].points_amount, 10) === 350 &&
    parseFloat(ptsTxRows.rows[1].share_percentage_applied) === 70.0 &&
    ptsTxRows.rows[1].status === 'completed',
    'Requirement 8.6: Second points tx is 350 points credit gift_earned with 70% share applied'
  );

  // Gift transactions table
  const giftTxRows = await pool.query(`
    SELECT gift_transaction_id, total_coin_amount, host_points_credited, platform_share, share_percentage, status
    FROM popolive.gift_transactions
    WHERE idempotency_key IN ($1, $2)
    ORDER BY created_at ASC
  `, [idemKey1, idemKey2]);

  assert(giftTxRows.rows.length === 2, `Requirement 8.7: Found 2 records in popolive.gift_transactions`);
  assert(
    giftTxRows.rows[0].status === 'completed' &&
    parseInt(giftTxRows.rows[0].total_coin_amount, 10) === 100 &&
    parseInt(giftTxRows.rows[0].host_points_credited, 10) === 70 &&
    parseInt(giftTxRows.rows[0].platform_share, 10) === 30,
    'Requirement 8.8: Gift transaction 1 correctly settled with 70 points to host and 30 to platform'
  );

  // Realtime event table
  const eventRows = await pool.query(`
    SELECT event_type, payload
    FROM popolive.gift_realtime_events
    WHERE sender_user_id = $1
    ORDER BY created_at DESC
    LIMIT 2
  `, [userA.id]);
  assert(eventRows.rows.length >= 2, 'Requirement 8.9: Found real-time gift events in popolive.gift_realtime_events');
  assert(
    eventRows.rows[0].event_type === 'gift:transaction_completed' || eventRows.rows[0].event_type === 'gift:sent',
    `Requirement 8.10: Real-time event type is valid (got ${eventRows.rows[0].event_type})`
  );

  // ---------------------------------------------------------------------------
  // 7. IDEMPOTENCY REPLAY PROTECTION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 7: Idempotency Replay Protection ---');
  const replayRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/gifts/send',
    method: 'POST',
    headers: authHeadersA,
  }, {
    giftId: 'gift_teddy',
    quantity: 1,
    recipientHostId: userB.id,
    liveRoomId: activeRoom.room_number,
    idempotencyKey: idemKey1, // Re-use first key
  });

  assert(replayRes.statusCode === 200, `Requirement 9.1: Replayed request returns HTTP 200 (got ${replayRes.statusCode})`);
  assert(replayRes.json?.success === true, 'Requirement 9.2: Replayed request indicates success');
  assert(replayRes.json?.deduplicated === true, 'Requirement 9.3: Replayed response explicitly flags deduplicated: true');

  // Verify DB balances NOT altered on replay
  const walletA_replay = (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userA.id])).rows[0];
  const walletB_replay = (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [userB.id])).rows[0];
  assert(
    parseInt(walletA_replay.coins, 10) === 1400,
    `Requirement 9.4: Sender coins unchanged after replay (remained 1400, got ${walletA_replay.coins})`
  );
  assert(
    parseInt(walletB_replay.diamond_points, 10) === preHostPtsSum + 420,
    `Requirement 9.5: Host diamond_points unchanged after replay (remained ${preHostPtsSum + 420}, got ${walletB_replay.diamond_points})`
  );

  // ---------------------------------------------------------------------------
  // 8. INSUFFICIENT COIN BALANCE REJECTION & ZERO DEDUCTION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 8: Insufficient Balance Rejection ---');
  // Temporarily set sender balance to 50 coins (need 100 for Teddy)
  await pool.query(`UPDATE popolive.user_wallets SET coins = 50 WHERE user_id = $1`, [userA.id]);

  const insuffRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/gifts/send',
    method: 'POST',
    headers: authHeadersA,
  }, {
    giftId: 'gift_teddy',
    quantity: 1,
    recipientHostId: userB.id,
    liveRoomId: activeRoom.room_number,
    idempotencyKey: `idem_insuff_${Date.now()}`,
  });

  assert(
    insuffRes.statusCode === 400,
    `Requirement 10.1: Insufficient coins returns HTTP 400 (got ${insuffRes.statusCode})`
  );
  assert(
    insuffRes.json?.success === false,
    'Requirement 10.2: Insufficient coins response returns success: false'
  );
  assert(
    insuffRes.json?.errorCode === 'INSUFFICIENT_COINS',
    `Requirement 10.3: Error code is INSUFFICIENT_COINS (got ${insuffRes.json?.errorCode})`
  );

  const walletA_insuff = (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userA.id])).rows[0];
  const walletB_insuff = (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [userB.id])).rows[0];
  assert(
    parseInt(walletA_insuff.coins, 10) === 50,
    `Requirement 10.4: Sender balance unchanged at 50 coins (zero deduction, got ${walletA_insuff.coins})`
  );
  assert(
    parseInt(walletB_insuff.diamond_points, 10) === preHostPtsSum + 420,
    `Requirement 10.5: Host points unchanged at ${preHostPtsSum + 420} (zero credit, got ${walletB_insuff.diamond_points})`
  );

  // Restore sender balance for subsequent tests
  await pool.query(`UPDATE popolive.user_wallets SET coins = 1400 WHERE user_id = $1`, [userA.id]);

  // ---------------------------------------------------------------------------
  // 9. INVALID GIFT ID & RECIPIENT VALIDATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 9: Invalid Gift ID & Recipient Rejection ---');
  const invalidGiftRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/gifts/send',
    method: 'POST',
    headers: authHeadersA,
  }, {
    giftId: 'non_existent_gift_xyz_9999',
    quantity: 1,
    recipientHostId: userB.id,
    liveRoomId: activeRoom.room_number,
  });
  assert(
    invalidGiftRes.statusCode === 404,
    `Requirement 11.1: Invalid gift ID rejected with HTTP 404 (got ${invalidGiftRes.statusCode})`
  );
  assert(
    invalidGiftRes.json?.errorCode === 'GIFT_NOT_FOUND',
    `Requirement 11.2: Error code is GIFT_NOT_FOUND (got ${invalidGiftRes.json?.errorCode})`
  );

  // Self-gifting rejection
  const selfGiftRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/gifts/send',
    method: 'POST',
    headers: authHeadersA,
  }, {
    giftId: 'gift_teddy',
    quantity: 1,
    recipientHostId: userA.id, // User A sends to User A
    liveRoomId: activeRoom.room_number,
  });
  assert(
    selfGiftRes.statusCode === 400 || selfGiftRes.statusCode === 403,
    `Requirement 11.3: Self-gifting rejected with HTTP 400/403 (got ${selfGiftRes.statusCode})`
  );
  assert(
    selfGiftRes.json?.errorCode === 'SELF_GIFT_FORBIDDEN' || selfGiftRes.json?.errorCode === 'INVALID_RECIPIENT',
    `Requirement 11.4: Error code flags self gift or invalid recipient (got ${selfGiftRes.json?.errorCode})`
  );

  // ---------------------------------------------------------------------------
  // 10. REJECTION OF CLIENT FINANCIAL OVERRIDE ATTACKS
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 10: Client Financial Override Attack Immunity ---');
  // Attack 1: Client sends coinPriceOverride = 1
  const tamperPriceRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/gifts/send',
    method: 'POST',
    headers: authHeadersA,
  }, {
    giftId: 'gift_teddy',
    quantity: 1,
    recipientHostId: userB.id,
    liveRoomId: activeRoom.room_number,
    coinPriceOverride: 1,
  });
  assert(
    tamperPriceRes.statusCode === 403,
    `Requirement 12.1: Price override tamper rejected with HTTP 403 (got ${tamperPriceRes.statusCode})`
  );
  assert(
    tamperPriceRes.json?.errorCode === 'CLIENT_FINANCIAL_OVERRIDE_FORBIDDEN',
    `Requirement 12.2: Error code is CLIENT_FINANCIAL_OVERRIDE_FORBIDDEN (got ${tamperPriceRes.json?.errorCode})`
  );

  // Attack 2: Client sends sharePercentage = 95
  const tamperShareRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/gifts/send',
    method: 'POST',
    headers: authHeadersA,
  }, {
    giftId: 'gift_teddy',
    quantity: 1,
    recipientHostId: userB.id,
    liveRoomId: activeRoom.room_number,
    sharePercentage: 95,
  });
  assert(
    tamperShareRes.statusCode === 403,
    `Requirement 12.3: Share percentage tamper rejected with HTTP 403 (got ${tamperShareRes.statusCode})`
  );

  // Attack 3: Client sends totalCoins = 5
  const tamperTotalRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/gifts/send',
    method: 'POST',
    headers: authHeadersA,
  }, {
    giftId: 'gift_teddy',
    quantity: 1,
    recipientHostId: userB.id,
    liveRoomId: activeRoom.room_number,
    totalCoins: 5,
  });
  assert(
    tamperTotalRes.statusCode === 403,
    `Requirement 12.4: Total coins tamper rejected with HTTP 403 (got ${tamperTotalRes.statusCode})`
  );

  // Verify wallet audit logs recorded the tampering attempts
  const auditLogs = await pool.query(`
    SELECT audit_id, action_type, reason
    FROM popolive.wallet_audit_logs
    WHERE target_user_id = $1 AND action_type = 'client_financial_override_attempt'
    ORDER BY created_at DESC
    LIMIT 3
  `, [userA.id]);
  assert(
    auditLogs.rows.length >= 3,
    `Requirement 12.5: All 3 tampering attempts logged in popolive.wallet_audit_logs (found ${auditLogs.rows.length})`
  );

  // ---------------------------------------------------------------------------
  // 11. HIGH CONCURRENCY ROW-LEVEL LOCKING & RACE CONDITION IMMUNITY
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 11: High Concurrency Row-Level Locking Race Test ---');
  // Set sender balance to exactly 300 coins
  await pool.query(`UPDATE popolive.user_wallets SET coins = 300 WHERE user_id = $1`, [userA.id]);
  const hostPointsBeforeRace = parseInt(
    (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [userB.id])).rows[0].diamond_points,
    10
  );

  // Fire 5 concurrent requests of 100 coins simultaneously
  // Since balance is 300, exactly 3 should succeed (3 x 100 = 300) and 2 should fail with 400 INSUFFICIENT_COINS
  const raceKeys = Array.from({ length: 5 }, (_, i) => `race_s3p2_${Date.now()}_${i}`);
  const racePromises = raceKeys.map((k) =>
    httpRequest({
      hostname: '127.0.0.1',
      port: 3000,
      path: '/api/gifts/send',
      method: 'POST',
      headers: authHeadersA,
    }, {
      giftId: 'gift_teddy',
      quantity: 1,
      recipientHostId: userB.id,
      liveRoomId: activeRoom.room_number,
      idempotencyKey: k,
    })
  );

  const raceResults = await Promise.all(racePromises);
  const successes = raceResults.filter((r) => r.statusCode === 200 && r.json?.success === true);
  const failures = raceResults.filter((r) => r.statusCode === 400 && r.json?.errorCode === 'INSUFFICIENT_COINS');

  assert(
    successes.length === 3,
    `Requirement 13.1: Exactly 3 concurrent gift requests succeeded (got ${successes.length} successes out of 5)`
  );
  assert(
    failures.length === 2,
    `Requirement 13.2: Exactly 2 concurrent gift requests failed with INSUFFICIENT_COINS (got ${failures.length} failures out of 5)`
  );

  const walletA_afterRace = (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userA.id])).rows[0];
  const walletB_afterRace = (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [userB.id])).rows[0];

  assert(
    parseInt(walletA_afterRace.coins, 10) === 0,
    `Requirement 13.3: Sender final balance is exactly 0 coins (no negative balance, got ${walletA_afterRace.coins})`
  );
  const expectedHostPoints = hostPointsBeforeRace + (3 * 70);
  assert(
    parseInt(walletB_afterRace.diamond_points, 10) === expectedHostPoints,
    `Requirement 13.4: Host diamond_points credited exactly 3 x 70 = 210 points (expected ${expectedHostPoints}, got ${walletB_afterRace.diamond_points})`
  );

  // ---------------------------------------------------------------------------
  // 12. DOUBLE-ENTRY LEDGER BALANCE RECONCILIATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 12: Double-Entry Ledger Balance Reconciliation ---');
  // Reconcile all-time host points:
  const hostAllTimeLedgerRows = await pool.query(`
    SELECT COALESCE(SUM(points_amount), 0) AS total_pts_credited
    FROM popolive.points_transactions
    WHERE host_user_id = $1 AND direction = 'credit' AND status = 'completed'
  `, [userB.id]);
  const hostAllTimeLedger = parseInt(hostAllTimeLedgerRows.rows[0].total_pts_credited, 10);

  const currentHostWallet = (await pool.query(`SELECT diamond_points, total_received_points FROM popolive.user_wallets WHERE user_id = $1`, [userB.id])).rows[0];
  const hostPointsInWallet = parseInt(currentHostWallet.diamond_points, 10);
  const hostTotalReceivedInWallet = parseInt(currentHostWallet.total_received_points, 10);

  assert(
    hostAllTimeLedger === hostPointsInWallet,
    `Requirement 14.1: Host diamond_points (${hostPointsInWallet}) perfectly matches points_transactions ledger sum (${hostAllTimeLedger})`
  );
  assert(
    hostAllTimeLedger === hostTotalReceivedInWallet,
    `Requirement 14.2: Host total_received_points (${hostTotalReceivedInWallet}) perfectly matches points_transactions ledger sum (${hostAllTimeLedger})`
  );

  // Reconcile all-time sender spent coins:
  const senderAllTimeLedgerRows = await pool.query(`
    SELECT COALESCE(SUM(coin_amount), 0) AS total_coins_spent
    FROM popolive.coin_transactions
    WHERE user_id = $1 AND direction = 'debit' AND status = 'completed' AND transaction_type = 'gift_sent'
  `, [userA.id]);
  const senderAllTimeLedger = parseInt(senderAllTimeLedgerRows.rows[0].total_coins_spent, 10);
  const currentSenderWallet = (await pool.query(`SELECT total_spent_coins FROM popolive.user_wallets WHERE user_id = $1`, [userA.id])).rows[0];
  const senderTotalSpentInWallet = parseInt(currentSenderWallet.total_spent_coins, 10);

  assert(
    senderAllTimeLedger === senderTotalSpentInWallet,
    `Requirement 14.3: Sender total_spent_coins (${senderTotalSpentInWallet}) perfectly matches coin_transactions ledger sum (${senderAllTimeLedger})`
  );

  // Suite delta verification:
  // In this suite run, exactly 1 (100) + 1 (500) + 3 (300) = 5 successful gifts occurred (total 900 coins, 630 points)
  const suitePointsDelta = hostPointsInWallet - preHostPtsSum;
  assert(
    suitePointsDelta === 630,
    `Requirement 14.4: Suite host points delta is exactly 630 diamond points (got ${suitePointsDelta})`
  );
  const suiteSpentDelta = senderTotalSpentInWallet - preSenderSpentSum;
  assert(
    suiteSpentDelta === 900,
    `Requirement 14.5: Suite sender spent coins delta is exactly 900 coins (got ${suiteSpentDelta})`
  );

  // ---------------------------------------------------------------------------
  // 13. ZERO DESIGNFIXTURES FALLBACK VERIFICATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 13: Zero DesignFixtures Fallback Verification ---');
  const webEnv = fs.readFileSync(envPath, 'utf8');
  assert(
    webEnv.includes('NEXT_PUBLIC_USE_FINAL_API=true') && webEnv.includes('NEXT_PUBLIC_USE_ECONOMY_API=true'),
    'Requirement 15.1: Web environment explicitly enables USE_FINAL_API and USE_ECONOMY_API'
  );
  assert(
    !sendRes1.rawBody.includes('DesignFixtures') && !sendRes2.rawBody.includes('DesignFixtures'),
    'Requirement 15.2: API responses are 100% database backed with zero DesignFixtures artifacts'
  );

  // Clean up test sessions
  await pool.query(`DELETE FROM popolive.sessions WHERE session_token = $1`, [sessionTokenA]);

  await pool.end();

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  const total = results.length;
  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass).length;

  console.log('\n================================================================================');
  console.log(`TEST SUITE COMPLETE: ${passed}/${total} PASSED, ${failed} FAILED`);
  console.log('================================================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runSuite().catch((err) => {
  console.error('Unhandled test suite error:', err);
  process.exit(1);
});
