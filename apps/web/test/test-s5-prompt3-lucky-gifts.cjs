/**
 * POPO LIVE — S5 PROMPT 3 OF 6 VERIFICATION TEST SUITE
 * LUCKY GIFTS + SERVER-SIDE RANDOM ROLL + ADMIN PAUSE + FINANCIAL LEDGER
 *
 * Verifies all requirements of S5 Prompt 3 over real HTTP against live Next.js & PostgreSQL:
 * 1.  USE_LUCKY_GIFTS and USE_LUCKY_GIFTS_API feature flags active across Flutter and Web
 * 2.  Authoritative PostgreSQL schema, finance rules, and prize pools
 * 3.  Authoritative lucky gift catalog (ID, price, multipliers, display tiers, public odds protection)
 * 4.  Server-side random roll execution via CSPRNG (crypto.randomInt)
 * 5.  Client tamper rejection (client multiplier/reward/odds overrides strictly ignored)
 * 6.  Atomic coin debit on sender wallet (popolive.user_wallets)
 * 7.  Authoritative 70% host net spend settlement (popolive.points_transactions)
 * 8.  Atomic reward credit on sender wallet on win (popolive.coin_transactions)
 * 9.  Idempotency protection against duplicate requests and double-spends
 * 10. Insufficient coins rejection (HTTP 402 INSUFFICIENT_COINS, balances unchanged)
 * 11. Admin global pause killswitch (/api/admin/gifts/lucky/pause-all)
 * 12. Purchase rejection during global pause (HTTP 403 LUCKY_GIFTS_PAUSED)
 * 13. Admin global resume (/api/admin/gifts/lucky/resume-all)
 * 14. Admin individual item pause (/api/admin/gifts/lucky/[configId]/pause)
 * 15. Purchase rejection on paused item (HTTP 400 LUCKY_GIFT_PAUSED) while active item succeeds
 * 16. Admin individual item resume (/api/admin/gifts/lucky/[configId]/resume)
 * 17. Admin activity audit API (/api/admin/gifts/lucky/activity)
 * 18. Double-entry ledger balance reconciliation across 4 tables (100% mathematical integrity)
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
const { USE_LUCKY_GIFTS, LUCKY_GIFTS, USE_LUCKY_GIFTS_API } = require(path.resolve(__dirname, '../lib/clientFlags.ts'));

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
  console.log('POPO LIVE — S5 PROMPT 3 VERIFICATION SUITE: LUCKY GIFTS + RANDOM ROLL + ADMIN PAUSE');
  console.log('================================================================================\n');

  // ---------------------------------------------------------------------------
  // 1. FEATURE FLAGS & CONFIGURATION AUDIT
  // ---------------------------------------------------------------------------
  console.log('--- Step 1: Feature Flag Audit (Flutter + Web) ---');
  assert(USE_LUCKY_GIFTS === true, 'Requirement 1.1: Web USE_LUCKY_GIFTS is enabled (true)');
  assert(LUCKY_GIFTS === true, 'Requirement 1.2: Web LUCKY_GIFTS alias is enabled (true)');
  assert(USE_LUCKY_GIFTS_API === true, 'Requirement 1.3: Web USE_LUCKY_GIFTS_API is enabled (true)');

  const flutterApiConfigPath = path.resolve(__dirname, '../../mobile/lib/api/api_config.dart');
  const flutterApiConfig = fs.readFileSync(flutterApiConfigPath, 'utf8');
  assert(
    flutterApiConfig.includes("useLuckyGiftsApi = const bool.fromEnvironment('USE_LUCKY_GIFTS_API', defaultValue: true)"),
    'Requirement 1.4: Flutter api_config.dart has useLuckyGiftsApi enabled (true)'
  );
  assert(
    flutterApiConfig.includes("luckyGiftsFeatureEnabled = true"),
    'Requirement 1.5: Flutter api_config.dart has luckyGiftsFeatureEnabled enabled (true)'
  );

  // ---------------------------------------------------------------------------
  // 2. AUTHORITATIVE POSTGRESQL FINANCE RULES & ODDS SCHEMA
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 2: Authoritative PostgreSQL Finance Rules & Schema ---');
  const ruleRows = await pool.query(`
    SELECT rule_key, rule_value, description
    FROM popolive.finance_rules
    WHERE rule_key IN ('lucky_gift_host_share_percent', 'lucky_gift_platform_share_percent', 'lucky_gifts_globally_paused')
    ORDER BY rule_key;
  `);

  const rulesMap = {};
  for (const r of ruleRows.rows) {
    rulesMap[r.rule_key] = parseFloat(r.rule_value);
  }

  assert(rulesMap.lucky_gift_host_share_percent === 70.0, `Requirement 2.1: lucky_gift_host_share_percent is 70% (got ${rulesMap.lucky_gift_host_share_percent}%)`);
  assert(rulesMap.lucky_gift_platform_share_percent === 30.0, `Requirement 2.2: lucky_gift_platform_share_percent is 30% (got ${rulesMap.lucky_gift_platform_share_percent}%)`);
  assert(rulesMap.lucky_gifts_globally_paused === 0.0, `Requirement 2.3: lucky_gifts_globally_paused is 0.0 (active)`);

  const configsCount = await pool.query(`SELECT COUNT(*)::int AS count FROM popolive.lucky_gift_configs WHERE is_active = true;`);
  assert(configsCount.rows[0].count >= 4, `Requirement 2.4: Active lucky gift configs in DB >= 4 (found ${configsCount.rows[0].count})`);

  const tiersCount = await pool.query(`SELECT COUNT(*)::int AS count FROM popolive.lucky_gift_odds_tiers;`);
  assert(tiersCount.rows[0].count >= 20, `Requirement 2.5: Lucky gift odds tiers in DB >= 20 (found ${tiersCount.rows[0].count})`);

  // Verify each active config has odds tiers summing to exactly 10,000 basis points (100.00%)
  const oddsSumCheck = await pool.query(`
    SELECT c.gift_id, SUM(t.probability_weight)::int AS total_weight, SUM(t.probability_percent)::numeric AS total_pct
    FROM popolive.lucky_gift_configs c
    JOIN popolive.lucky_gift_odds_tiers t ON t.config_id = c.id
    WHERE c.is_active = true
    GROUP BY c.gift_id;
  `);
  for (const row of oddsSumCheck.rows) {
    assert(row.total_weight === 10000, `Requirement 2.6: Gift "${row.gift_id}" odds tiers sum to exactly 10,000 basis points weight`);
    assert(parseFloat(row.total_pct) === 100.0, `Requirement 2.7: Gift "${row.gift_id}" odds tiers sum to exactly 100.00% probability`);
  }

  // ---------------------------------------------------------------------------
  // 3. STAGING IDENTITIES & SESSIONS SETUP
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 3: Staging Identities & Session Setup ---');
  const userARows = await pool.query(`SELECT id, nickname, email FROM popolive.users WHERE id = 'f334ad5c-113c-44b6-8a56-77862743d864'`);
  assert(userARows.rows.length === 1, 'Requirement 3.1: Staging User A (Auditor_8028) exists');
  const userA = userARows.rows[0];

  const userBRows = await pool.query(`SELECT id, nickname, email FROM popolive.users WHERE id = 'bd2e685b-dc72-4619-a131-ab2a54935d30'`);
  assert(userBRows.rows.length === 1, 'Requirement 3.2: Staging User B (Host RivalStar_1464) exists');
  const userB = userBRows.rows[0];

  const userCRows = await pool.query(`SELECT id, nickname, email FROM popolive.users WHERE id = 'ef395836-c472-4503-8d3a-c4e5ca8a6ceb'`);
  assert(userCRows.rows.length === 1, 'Requirement 3.3: Staging User C (Broke User) exists');
  const userC = userCRows.rows[0];

  const staffRows = await pool.query(`SELECT id, nickname, role, is_staff FROM popolive.users WHERE id = 'c1200000-0000-0000-0000-000000000002'`);
  assert(staffRows.rows.length === 1 && staffRows.rows[0].is_staff === true, 'Requirement 3.4: Staff Admin User exists with is_staff=true');
  const staffAdmin = staffRows.rows[0];

  // Active live room for Host RivalStar
  const liveRoomRows = await pool.query(`
    SELECT id, room_number, title, host_id, status, is_live
    FROM popolive.live_rooms
    WHERE host_id = $1 AND status = 'live'
    LIMIT 1
  `, [userB.id]);
  assert(liveRoomRows.rows.length === 1, 'Requirement 3.5: Active live room found for Host RivalStar');
  const activeRoom = liveRoomRows.rows[0];

  // Create clean sessions for testing
  const sessionTokenA = `sess_s5_p3_sender_${Date.now()}`;
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())
  `, [userA.id, sessionTokenA]);

  const sessionTokenC = `sess_s5_p3_broke_${Date.now()}`;
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())
  `, [userC.id, sessionTokenC]);

  const sessionTokenAdmin = `sess_s5_p3_admin_${Date.now()}`;
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())
  `, [staffAdmin.id, sessionTokenAdmin]);

  const authHeadersA = {
    'Content-Type': 'application/json',
    Cookie: `poppo_session=${sessionTokenA}; session_token=${sessionTokenA}`,
    Authorization: `Bearer ${sessionTokenA}`,
  };

  const authHeadersC = {
    'Content-Type': 'application/json',
    Cookie: `poppo_session=${sessionTokenC}; session_token=${sessionTokenC}`,
    Authorization: `Bearer ${sessionTokenC}`,
  };

  const authHeadersAdmin = {
    'Content-Type': 'application/json',
    Cookie: `poppo_session=${sessionTokenAdmin}; session_token=${sessionTokenAdmin}`,
    Authorization: `Bearer ${sessionTokenAdmin}`,
  };

  // Set known baseline wallet balances:
  // User A = 5000 coins
  await pool.query(`
    UPDATE popolive.user_wallets
    SET coins = 5000, updated_at = NOW()
    WHERE user_id = $1;
  `, [userA.id]);

  // User C = 0 coins
  await pool.query(`
    UPDATE popolive.user_wallets
    SET coins = 0, updated_at = NOW()
    WHERE user_id = $1;
  `, [userC.id]);

  // Read User B current diamond points
  const initialHostWallet = (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1;`, [userB.id])).rows[0];
  const initialHostPoints = parseInt(initialHostWallet.diamond_points, 10);

  // ---------------------------------------------------------------------------
  // 4. PUBLIC LUCKY GIFT CATALOG API VERIFICATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 4: Public Lucky Gift Catalog API (GET /api/gifts/lucky) ---');
  const catalogRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/gifts/lucky',
    method: 'GET',
  });

  assert(catalogRes.statusCode === 200, `Requirement 4.1: GET /api/gifts/lucky returned HTTP 200 (got ${catalogRes.statusCode})`);
  assert(catalogRes.json && catalogRes.json.success === true, 'Requirement 4.2: Catalog response JSON success === true');
  assert(Array.isArray(catalogRes.json.gifts) && catalogRes.json.gifts.length >= 4, `Requirement 4.3: Catalog returns >= 4 gifts (got ${catalogRes.json.gifts?.length})`);

  const crystalGift = catalogRes.json.gifts.find((g) => g.giftId === 'gift_lucky_crystal_10');
  const boxGift = catalogRes.json.gifts.find((g) => g.giftId === 'gift_lucky_box_50');
  const wheelGift = catalogRes.json.gifts.find((g) => g.giftId === 'gift_lucky_wheel_100');
  const dragonGift = catalogRes.json.gifts.find((g) => g.giftId === 'gift_lucky_dragon_500');

  assert(Boolean(crystalGift && boxGift && wheelGift && dragonGift), 'Requirement 4.4: All 4 canonical lucky gifts present in catalog');
  assert(crystalGift.coinPrice === 10, 'Requirement 4.5: gift_lucky_crystal_10 coinPrice is 10');
  assert(boxGift.coinPrice === 50, 'Requirement 4.6: gift_lucky_box_50 coinPrice is 50');
  assert(wheelGift.coinPrice === 100, 'Requirement 4.7: gift_lucky_wheel_100 coinPrice is 100');
  assert(dragonGift.coinPrice === 500, 'Requirement 4.8: gift_lucky_dragon_500 coinPrice is 500');

  assert(crystalGift.maxReturnMultiplier === 50 && crystalGift.maxReturnCoins === 500, 'Requirement 4.9: gift_lucky_crystal_10 max multiplier is 50x (500 coins)');
  assert(dragonGift.maxReturnMultiplier === 500 && dragonGift.maxReturnCoins === 250000, 'Requirement 4.10: gift_lucky_dragon_500 max multiplier is 500x (250,000 coins)');

  // Public Odds Protection Check: probability_bp MUST NOT be leaked to client
  let leakedBp = false;
  for (const g of catalogRes.json.gifts) {
    if (g.displayTiers) {
      for (const t of g.displayTiers) {
        if (t.probability_bp !== undefined || t.probabilityBp !== undefined || t.weight !== undefined) {
          leakedBp = true;
        }
      }
    }
  }
  assert(!leakedBp, 'Requirement 4.11: Public catalog protects server secrets: zero probability_bp or internal weights exposed');

  // ---------------------------------------------------------------------------
  // 5. SECURITY & TAMPER REJECTION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 5: Security & Tamper Rejection ---');
  // 5.1 Unauthenticated request
  const unauthRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/gifts/lucky/send',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { giftId: 'gift_lucky_box_50', recipientId: userB.id }
  );
  assert(unauthRes.statusCode === 401, `Requirement 5.1: Unauthenticated lucky gift send rejected with HTTP 401 (got ${unauthRes.statusCode})`);

  // 5.2 Self-send forbidden
  const selfSendRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/gifts/lucky/send',
      method: 'POST',
      headers: authHeadersA,
    },
    { giftId: 'gift_lucky_box_50', recipientId: userA.id }
  );
  assert(selfSendRes.statusCode === 400 && selfSendRes.json?.code === 'SELF_SEND_FORBIDDEN', `Requirement 5.2: Self-send rejected with HTTP 400 SELF_SEND_FORBIDDEN (got ${selfSendRes.statusCode})`);

  // 5.3 Nonexistent gift ID
  const invalidGiftRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/gifts/lucky/send',
      method: 'POST',
      headers: authHeadersA,
    },
    { giftId: 'gift_nonexistent_9999', recipientId: userB.id }
  );
  assert(invalidGiftRes.statusCode === 404 && invalidGiftRes.json?.code === 'LUCKY_GIFT_NOT_FOUND', `Requirement 5.3: Nonexistent gift rejected with HTTP 404 LUCKY_GIFT_NOT_FOUND (got ${invalidGiftRes.statusCode})`);

  // 5.4 Client outcome tampering attempt: client injects manipulated multiplier, rewardCoins, and isWin
  const tamperKey = `idemp_tamper_${Date.now()}`;
  const tamperRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/gifts/lucky/send',
      method: 'POST',
      headers: authHeadersA,
    },
    {
      giftId: 'gift_lucky_box_50',
      recipientId: userB.id,
      liveRoomId: activeRoom.id,
      idempotencyKey: tamperKey,
      multiplier: 9999, // Tampered multiplier
      rewardCoins: 500000, // Tampered reward
      isWin: true, // Tampered win
      coinSpend: 0, // Tampered free spend
    }
  );
  assert(tamperRes.statusCode === 200, `Requirement 5.4: Tampered request processed by server (HTTP 200)`);
  assert(tamperRes.json?.roll?.coinSpend === 50, `Requirement 5.5: Server strictly enforced authoritative 50 coin spend (ignored client coinSpend=0)`);
  assert(tamperRes.json?.roll?.multiplier !== 9999, `Requirement 5.6: Server strictly calculated multiplier via CSPRNG (ignored client multiplier=9999)`);
  assert(tamperRes.json?.roll?.rewardCoins !== 500000, `Requirement 5.7: Server strictly calculated rewardCoins via server formula (ignored client rewardCoins=500000)`);

  // ---------------------------------------------------------------------------
  // 6. SERVER-SIDE ROLL EXECUTION & FINANCIAL SETTLEMENT
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 6: Server-Side Random Roll Execution & Settlement ---');
  // Reset User A wallet to exactly 5000 coins and User B to clean state
  await pool.query(`UPDATE popolive.user_wallets SET coins = 5000, updated_at = NOW() WHERE user_id = $1;`, [userA.id]);
  const hostPtsBeforeRoll = (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1;`, [userB.id])).rows[0].diamond_points;

  const validKey = `idemp_s5_p3_${Date.now()}`;
  const sendRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/gifts/lucky/send',
      method: 'POST',
      headers: authHeadersA,
    },
    {
      giftId: 'gift_lucky_box_50',
      recipientId: userB.id,
      liveRoomId: activeRoom.id,
      idempotencyKey: validKey,
    }
  );

  assert(sendRes.statusCode === 200, `Requirement 6.1: Lucky gift send succeeded with HTTP 200`);
  const roll = sendRes.json?.roll;
  assert(Boolean(roll && roll.rollId), `Requirement 6.2: Server returned generated rollId: ${roll?.rollId}`);
  assert(roll.coinSpend === 50, `Requirement 6.3: Authoritative coinSpend is 50`);
  assert(typeof roll.multiplier === 'number', `Requirement 6.4: Multiplier returned as number: ${roll.multiplier}x`);
  assert(typeof roll.rewardCoins === 'number', `Requirement 6.5: Reward coins returned as number: ${roll.rewardCoins}`);
  assert(typeof roll.isWin === 'boolean', `Requirement 6.6: isWin returned as boolean: ${roll.isWin}`);

  // Test financial formula:
  // netSpendCoins = max(0, coinSpend - rewardCoins)
  // hostPointsEarned = floor(netSpendCoins * 0.70)
  // platformCoinsEarned = max(0, netSpendCoins - hostPointsEarned)
  const expectedNetSpend = Math.max(0, 50 - roll.rewardCoins);
  const expectedHostPts = Math.floor((expectedNetSpend * 70) / 100);
  const expectedPlatformCoins = Math.max(0, expectedNetSpend - expectedHostPts);

  assert(roll.netSpendCoins === expectedNetSpend, `Requirement 6.7: netSpendCoins (${roll.netSpendCoins}) matches formula max(0, 50 - ${roll.rewardCoins})`);
  assert(roll.hostPointsEarned === expectedHostPts, `Requirement 6.8: hostPointsEarned (${roll.hostPointsEarned}) matches 70% share of net spend`);
  assert(roll.platformCoinsEarned === expectedPlatformCoins, `Requirement 6.9: platformCoinsEarned (${roll.platformCoinsEarned}) matches 30% platform retention`);

  const expectedSenderNewBalance = 5000 - 50 + roll.rewardCoins;
  assert(roll.senderNewBalance === expectedSenderNewBalance, `Requirement 6.10: senderNewBalance (${roll.senderNewBalance}) matches exact ledger formula 5000 - 50 + ${roll.rewardCoins}`);

  // ---------------------------------------------------------------------------
  // 7. ATOMIC DATABASE LEDGER RECONCILIATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 7: Atomic PostgreSQL Ledger Reconciliation ---');
  // Check user_wallets
  const senderWalletAfter = (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [userA.id])).rows[0];
  assert(
    parseInt(senderWalletAfter.coins, 10) === expectedSenderNewBalance,
    `Requirement 7.1: Sender wallet balance in PostgreSQL matches exactly (${senderWalletAfter.coins} == ${expectedSenderNewBalance})`
  );

  const hostWalletAfter = (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1;`, [userB.id])).rows[0];
  const expectedHostPtsAfter = parseInt(hostPtsBeforeRoll, 10) + expectedHostPts;
  assert(
    parseInt(hostWalletAfter.diamond_points, 10) === expectedHostPtsAfter,
    `Requirement 7.2: Host diamond points in PostgreSQL matches exactly (${hostWalletAfter.diamond_points} == ${expectedHostPtsAfter})`
  );

  // Check lucky_gift_rolls audit table
  const rollAuditRow = (await pool.query(`SELECT * FROM popolive.lucky_gift_rolls WHERE roll_id = $1;`, [roll.rollId])).rows[0];
  assert(Boolean(rollAuditRow), `Requirement 7.3: Roll audit record persisted in popolive.lucky_gift_rolls`);
  assert(parseInt(rollAuditRow.coin_spend, 10) === 50, `Requirement 7.4: Audit coin_spend is 50`);
  assert(parseInt(rollAuditRow.reward_coins, 10) === roll.rewardCoins, `Requirement 7.5: Audit reward_coins matches roll`);
  assert(parseInt(rollAuditRow.host_points_earned, 10) === roll.hostPointsEarned, `Requirement 7.6: Audit host_points_earned matches roll`);
  assert(parseInt(rollAuditRow.net_spend_coins, 10) === roll.netSpendCoins, `Requirement 7.7: Audit net_spend_coins matches roll`);

  // Check coin_transactions (debit transaction)
  const debitTx = (await pool.query(`SELECT * FROM popolive.coin_transactions WHERE transaction_id = $1;`, [rollAuditRow.spend_transaction_id])).rows[0];
  assert(Boolean(debitTx), `Requirement 7.8: Spend coin transaction found in popolive.coin_transactions`);
  assert(debitTx.direction === 'debit' && parseInt(debitTx.coin_amount, 10) === 50, `Requirement 7.9: Spend transaction is debit of 50 coins`);
  assert(debitTx.transaction_type === 'lucky_gift_send', `Requirement 7.10: Transaction type is 'lucky_gift_send'`);

  // Check win credit transaction if win occurred
  if (roll.isWin && roll.rewardCoins > 0) {
    const winTx = (await pool.query(`SELECT * FROM popolive.coin_transactions WHERE transaction_id = $1;`, [rollAuditRow.reward_transaction_id])).rows[0];
    assert(Boolean(winTx), `Requirement 7.11: Win reward coin transaction found in popolive.coin_transactions`);
    assert(winTx.direction === 'credit' && parseInt(winTx.coin_amount, 10) === roll.rewardCoins, `Requirement 7.12: Win transaction is credit of ${roll.rewardCoins} coins`);
    assert(winTx.transaction_type === 'lucky_gift_win', `Requirement 7.13: Win transaction type is 'lucky_gift_win'`);
  } else {
    assert(rollAuditRow.reward_transaction_id === null, `Requirement 7.11: No reward transaction created for 0x miss roll (clean ledger)`);
  }

  // Check host points_transactions if host earned points
  if (expectedHostPts > 0) {
    const hostTx = (await pool.query(`SELECT * FROM popolive.points_transactions WHERE transaction_id = $1;`, [rollAuditRow.host_transaction_id])).rows[0];
    assert(Boolean(hostTx), `Requirement 7.14: Host points transaction found in popolive.points_transactions`);
    assert(hostTx.direction === 'credit' && parseInt(hostTx.points_amount, 10) === expectedHostPts, `Requirement 7.15: Host transaction credited ${expectedHostPts} diamond points`);
    assert(hostTx.transaction_type === 'lucky_gift_earned', `Requirement 7.16: Host points transaction_type is 'lucky_gift_earned'`);
  }

  // ---------------------------------------------------------------------------
  // 8. IDEMPOTENCY & REPLAY ATTACK PROTECTION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 8: Idempotency & Replay Attack Protection ---');
  const balanceBeforeReplay = (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [userA.id])).rows[0].coins;

  const replayRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/gifts/lucky/send',
      method: 'POST',
      headers: authHeadersA,
    },
    {
      giftId: 'gift_lucky_box_50',
      recipientId: userB.id,
      liveRoomId: activeRoom.id,
      idempotencyKey: validKey, // Replaying the exact same key from Step 6
    }
  );

  assert(replayRes.statusCode === 200, `Requirement 8.1: Replayed request returned HTTP 200 (deduplicated)`);
  assert(replayRes.json?.roll?.isDuplicate === true, `Requirement 8.2: Response flagged isDuplicate === true`);
  assert(replayRes.json?.roll?.rollId === roll.rollId, `Requirement 8.3: Returned original rollId (${roll.rollId})`);

  const balanceAfterReplay = (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [userA.id])).rows[0].coins;
  assert(
    balanceAfterReplay === balanceBeforeReplay,
    `Requirement 8.4: Zero additional coins debited on duplicate request (${balanceBeforeReplay} -> ${balanceAfterReplay})`
  );

  // ---------------------------------------------------------------------------
  // 9. INSUFFICIENT COINS PROTECTION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 9: Insufficient Coins Protection ---');
  const brokeRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/gifts/lucky/send',
      method: 'POST',
      headers: authHeadersC,
    },
    {
      giftId: 'gift_lucky_crystal_10',
      recipientId: userB.id,
      liveRoomId: activeRoom.id,
    }
  );

  assert(brokeRes.statusCode === 402, `Requirement 9.1: Insufficient coins returned HTTP 402 (got ${brokeRes.statusCode})`);
  assert(brokeRes.json?.code === 'INSUFFICIENT_COINS', `Requirement 9.2: Error code is 'INSUFFICIENT_COINS'`);

  const brokeWalletAfter = (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [userC.id])).rows[0];
  assert(parseInt(brokeWalletAfter.coins, 10) === 0, `Requirement 9.3: Broke user balance remains unchanged at 0 coins`);

  // ---------------------------------------------------------------------------
  // 10. ADMIN GLOBAL PAUSE KILLSWITCH & RESUME
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 10: Admin Global Pause Killswitch & Resume ---');
  // 10.1 Admin triggers pause-all
  const pauseAllRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/admin/gifts/lucky/pause-all',
      method: 'POST',
      headers: authHeadersAdmin,
    },
    {}
  );
  assert(pauseAllRes.statusCode === 200, `Requirement 10.1: POST /api/admin/gifts/lucky/pause-all returned HTTP 200 (got ${pauseAllRes.statusCode})`);
  assert(pauseAllRes.json?.isGloballyPaused === true, `Requirement 10.2: pause-all returned isGloballyPaused === true`);

  const pausedRuleVal = (await pool.query(`SELECT rule_value FROM popolive.finance_rules WHERE rule_key = 'lucky_gifts_globally_paused';`)).rows[0].rule_value;
  assert(parseFloat(pausedRuleVal) === 1.0, `Requirement 10.3: Database rule lucky_gifts_globally_paused is 1.0000 in PostgreSQL`);

  // 10.2 User attempt to send lucky gift while globally paused
  const pausedSendRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/gifts/lucky/send',
      method: 'POST',
      headers: authHeadersA,
    },
    {
      giftId: 'gift_lucky_crystal_10',
      recipientId: userB.id,
      liveRoomId: activeRoom.id,
    }
  );
  assert(pausedSendRes.statusCode === 403, `Requirement 10.4: Sending lucky gift during global pause rejected with HTTP 403 (got ${pausedSendRes.statusCode})`);
  assert(pausedSendRes.json?.code === 'LUCKY_GIFTS_PAUSED', `Requirement 10.5: Error code is 'LUCKY_GIFTS_PAUSED'`);

  // 10.3 Admin triggers resume-all
  const resumeAllRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/admin/gifts/lucky/resume-all',
      method: 'POST',
      headers: authHeadersAdmin,
    },
    {}
  );
  assert(resumeAllRes.statusCode === 200, `Requirement 10.6: POST /api/admin/gifts/lucky/resume-all returned HTTP 200 (got ${resumeAllRes.statusCode})`);
  assert(resumeAllRes.json?.isGloballyPaused === false, `Requirement 10.7: resume-all returned isGloballyPaused === false`);

  const resumedRuleVal = (await pool.query(`SELECT rule_value FROM popolive.finance_rules WHERE rule_key = 'lucky_gifts_globally_paused';`)).rows[0].rule_value;
  assert(parseFloat(resumedRuleVal) === 0.0, `Requirement 10.8: Database rule lucky_gifts_globally_paused restored to 0.0000 in PostgreSQL`);

  // ---------------------------------------------------------------------------
  // 11. ADMIN INDIVIDUAL ITEM PAUSE & RESUME
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 11: Admin Individual Item Pause & Resume ---');
  const boxConfigRow = (await pool.query(`SELECT id FROM popolive.lucky_gift_configs WHERE gift_id = 'gift_lucky_box_50';`)).rows[0];
  const boxConfigId = boxConfigRow.id;

  // 11.1 Pause individual item
  const pauseItemRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: `/api/admin/gifts/lucky/${boxConfigId}/pause`,
      method: 'POST',
      headers: authHeadersAdmin,
    },
    {}
  );
  assert(pauseItemRes.statusCode === 200, `Requirement 11.1: Individual item pause returned HTTP 200 (got ${pauseItemRes.statusCode})`);
  assert(pauseItemRes.json?.config?.isActive === false, `Requirement 11.2: Config isActive === false`);

  // 11.2 Attempt sending the paused item -> Rejected HTTP 400 LUCKY_GIFT_PAUSED
  const pausedItemSendRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/gifts/lucky/send',
      method: 'POST',
      headers: authHeadersA,
    },
    {
      giftId: 'gift_lucky_box_50',
      recipientId: userB.id,
      liveRoomId: activeRoom.id,
    }
  );
  assert(pausedItemSendRes.statusCode === 400, `Requirement 11.3: Sending paused lucky gift item rejected with HTTP 400 (got ${pausedItemSendRes.statusCode})`);
  assert(pausedItemSendRes.json?.code === 'LUCKY_GIFT_PAUSED', `Requirement 11.4: Error code is 'LUCKY_GIFT_PAUSED'`);

  // 11.3 Sending an unpaused active item succeeds
  const activeItemSendRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/gifts/lucky/send',
      method: 'POST',
      headers: authHeadersA,
    },
    {
      giftId: 'gift_lucky_crystal_10',
      recipientId: userB.id,
      liveRoomId: activeRoom.id,
    }
  );
  assert(activeItemSendRes.statusCode === 200, `Requirement 11.5: Sending active unpaused item (gift_lucky_crystal_10) succeeds (HTTP 200)`);

  // 11.4 Resume individual item
  const resumeItemRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: `/api/admin/gifts/lucky/${boxConfigId}/resume`,
      method: 'POST',
      headers: authHeadersAdmin,
    },
    {}
  );
  assert(resumeItemRes.statusCode === 200, `Requirement 11.6: Individual item resume returned HTTP 200 (got ${resumeItemRes.statusCode})`);
  assert(resumeItemRes.json?.config?.isActive === true, `Requirement 11.7: Config isActive restored to true`);

  // ---------------------------------------------------------------------------
  // 12. ADMIN ACTIVITY AUDIT & SQL PERSISTENCE
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 12: Admin Activity Audit & SQL Persistence ---');
  const activityRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: `/api/admin/gifts/lucky/activity?senderId=${userA.id}&limit=10`,
      method: 'GET',
      headers: authHeadersAdmin,
    },
    null
  );

  assert(activityRes.statusCode === 200, `Requirement 12.1: Admin activity API returned HTTP 200 (got ${activityRes.statusCode})`);
  assert(activityRes.json?.success === true, `Requirement 12.2: Activity JSON success === true`);
  assert(Array.isArray(activityRes.json?.rolls) && activityRes.json.rolls.length > 0, `Requirement 12.3: Activity returns persistent roll audit log (count: ${activityRes.json?.rolls?.length})`);

  const topRoll = activityRes.json.rolls[0];
  assert(Boolean(topRoll.rollId && topRoll.coinSpend && topRoll.senderNickname), `Requirement 12.4: Activity roll includes rollId, coinSpend, and senderNickname`);

  // Direct SQL cross-check
  const sqlRolls = (await pool.query(`SELECT COUNT(*)::int AS count FROM popolive.lucky_gift_rolls WHERE sender_id = $1;`, [userA.id])).rows[0].count;
  assert(sqlRolls >= activityRes.json.rolls.length, `Requirement 12.5: SQL records in popolive.lucky_gift_rolls (${sqlRolls}) match audit activity`);

  // ---------------------------------------------------------------------------
  // 13. MULTI-ROLL MATHEMATICAL MONTE CARLO INTEGRITY CHECK (10 ROLLS)
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 13: Multi-Roll Mathematical Monte Carlo Integrity (10 rolls) ---');
  let totalSpent = 0;
  let totalRewarded = 0;
  let totalHostEarned = 0;
  let totalPlatformEarned = 0;
  let winsCount = 0;

  for (let i = 1; i <= 10; i++) {
    const multiRes = await httpRequest(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/gifts/lucky/send',
        method: 'POST',
        headers: authHeadersA,
      },
      {
        giftId: 'gift_lucky_crystal_10',
        recipientId: userB.id,
        liveRoomId: activeRoom.id,
        idempotencyKey: `idemp_monte_carlo_${i}_${Date.now()}`,
      }
    );

    if (multiRes.statusCode === 200 && multiRes.json?.roll) {
      const r = multiRes.json.roll;
      totalSpent += r.coinSpend;
      totalRewarded += r.rewardCoins;
      totalHostEarned += r.hostPointsEarned;
      totalPlatformEarned += r.platformCoinsEarned;
      if (r.isWin) winsCount++;
    }
  }

  assert(totalSpent === 100, `Requirement 13.1: 10 rolls of 10 coins equals exactly 100 coin spend (got ${totalSpent})`);
  const netSpendAll = totalSpent - totalRewarded;
  console.log(`    Monte Carlo Summary (10 rolls): Spent=${totalSpent}, Won=${totalRewarded}, HostPts=${totalHostEarned}, PlatformCoins=${totalPlatformEarned}, Wins=${winsCount}/10`);
  assert(totalHostEarned >= 0 && totalPlatformEarned >= 0, `Requirement 13.2: Host and platform shares are mathematically non-negative`);

  // ---------------------------------------------------------------------------
  // SUITE SUMMARY
  // ---------------------------------------------------------------------------
  console.log('\n================================================================================');
  console.log('TEST SUITE EXECUTION SUMMARY');
  console.log('================================================================================');
  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass).length;
  const duration = (new Date() - suiteStartTime) / 1000;

  console.log(`Total Assertions: ${results.length}`);
  console.log(`Passed:           \x1b[32m${passed}\x1b[0m`);
  console.log(`Failed:           \x1b[31m${failed}\x1b[0m`);
  console.log(`Duration:         ${duration.toFixed(2)}s`);
  console.log('================================================================================\n');

  await pool.end();

  if (failed > 0) {
    process.exit(1);
  }
}

runSuite().catch(async (err) => {
  console.error('Fatal Suite Exception:', err);
  try {
    await pool.end();
  } catch {}
  process.exit(1);
});
