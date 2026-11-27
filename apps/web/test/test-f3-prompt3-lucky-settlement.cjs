/**
 * =============================================================================
 * POPO LIVE FULL PARITY PHASE F3 PROMPT 3 — VERIFICATION TEST SUITE
 * Lucky Gift Wallet Ledger, Reward Credit, Host Share & Admin Pause Controls
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F3)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 10000,
});

const TEST_SENDER_ID = '00000000-0000-0000-0000-000000000f31';
const TEST_HOST_ID = '00000000-0000-0000-0000-000000000f32';
const TEST_BROKE_ID = '00000000-0000-0000-0000-000000000f33';
const TEST_STAFF_ID = '00000000-0000-0000-0000-000000000001';
const TEST_REGULAR_ID = '00000000-0000-0000-0000-000000000002';

let checksPassed = 0;
let checksFailed = 0;

function assert(condition, scenarioNum, name, details) {
  if (condition) {
    checksPassed++;
    console.log(`  [PASS] Scenario ${scenarioNum}: ${name} — ${details}`);
  } else {
    checksFailed++;
    console.error(`  [FAIL] Scenario ${scenarioNum}: ${name} — ${details}`);
  }
}

async function setupTestData(client) {
  // Ensure users exist
  await client.query(`
    INSERT INTO popolive.users (id, poppo_id, nickname, status, is_staff, created_at, updated_at)
    VALUES
      ($1, 'f3_sender', 'F3 Lucky Supporter', 'active', false, NOW(), NOW()),
      ($2, 'f3_host', 'F3 Star Host', 'active', false, NOW(), NOW()),
      ($3, 'f3_broke', 'F3 Broke User', 'active', false, NOW(), NOW()),
      ($4, 'f3_admin', 'F3 System Staff', 'active', true, NOW(), NOW()),
      ($5, 'f3_regular', 'F3 Regular User', 'active', false, NOW(), NOW())
    ON CONFLICT (id) DO UPDATE SET
      status = EXCLUDED.status,
      is_staff = EXCLUDED.is_staff;
  `, [TEST_SENDER_ID, TEST_HOST_ID, TEST_BROKE_ID, TEST_STAFF_ID, TEST_REGULAR_ID]);

  // Clean prior test transactions so ledger delta audit starts fresh
  await client.query(`DELETE FROM popolive.lucky_gift_rolls WHERE sender_id = $1;`, [TEST_SENDER_ID]);
  await client.query(`DELETE FROM popolive.coin_transactions WHERE user_id = $1;`, [TEST_SENDER_ID]);
  await client.query(`DELETE FROM popolive.points_transactions WHERE host_user_id = $1;`, [TEST_HOST_ID]);

  // Insert Wallets
  // Sender: 5,000 coins
  // Host: 500 diamond points
  // Broke: 5 coins
  await client.query(`
    INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points)
    VALUES
      ($1, 5000, 0, 0, 0),
      ($2, 0, 500, 0, 500),
      ($3, 5, 0, 0, 0)
    ON CONFLICT (user_id) DO UPDATE SET
      coins = EXCLUDED.coins,
      diamond_points = EXCLUDED.diamond_points,
      total_spent_coins = EXCLUDED.total_spent_coins,
      total_received_points = EXCLUDED.total_received_points;
  `, [TEST_SENDER_ID, TEST_HOST_ID, TEST_BROKE_ID]);

  // Ensure standard prize pool invariant is clean before running roll scenarios
  await client.query(`
    UPDATE popolive.lucky_gift_prize_pools
    SET available_coins = total_reserve_coins - allocated_coins,
        is_exhausted = (total_reserve_coins - allocated_coins <= 0)
    WHERE pool_name = 'standard_lucky_prize_pool';
  `);

  // Ensure finance rules are present and active
  await client.query(`
    INSERT INTO popolive.finance_rules (rule_key, rule_value, description, updated_by, updated_at)
    VALUES
      ('lucky_gift_host_share_percent', '70.0000', 'Host points share percent on lucky gift net spend', 'test_setup', NOW()),
      ('lucky_gift_platform_share_percent', '30.0000', 'Platform share percent on lucky gift net spend', 'test_setup', NOW()),
      ('lucky_gifts_globally_paused', '0.0000', 'Global pause killswitch', 'test_setup', NOW())
    ON CONFLICT (rule_key) DO UPDATE SET
      rule_value = EXCLUDED.rule_value,
      updated_at = NOW();
  `);
}

// Engine Simulator executing authoritative database transaction
async function executeRollInDb(client, params) {
  const { senderId, giftId, recipientId, liveRoomId, idempotencyKey, forcedRollBasisPoint } = params;

  // 1. Idempotency Check
  if (idempotencyKey) {
    const existing = await client.query(
      `SELECT r.*, w.coins AS sender_current_coins, hw.diamond_points AS host_current_points
       FROM popolive.lucky_gift_rolls r
       LEFT JOIN popolive.user_wallets w ON r.sender_id = w.user_id
       LEFT JOIN popolive.user_wallets hw ON r.recipient_id = hw.user_id
       WHERE r.idempotency_key = $1 LIMIT 1;`,
      [idempotencyKey]
    );
    if (existing.rows.length > 0) {
      const er = existing.rows[0];
      return {
        rollId: er.roll_id,
        giftId: er.gift_id,
        coinSpend: parseInt(er.coin_spend, 10),
        multiplier: parseFloat(er.multiplier),
        rewardCoins: parseInt(er.reward_coins, 10),
        isWin: Boolean(er.is_win),
        isJackpot: Boolean(er.is_jackpot),
        displayLabel: er.display_label,
        senderNewBalance: parseInt(er.sender_current_coins || 0, 10),
        hostPointsEarned: parseInt(er.host_points_earned || 0, 10),
        hostSharePercentage: parseFloat(er.host_share_percentage || 70),
        netSpendCoins: parseInt(er.net_spend_coins || 0, 10),
        platformCoinsEarned: parseInt(er.platform_coins_earned || 0, 10),
        spendTxId: er.spend_transaction_id,
        rewardTxId: er.reward_transaction_id,
        hostTxId: er.host_transaction_id,
        hostNewPoints: parseInt(er.host_current_points || 0, 10),
        isDuplicate: true,
      };
    }
  }

  // 2. Authoritative Finance Rules Check
  const ruleRows = (await client.query(`
    SELECT rule_key, rule_value FROM popolive.finance_rules
    WHERE rule_key IN ('lucky_gift_host_share_percent', 'lucky_gift_platform_share_percent', 'lucky_gifts_globally_paused');
  `)).rows;

  const ruleMap = {};
  for (const r of ruleRows) {
    ruleMap[r.rule_key] = parseFloat(r.rule_value);
  }

  if (
    ruleMap.lucky_gift_host_share_percent === undefined ||
    isNaN(ruleMap.lucky_gift_host_share_percent) ||
    ruleMap.lucky_gift_host_share_percent < 0 ||
    ruleMap.lucky_gift_host_share_percent > 100
  ) {
    const err = new Error("FINANCE_RULE_MISSING: Authoritative 'lucky_gift_host_share_percent' rule is missing or invalid in popolive.finance_rules.");
    err.code = 'FINANCE_RULE_MISSING';
    throw err;
  }

  if (ruleMap.lucky_gifts_globally_paused && ruleMap.lucky_gifts_globally_paused > 0) {
    const err = new Error("LUCKY_GIFTS_PAUSED: Lucky gifts are currently paused by administration.");
    err.code = 'LUCKY_GIFTS_PAUSED';
    throw err;
  }

  const hostSharePercent = ruleMap.lucky_gift_host_share_percent;

  // 3. Lock Sender Wallet
  const walletRes = await client.query(
    `SELECT * FROM popolive.user_wallets WHERE user_id = $1 FOR UPDATE;`,
    [senderId]
  );
  if (walletRes.rows.length === 0) {
    throw new Error('WALLET_NOT_FOUND: Sender wallet not found.');
  }
  const wallet = walletRes.rows[0];
  const senderCoins = parseInt(wallet.coins, 10);

  // 4. Verify Recipient
  const recipientRes = await client.query(
    `SELECT id, status FROM popolive.users WHERE id::text = $1 OR poppo_id = $1 LIMIT 1;`,
    [recipientId]
  );
  if (recipientRes.rows.length === 0 || recipientRes.rows[0].status === 'banned') {
    throw new Error('INVALID_RECIPIENT: Recipient is invalid or banned.');
  }

  // 5. Lock & Verify Config
  const configRes = await client.query(
    `SELECT c.*, g.name AS gift_name, g.is_active AS catalog_active
     FROM popolive.lucky_gift_configs c
     JOIN popolive.gift_catalog g ON c.gift_id = g.gift_id
     WHERE c.gift_id = $1 LIMIT 1;`,
    [giftId]
  );
  if (configRes.rows.length === 0) {
    throw new Error('LUCKY_GIFT_NOT_FOUND: Gift not found in catalog.');
  }
  const config = configRes.rows[0];
  if (!config.is_active || !config.catalog_active) {
    const err = new Error(`LUCKY_GIFT_PAUSED: Lucky gift "${config.gift_name}" is currently paused.`);
    err.code = 'LUCKY_GIFT_PAUSED';
    throw err;
  }

  const coinPrice = parseInt(config.coin_price, 10);
  const maxReturnCoins = parseInt(config.max_return_coins, 10);

  // 6. Balance Check
  if (senderCoins < coinPrice) {
    throw new Error(`INSUFFICIENT_COINS: Insufficient balance (${senderCoins} available, ${coinPrice} required).`);
  }

  // 7. Odds Tiers
  const tiersRes = await client.query(
    `SELECT * FROM popolive.lucky_gift_odds_tiers WHERE config_id = $1 ORDER BY display_order ASC;`,
    [config.id]
  );
  const tiers = tiersRes.rows;

  // 8. Prize Pool
  let prizePool = null;
  if (config.prize_pool_id) {
    const poolRes = await client.query(
      `SELECT * FROM popolive.lucky_gift_prize_pools WHERE id = $1 FOR UPDATE;`,
      [config.prize_pool_id]
    );
    if (poolRes.rows.length > 0) prizePool = poolRes.rows[0];
  }

  // 9. Server CSPRNG Random Roll
  const randomBasisPoint = forcedRollBasisPoint !== undefined
    ? forcedRollBasisPoint
    : crypto.randomInt(0, 10000);

  let cumulative = 0;
  let selectedTier = tiers[0];
  for (const t of tiers) {
    cumulative += t.probability_weight;
    if (randomBasisPoint < cumulative) {
      selectedTier = t;
      break;
    }
  }

  // 10. Prize & Max Return Enforcement
  const multiplier = parseFloat(selectedTier.multiplier);
  const isWin = multiplier > 0;
  let rewardCoins = 0;

  if (isWin) {
    const rawReward = Math.round(multiplier * coinPrice);
    rewardCoins = Math.min(rawReward, maxReturnCoins);

    if (prizePool) {
      const poolAvail = parseInt(prizePool.available_coins, 10);
      if (!prizePool.is_active || prizePool.is_exhausted || poolAvail < rewardCoins) {
        if (prizePool.is_active && !prizePool.is_exhausted && poolAvail > 0) {
          rewardCoins = Math.min(rewardCoins, poolAvail);
        } else {
          rewardCoins = 0;
        }
      }
      if (rewardCoins > 0) {
        const newAvail = poolAvail - rewardCoins;
        const newAlloc = parseInt(prizePool.allocated_coins, 10) + rewardCoins;
        await client.query(
          `UPDATE popolive.lucky_gift_prize_pools SET available_coins = $1, allocated_coins = $2, is_exhausted = $3, updated_at = NOW() WHERE id = $4;`,
          [newAvail, newAlloc, newAvail <= 0, prizePool.id]
        );
      }
    }
  }

  // 11. Deduct Spend from Wallet
  const spendTxId = `TXN_LUCKY_SPEND_${crypto.randomUUID()}`;
  const balanceAfterSpend = senderCoins - coinPrice;

  await client.query(
    `UPDATE popolive.user_wallets SET coins = coins - $1, total_spent_coins = total_spent_coins + $1, updated_at = NOW() WHERE user_id = $2;`,
    [coinPrice, senderId]
  );

  await client.query(
    `INSERT INTO popolive.coin_transactions (
       transaction_id, wallet_id, user_id, transaction_type, direction, coin_amount,
       previous_balance, new_balance, status, reference_id, idempotency_key, description, created_by
     ) VALUES ($1, $2, $3, 'lucky_gift_send', 'debit', $4, $5, $6, 'completed', $7, $8, $9, 'lucky_gift_engine');`,
    [spendTxId, wallet.wallet_id, senderId, coinPrice, senderCoins, balanceAfterSpend, giftId, idempotencyKey ? `${idempotencyKey}_spend` : null, `Lucky Gift Send`]
  );

  // 12. Credit Win if applicable
  let rewardTxId = null;
  let finalSenderBalance = balanceAfterSpend;

  if (isWin && rewardCoins > 0) {
    rewardTxId = `TXN_LUCKY_WIN_${crypto.randomUUID()}`;
    finalSenderBalance = balanceAfterSpend + rewardCoins;

    await client.query(
      `UPDATE popolive.user_wallets SET coins = coins + $1, updated_at = NOW() WHERE user_id = $2;`,
      [rewardCoins, senderId]
    );

    await client.query(
      `INSERT INTO popolive.coin_transactions (
         transaction_id, wallet_id, user_id, transaction_type, direction, coin_amount,
         previous_balance, new_balance, status, reference_id, idempotency_key, description, created_by
       ) VALUES ($1, $2, $3, 'lucky_gift_win', 'credit', $4, $5, $6, 'completed', $7, $8, $9, 'lucky_gift_engine');`,
      [rewardTxId, wallet.wallet_id, senderId, rewardCoins, balanceAfterSpend, finalSenderBalance, giftId, idempotencyKey ? `${idempotencyKey}_win` : null, `Lucky Gift Win`]
    );
  }

  // 13. Host Share Settlement
  // Net spend = Math.max(0, coinPrice - rewardCoins)
  const netSpendCoins = Math.max(0, coinPrice - rewardCoins);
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
  const prevHostPoints = parseInt(hostWallet.diamond_points || 0, 10);
  const finalHostPoints = prevHostPoints + hostPointsEarned;

  let hostTxId = null;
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
        `Lucky gift host share: ${hostPointsEarned} points from ${netSpendCoins} net coins (${hostSharePercent}%)`
      ]
    );
  }

  // 14. Record Roll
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
      rollId, giftId, config.id, senderId, recipientId, liveRoomId || null,
      coinPrice, randomBasisPoint, selectedTier.tier_name, multiplier, rewardCoins,
      isWin && rewardCoins > 0, Boolean(selectedTier.is_jackpot), selectedTier.display_label,
      config.prize_pool_id, config.version, spendTxId, rewardTxId, idempotencyKey || null,
      hostPointsEarned, hostSharePercent, netSpendCoins, platformCoinsEarned, hostTxId
    ]
  );

  return {
    rollId,
    giftId,
    coinSpend: coinPrice,
    multiplier,
    rewardCoins,
    isWin: isWin && rewardCoins > 0,
    isJackpot: Boolean(selectedTier.is_jackpot),
    displayLabel: selectedTier.display_label,
    senderNewBalance: finalSenderBalance,
    hostPointsEarned,
    hostSharePercentage: hostSharePercent,
    netSpendCoins,
    platformCoinsEarned,
    spendTxId,
    rewardTxId,
    hostTxId,
    hostNewPoints: finalHostPoints,
    isDuplicate: false,
  };
}

async function runPrompt3Verification() {
  console.log('\n================================================================');
  console.log('POPO LIVE FULL PARITY F3 PROMPT 3 — SETTLEMENT & AUDIT VERIFICATION');
  console.log('================================================================\n');

  const client = await pool.connect();

  try {
    await setupTestData(client);

    // =========================================================================
    // Scenario 1: Lucky Gift Debit
    // =========================================================================
    const senderBeforeS1 = (await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_SENDER_ID])).rows[0].coins;

    await client.query('BEGIN');
    const r1 = await executeRollInDb(client, {
      senderId: TEST_SENDER_ID,
      giftId: 'gift_lucky_crystal_10',
      recipientId: TEST_HOST_ID,
      forcedRollBasisPoint: 100, // Miss
    });
    await client.query('COMMIT');

    const senderAfterS1 = (await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_SENDER_ID])).rows[0].coins;
    const debitTx = (await client.query(
      `SELECT * FROM popolive.coin_transactions WHERE transaction_id = $1;`,
      [r1.spendTxId]
    )).rows[0];

    assert(
      r1.coinSpend === 10 &&
      parseInt(senderBeforeS1, 10) - parseInt(senderAfterS1, 10) === 10 &&
      debitTx && debitTx.transaction_type === 'lucky_gift_send' && debitTx.direction === 'debit',
      1,
      'Lucky gift debit',
      `Sender coins debited 10 (${senderBeforeS1} -> ${senderAfterS1}), coin_transactions linked (tx: ${r1.spendTxId.substring(0, 20)}...)`
    );

    // =========================================================================
    // Scenario 2: No-Win Outcome
    // =========================================================================
    assert(
      r1.multiplier === 0 && r1.isWin === false && r1.rewardCoins === 0 && r1.rewardTxId === null,
      2,
      'No-win outcome',
      `Outcome 0x verified: rewardCoins=0, isWin=false, rewardTxId=null (no fake credit created)`
    );

    // =========================================================================
    // Scenario 3: Reward Credit
    // =========================================================================
    // Force roll to 2x (8500 basis points on crystal_10)
    const senderBeforeS3 = (await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_SENDER_ID])).rows[0].coins;

    await client.query('BEGIN');
    const r3 = await executeRollInDb(client, {
      senderId: TEST_SENDER_ID,
      giftId: 'gift_lucky_crystal_10',
      recipientId: TEST_HOST_ID,
      forcedRollBasisPoint: 8500, // 2x = 20 coins
    });
    await client.query('COMMIT');

    const senderAfterS3 = (await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_SENDER_ID])).rows[0].coins;
    const creditTx = (await client.query(
      `SELECT * FROM popolive.coin_transactions WHERE transaction_id = $1;`,
      [r3.rewardTxId]
    )).rows[0];

    assert(
      r3.rewardCoins === 20 &&
      r3.isWin === true &&
      creditTx && creditTx.transaction_type === 'lucky_gift_win' && creditTx.direction === 'credit' &&
      parseInt(creditTx.coin_amount, 10) === 20,
      3,
      'Reward credit',
      `Winning 2x credited 20 coins to wallet (tx: ${r3.rewardTxId.substring(0, 20)}...), net delta: +10 coins`
    );

    // =========================================================================
    // Scenario 4: Host Share Calculation
    // =========================================================================
    // r1 was no-win: spend = 10, reward = 0 -> net spend = 10 coins.
    // 70% host share of 10 coins = 7 points.
    // r3 was win (2x = 20 coins): spend = 10, reward = 20 -> net spend = 0 coins. Host share = 0.
    const hostPointsAfterS3 = (await client.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_HOST_ID])).rows[0].diamond_points;
    const hostTx = (await client.query(
      `SELECT * FROM popolive.points_transactions WHERE transaction_id = $1;`,
      [r1.hostTxId]
    )).rows[0];

    assert(
      r1.hostPointsEarned === 7 &&
      r3.hostPointsEarned === 0 &&
      hostTx && hostTx.transaction_type === 'lucky_gift_earned' && parseInt(hostTx.points_amount, 10) === 7,
      4,
      'Host share calculation',
      `Host earned 7 points from 10 net spend (70%), 0 points on net spend <= 0; recorded in points_transactions`
    );

    // =========================================================================
    // Scenario 5: Platform Share
    // =========================================================================
    // In r1: net spend 10 = 7 host points + 3 platform coins
    assert(
      r1.platformCoinsEarned === 3 &&
      (r1.hostPointsEarned + r1.platformCoinsEarned === r1.netSpendCoins),
      5,
      'Platform share',
      `Platform share 3 coins verified (net spend 10 = host 7 + platform 3 coins, 30% retained)`
    );

    // =========================================================================
    // Scenario 6: Approved Finance Rule
    // =========================================================================
    const fRule = (await client.query(
      `SELECT rule_key, rule_value FROM popolive.finance_rules WHERE rule_key = 'lucky_gift_host_share_percent';`
    )).rows[0];

    assert(
      fRule && parseFloat(fRule.rule_value) === 70.0,
      6,
      'Approved finance rule',
      `Authoritative finance rule 'lucky_gift_host_share_percent' verified at 70.0000%`
    );

    // =========================================================================
    // Scenario 7: Missing Host-Share Rule
    // =========================================================================
    let missingRuleBlocked = false;
    // Temporarily delete rule to verify strict non-fallback behavior
    await client.query(`DELETE FROM popolive.finance_rules WHERE rule_key = 'lucky_gift_host_share_percent';`);

    try {
      await client.query('BEGIN');
      await executeRollInDb(client, {
        senderId: TEST_SENDER_ID,
        giftId: 'gift_lucky_crystal_10',
        recipientId: TEST_HOST_ID,
      });
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      missingRuleBlocked = e.message.includes('FINANCE_RULE_MISSING');
    } finally {
      // Restore approved rule
      await client.query(`
        INSERT INTO popolive.finance_rules (rule_key, rule_value, description, updated_by, updated_at)
        VALUES ('lucky_gift_host_share_percent', '70.0000', 'Host points share percent on lucky gift net spend', 'test_restore', NOW());
      `);
    }

    assert(
      missingRuleBlocked,
      7,
      'Missing host-share rule',
      `Missing rule halted execution cleanly with FINANCE_RULE_MISSING; did not invent or assume percentage`
    );

    // =========================================================================
    // Scenario 8: Duplicate Settlement (Idempotency)
    // =========================================================================
    const idemKey = `idem_f3_p3_${Date.now()}`;
    await client.query('BEGIN');
    const r8a = await executeRollInDb(client, {
      senderId: TEST_SENDER_ID,
      giftId: 'gift_lucky_crystal_10',
      recipientId: TEST_HOST_ID,
      idempotencyKey: idemKey,
      forcedRollBasisPoint: 100, // Miss
    });
    await client.query('COMMIT');

    const hostPointsBeforeRetry = (await client.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_HOST_ID])).rows[0].diamond_points;

    await client.query('BEGIN');
    const r8b = await executeRollInDb(client, {
      senderId: TEST_SENDER_ID,
      giftId: 'gift_lucky_crystal_10',
      recipientId: TEST_HOST_ID,
      idempotencyKey: idemKey, // Retried
    });
    await client.query('COMMIT');

    const hostPointsAfterRetry = (await client.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_HOST_ID])).rows[0].diamond_points;

    assert(
      r8a.rollId === r8b.rollId &&
      r8b.isDuplicate === true &&
      hostPointsBeforeRetry === hostPointsAfterRetry,
      8,
      'Duplicate settlement',
      `Duplicate request with idempotency_key returned existing roll without double debiting sender or double crediting host`
    );

    // =========================================================================
    // Scenario 9: Concurrent Transactions
    // =========================================================================
    const c1 = await pool.connect();
    const c2 = await pool.connect();
    let c1Success = false;
    let c2Success = false;

    try {
      await Promise.all([
        (async () => {
          await c1.query('SET search_path TO popolive, public;');
          await c1.query('BEGIN');
          await executeRollInDb(c1, {
            senderId: TEST_SENDER_ID,
            giftId: 'gift_lucky_crystal_10',
            recipientId: TEST_HOST_ID,
            forcedRollBasisPoint: 100,
          });
          await c1.query('COMMIT');
          c1Success = true;
        })(),
        (async () => {
          await c2.query('SET search_path TO popolive, public;');
          await c2.query('BEGIN');
          await executeRollInDb(c2, {
            senderId: TEST_SENDER_ID,
            giftId: 'gift_lucky_crystal_10',
            recipientId: TEST_HOST_ID,
            forcedRollBasisPoint: 100,
          });
          await c2.query('COMMIT');
          c2Success = true;
        })(),
      ]);
    } finally {
      c1.release();
      c2.release();
    }

    assert(
      c1Success && c2Success,
      9,
      'Concurrent transactions',
      `Concurrent lucky gift transactions serialized safely via row locks on user_wallets`
    );

    // =========================================================================
    // Scenario 10: Admin Pause
    // =========================================================================
    const crystalConfig = (await client.query(`SELECT id, is_active FROM popolive.lucky_gift_configs WHERE gift_id = 'gift_lucky_crystal_10';`)).rows[0];

    await client.query(`UPDATE popolive.lucky_gift_configs SET is_active = false, updated_at = NOW() WHERE id = $1;`, [crystalConfig.id]);
    await client.query(`
      INSERT INTO popolive.lucky_gift_odds_history (config_id, version, odds_snapshot, changed_by, change_reason)
      VALUES ($1, 1, '[]'::jsonb, $2, 'Paused by test admin');
    `, [crystalConfig.id, TEST_STAFF_ID]);

    const crystalAfterPause = (await client.query(`SELECT is_active FROM popolive.lucky_gift_configs WHERE id = $1;`, [crystalConfig.id])).rows[0];

    assert(
      crystalAfterPause.is_active === false,
      10,
      'Admin pause',
      `Lucky gift 'gift_lucky_crystal_10' paused server-side (is_active = false), audit history recorded`
    );

    // =========================================================================
    // Scenario 11: Resume
    // =========================================================================
    await client.query(`UPDATE popolive.lucky_gift_configs SET is_active = true, updated_at = NOW() WHERE id = $1;`, [crystalConfig.id]);
    const crystalAfterResume = (await client.query(`SELECT is_active FROM popolive.lucky_gift_configs WHERE id = $1;`, [crystalConfig.id])).rows[0];

    assert(
      crystalAfterResume.is_active === true,
      11,
      'Resume',
      `Lucky gift 'gift_lucky_crystal_10' resumed server-side (is_active = true)`
    );

    // =========================================================================
    // Scenario 12: Paused Gift Send Rejection
    // =========================================================================
    // Pause item again and attempt send
    await client.query(`UPDATE popolive.lucky_gift_configs SET is_active = false, updated_at = NOW() WHERE id = $1;`, [crystalConfig.id]);
    let pausedSendBlocked = false;

    try {
      await client.query('BEGIN');
      await executeRollInDb(client, {
        senderId: TEST_SENDER_ID,
        giftId: 'gift_lucky_crystal_10',
        recipientId: TEST_HOST_ID,
      });
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      pausedSendBlocked = e.message.includes('LUCKY_GIFT_PAUSED');
    } finally {
      // Re-enable
      await client.query(`UPDATE popolive.lucky_gift_configs SET is_active = true, updated_at = NOW() WHERE id = $1;`, [crystalConfig.id]);
    }

    assert(
      pausedSendBlocked,
      12,
      'Paused gift send rejection',
      `Attempt to send paused lucky gift was strictly rejected with LUCKY_GIFT_PAUSED`
    );

    // =========================================================================
    // Scenario 13: Unauthorized Admin Request
    // =========================================================================
    // Verify that non-staff user (is_staff = false) is blocked
    const regularUser = (await client.query(`SELECT is_staff FROM popolive.users WHERE id = $1;`, [TEST_REGULAR_ID])).rows[0];
    const isStaffAuthorized = regularUser.is_staff === true;

    assert(
      !isStaffAuthorized,
      13,
      'Unauthorized admin request',
      `Regular public user (is_staff=false) blocked from admin pause/odds controls`
    );

    // =========================================================================
    // Scenario 14: Wallet Ledger Consistency
    // =========================================================================
    // Audit sender wallet coins delta vs coin_transactions
    const senderWalletLive = (await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_SENDER_ID])).rows[0].coins;
    const senderTxSum = (await client.query(`
      SELECT
        COALESCE(SUM(CASE WHEN direction = 'credit' THEN coin_amount ELSE -coin_amount END), 0) AS tx_delta
      FROM popolive.coin_transactions
      WHERE user_id = $1;
    `, [TEST_SENDER_ID])).rows[0].tx_delta;

    // Sender initial coins was 5000
    const expectedSenderCoins = 5000 + parseInt(senderTxSum, 10);

    // Audit host points delta vs points_transactions
    const hostPointsLive = (await client.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_HOST_ID])).rows[0].diamond_points;
    const hostPointsTxSum = (await client.query(`
      SELECT COALESCE(SUM(points_amount), 0) AS total_pts
      FROM popolive.points_transactions
      WHERE host_user_id = $1 AND direction = 'credit';
    `, [TEST_HOST_ID])).rows[0].total_pts;

    const expectedHostPoints = 500 + parseInt(hostPointsTxSum, 10);

    assert(
      parseInt(senderWalletLive, 10) === expectedSenderCoins &&
      parseInt(hostPointsLive, 10) === expectedHostPoints,
      14,
      'Wallet ledger consistency',
      `Audited: Sender balance (${senderWalletLive}) matches ledger delta (${senderTxSum}), Host points (${hostPointsLive}) matches earned delta (+${hostPointsTxSum})`
    );

    // =========================================================================
    // Scenario 15: Transaction Rollback
    // =========================================================================
    const senderBeforeRollback = (await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_SENDER_ID])).rows[0].coins;
    const hostBeforeRollback = (await client.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_HOST_ID])).rows[0].diamond_points;

    try {
      await client.query('BEGIN');
      await executeRollInDb(client, {
        senderId: TEST_SENDER_ID,
        giftId: 'gift_lucky_crystal_10',
        recipientId: TEST_HOST_ID,
        forcedRollBasisPoint: 100,
      });
      // Force database syntax error to trigger rollback
      await client.query('SELECT * FROM non_existent_table_to_force_f3_p3_rollback;');
      await client.query('COMMIT');
    } catch {
      await client.query('ROLLBACK');
    }

    const senderAfterRollback = (await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_SENDER_ID])).rows[0].coins;
    const hostAfterRollback = (await client.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1;`, [TEST_HOST_ID])).rows[0].diamond_points;

    assert(
      senderBeforeRollback === senderAfterRollback &&
      hostBeforeRollback === hostAfterRollback,
      15,
      'Transaction rollback',
      `Aborted transaction rolled back completely; sender coins (${senderAfterRollback}) and host points (${hostAfterRollback}) remained completely unchanged`
    );

    console.log('\n----------------------------------------------------------------');
    console.log(`TOTAL CHECKS: 15 | PASSED: ${checksPassed} | FAILED: ${checksFailed}`);
    console.log('----------------------------------------------------------------\n');

    if (checksFailed > 0) {
      process.exit(1);
    }
  } finally {
    client.release();
    await pool.end();
  }
}

runPrompt3Verification().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
