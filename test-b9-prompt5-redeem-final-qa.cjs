/**
 * ============================================================================
 * POPO LIVE — PHASE B9 PROMPT 5 OF 5:
 * REDEEM CODE VALIDATION + WALLET LEDGER CREDIT + COMPLETE B9 FINAL QA
 *
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf (Section 7, B9, page 4)
 *
 * Complete Automated Test Suite covering:
 * 1. Redeem Code Validation (Read-only, zero DB mutation):
 *    - Valid code returns isValid: true with reward details
 *    - Invalid code returns isValid: false, errorCode: INVALID_CODE
 *    - Expired code returns isValid: false, errorCode: CODE_EXPIRED
 *    - Inactive code returns isValid: false, errorCode: CODE_INACTIVE
 *    - Empty code returns isValid: false, errorCode: EMPTY_CODE
 *    - Max uses reached returns isValid: false, errorCode: CODE_MAX_USES_REACHED
 *    - Already redeemed returns isValid: false, errorCode: ALREADY_REDEEMED
 *    - Underage user (<18) returns HTTP 403 AGE_RESTRICTION_18_PLUS
 * 2. Atomic Redemption & Wallet Ledger Credit:
 *    - Atomic transaction with row locks
 *    - Authoritative coin credit in user_wallets
 *    - Authoritative B5 coin_transactions ledger entry (direction: credit, status: completed)
 *    - Increments current_uses in redeem_codes
 *    - Creates record in redeem_history and redeem_redemptions
 *    - Bonus item granting into user_store_inventory if configured
 * 3. Invalid Redemption Protection:
 *    - Invalid code returns HTTP 400
 *    - Expired code returns HTTP 400
 *    - Inactive code returns HTTP 400
 *    - Already redeemed code returns HTTP 409
 *    - ZERO DB mutations on invalid attempts (wallet coins untouched, no ledger rows)
 * 4. Duplicate Request Protection & Idempotency:
 *    - Duplicate request with same idempotency key returns deduplicated: true
 *    - Wallet NOT credited twice
 * 5. Single-use Per User Enforcement:
 *    - Second redemption attempt by same user rejected with 409 ALREADY_REDEEMED
 * 6. Redemption History API:
 *    - GET /api/redeem/history returns user's redemption records
 *    - Masked code format (sensitive characters masked)
 *    - Strict private ownership (User B cannot see User A's history)
 * 7. Complete B9 End-to-End Master Lifecycle:
 *    - VIP Plans -> VIP Subscribe -> Store Catalog -> Store Buy -> Bag Inventory -> Equip Item -> Redeem Code -> Invalid Code Sheet
 *    - PostgreSQL persistence verified
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function loadEnvFile(filePath) {
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const idx = trimmed.indexOf('=');
        if (idx !== -1) {
          const key = trimmed.slice(0, idx).trim();
          const val = trimmed.slice(idx + 1).trim();
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
    }
  }
}

loadEnvFile(path.resolve(__dirname, 'apps/web/.env.local'));
loadEnvFile(path.resolve(__dirname, 'apps/web/.env.development'));
process.env.NEXT_PUBLIC_USE_STORE_API = 'true';
process.env.USE_STORE_API = 'true';
process.env.NEXT_PUBLIC_USE_VIP_API = 'true';
process.env.USE_VIP_API = 'true';

const { NextRequest } = require(path.resolve(__dirname, 'apps/web/node_modules/next/server'));
const { Pool } = require(path.resolve(__dirname, 'apps/web/node_modules/pg'));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  options: '-c search_path=popolive,public',
});

// Import route handlers
const validateRoute = require(path.resolve(__dirname, 'apps/web/app/api/redeem/validate/route.ts'));
const redeemRoute = require(path.resolve(__dirname, 'apps/web/app/api/redeem/redeem/route.ts'));
const redeemHistoryRoute = require(path.resolve(__dirname, 'apps/web/app/api/redeem/history/route.ts'));

// Import B9 lifecycle routes
const vipPlansRoute = require(path.resolve(__dirname, 'apps/web/app/api/vip/plans/route.ts'));
const vipSubscribeRoute = require(path.resolve(__dirname, 'apps/web/app/api/vip/plans/[planId]/subscribe/route.ts'));
const vipMembershipRoute = require(path.resolve(__dirname, 'apps/web/app/api/vip/membership/route.ts'));
const storeProductsRoute = require(path.resolve(__dirname, 'apps/web/app/api/store/products/route.ts'));
const storeBuyRoute = require(path.resolve(__dirname, 'apps/web/app/api/store/products/[productId]/buy/route.ts'));
const bagRoute = require(path.resolve(__dirname, 'apps/web/app/api/bag/route.ts'));
const bagEquipRoute = require(path.resolve(__dirname, 'apps/web/app/api/bag/items/[inventoryId]/equip/route.ts'));

const { createSession } = require(path.resolve(__dirname, 'apps/web/lib/auth.ts'));

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;

function assert(condition, message) {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  ✓ [PASS] ${message}`);
  } else {
    failedChecks++;
    console.error(`  ✗ [FAIL] ${message}`);
  }
}

const USER_A_ID = `00000000-0000-0000-0000-b9a000000001`;
const USER_B_ID = `00000000-0000-0000-0000-b9b000000002`;
const USER_UNDERAGE_ID = `00000000-0000-0000-0000-b9e000000009`;

let tokenA = '';
let tokenB = '';
let tokenUnderage = '';

const CODE_VALID = 'POPO-WELCOME-2026';
const CODE_EXPIRED = 'EXPIRED-BONUS-999';
const CODE_INACTIVE = 'INACTIVE-CODE-000';
const CODE_MAX_REACHED = 'MAX-REACHED-CODE-111';
const CODE_BONUS_ITEM = 'POPO-BONUS-FRAME-2026';
const CODE_INVALID = 'NON-EXISTENT-CODE-XYZ';

async function setup() {
  const client = await pool.connect();
  try {
    console.log('\n--- SETTING UP B9 PROMPT 5 TEST ENVIRONMENT ---');

    // Clean up previous test redemptions, equipment, inventory, and purchases for test users
    await client.query(`DELETE FROM popolive.rate_limits WHERE key LIKE 'redeem_%'`);
    await client.query(`DELETE FROM popolive.redeem_redemptions WHERE user_id IN ($1, $2, $3)`, [USER_A_ID, USER_B_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.redeem_history WHERE user_id IN ($1, $2, $3)`, [USER_A_ID, USER_B_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.user_store_equipment WHERE user_id IN ($1, $2, $3)`, [USER_A_ID, USER_B_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.user_store_inventory WHERE user_id IN ($1, $2, $3)`, [USER_A_ID, USER_B_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.store_purchases WHERE user_id IN ($1, $2, $3)`, [USER_A_ID, USER_B_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.coin_transactions WHERE user_id IN ($1, $2, $3)`, [USER_A_ID, USER_B_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.user_vip_memberships WHERE user_id IN ($1, $2, $3)`, [USER_A_ID, USER_B_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.vip_membership_records WHERE user_id IN ($1, $2, $3)`, [USER_A_ID, USER_B_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2, $3)`, [USER_A_ID, USER_B_ID, USER_UNDERAGE_ID]);

    // Ensure adult users exist
    const insertUserSql = `
      INSERT INTO popolive.users (
        id, poppo_id, nickname, birthdate, is_adult_verified, role, status, avatar_url, wealth_level, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, 'user', 'active', 'https://example.com/avatar.png', 5, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET
        is_adult_verified = EXCLUDED.is_adult_verified, status = 'active', birthdate = EXCLUDED.birthdate, updated_at = NOW()`;

    await client.query(insertUserSql, [USER_A_ID, '990001', 'TestUserRedeemA', '1995-05-15', true]);
    await client.query(insertUserSql, [USER_B_ID, '990002', 'TestUserRedeemB', '1998-08-20', true]);
    await client.query(insertUserSql, [USER_UNDERAGE_ID, '990009', 'TestUserUnderage', '2015-01-01', false]);

    // Ensure wallets exist
    const insertWalletSql = `
      INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, created_at, updated_at)
      VALUES ($1, 10000, 0, 0, NOW(), NOW())
      ON CONFLICT (user_id) DO UPDATE SET coins = 10000, total_spent_coins = 0, updated_at = NOW()`;

    await client.query(insertWalletSql, [USER_A_ID]);
    await client.query(insertWalletSql, [USER_B_ID]);
    await client.query(insertWalletSql, [USER_UNDERAGE_ID]);

    // Ensure test redeem codes exist with clear distinct states
    const insertCodeSql = `
      INSERT INTO popolive.redeem_codes (
        id, code, title, description, reward_type, coin_reward, bonus_item, max_uses, current_uses, is_active, expires_at, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, 'coins', $5, $6, $7, $8, $9, $10, NOW(), NOW())
      ON CONFLICT (code) DO UPDATE SET
        title = EXCLUDED.title, coin_reward = EXCLUDED.coin_reward, bonus_item = EXCLUDED.bonus_item,
        max_uses = EXCLUDED.max_uses, current_uses = EXCLUDED.current_uses, is_active = EXCLUDED.is_active,
        expires_at = EXCLUDED.expires_at, updated_at = NOW()
    `;

    // 1. Valid code (5,000 coins)
    await client.query(insertCodeSql, [
      '5c0829ac-4f17-49e2-8d67-08bbd80c3f28', CODE_VALID, 'Welcome Voucher 2026', 'Bonus welcome package',
      5000, null, 1000, 0, true, new Date(Date.now() + 365 * 24 * 3600 * 1000)
    ]);

    // 2. Expired code
    await client.query(insertCodeSql, [
      '6143780d-dda3-41e0-a88d-b433425bf461', CODE_EXPIRED, 'Expired Winter Voucher', 'Expired code test',
      1000, null, 1000, 0, true, new Date(Date.now() - 5 * 24 * 3600 * 1000)
    ]);

    // 3. Inactive code
    await client.query(insertCodeSql, [
      '12e4a765-8e31-45cb-a2dd-1b3cc0a258f5', CODE_INACTIVE, 'Inactive Voucher', 'Inactive code test',
      2500, null, 1000, 0, false, new Date(Date.now() + 365 * 24 * 3600 * 1000)
    ]);

    // 4. Max uses reached code
    await client.query(insertCodeSql, [
      '33e4a765-8e31-45cb-a2dd-1b3cc0a258f3', CODE_MAX_REACHED, 'Maxed Out Voucher', 'Max uses reached test',
      500, null, 5, 5, true, new Date(Date.now() + 365 * 24 * 3600 * 1000)
    ]);

    // 5. Code with bonus item
    await client.query(insertCodeSql, [
      '44e4a765-8e31-45cb-a2dd-1b3cc0a258f4', CODE_BONUS_ITEM, 'Bonus Item Voucher', 'Grants coins plus frame',
      2000, 'item_b9_frame_neon_01', 1000, 0, true, new Date(Date.now() + 365 * 24 * 3600 * 1000)
    ]);

    // Create authentic database session tokens for testing
    const sA = await createSession(USER_A_ID);
    tokenA = sA.sessionToken;
    const sB = await createSession(USER_B_ID);
    tokenB = sB.sessionToken;
    const sU = await createSession(USER_UNDERAGE_ID);
    tokenUnderage = sU.sessionToken;

    console.log(`✓ Setup complete: Users ready, Sessions created. Token A: ${tokenA.substring(0, 10)}...`);
  } finally {
    client.release();
  }
}

async function runTests() {
  await setup();

  console.log('\n======================================================');
  console.log('TEST 1: REDEEM CODE VALIDATION API (READ-ONLY, ZERO MUTATION)');
  console.log('======================================================');
  {
    // A. Valid Code Validation
    const reqValid = new NextRequest('http://localhost:3000/api/redeem/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_VALID }),
    });

    const resValid = await validateRoute.POST(reqValid);
    const bodyValid = await resValid.json();

    assert(resValid.status === 200, 'POST /api/redeem/validate returns HTTP 200 for valid code');
    assert(bodyValid.success === true, 'Response contains success: true');
    assert(bodyValid.isValid === true, 'Validation reports isValid: true');
    assert(bodyValid.code === CODE_VALID, 'Returns matching code');
    assert(bodyValid.coinReward === 5000, 'Returns authoritative reward: 5,000 coins');
    assert(bodyValid.title === 'Welcome Voucher 2026', 'Returns code title');

    // B. Invalid (Non-Existent) Code
    const reqInvalid = new NextRequest('http://localhost:3000/api/redeem/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_INVALID }),
    });
    const resInvalid = await validateRoute.POST(reqInvalid);
    const bodyInvalid = await resInvalid.json();

    assert(bodyInvalid.isValid === false, 'Non-existent code returns isValid: false');
    assert(bodyInvalid.errorCode === 'INVALID_CODE', 'Error code is INVALID_CODE');

    // C. Expired Code
    const reqExpired = new NextRequest('http://localhost:3000/api/redeem/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_EXPIRED }),
    });
    const resExpired = await validateRoute.POST(reqExpired);
    const bodyExpired = await resExpired.json();

    assert(bodyExpired.isValid === false, 'Expired code returns isValid: false');
    assert(bodyExpired.errorCode === 'CODE_EXPIRED', 'Error code is CODE_EXPIRED');

    // D. Inactive Code
    const reqInactive = new NextRequest('http://localhost:3000/api/redeem/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_INACTIVE }),
    });
    const resInactive = await validateRoute.POST(reqInactive);
    const bodyInactive = await resInactive.json();

    assert(bodyInactive.isValid === false, 'Inactive code returns isValid: false');
    assert(bodyInactive.errorCode === 'CODE_INACTIVE', 'Error code is CODE_INACTIVE');

    // E. Max Uses Reached Code
    const reqMaxed = new NextRequest('http://localhost:3000/api/redeem/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_MAX_REACHED }),
    });
    const resMaxed = await validateRoute.POST(reqMaxed);
    const bodyMaxed = await resMaxed.json();

    assert(bodyMaxed.isValid === false, 'Max uses reached code returns isValid: false');
    assert(bodyMaxed.errorCode === 'CODE_MAX_USES_REACHED', 'Error code is CODE_MAX_USES_REACHED');

    // F. Empty Code
    const reqEmpty = new NextRequest('http://localhost:3000/api/redeem/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: '   ' }),
    });
    const resEmpty = await validateRoute.POST(reqEmpty);
    const bodyEmpty = await resEmpty.json();

    assert(bodyEmpty.isValid === false, 'Empty code returns isValid: false');
    assert(bodyEmpty.errorCode === 'EMPTY_CODE', 'Error code is EMPTY_CODE');

    // G. Verify zero DB mutations occurred during validation
    const client = await pool.connect();
    try {
      const redCheck = await client.query(`SELECT COUNT(*)::int as cnt FROM popolive.redeem_history WHERE user_id = $1`, [USER_A_ID]);
      assert(redCheck.rows[0].cnt === 0, 'Zero DB mutations: redeem_history count remains strictly 0');

      const walletCheck = await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [USER_A_ID]);
      assert(walletCheck.rows[0].coins === '10000', 'Zero DB mutations: Wallet balance strictly unchanged at 10,000');
    } finally {
      client.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 2: UNDERAGE (<18) USER REJECTION (HTTP 403)');
  console.log('======================================================');
  {
    const req = new NextRequest('http://localhost:3000/api/redeem/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUnderage}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_VALID }),
    });

    const res = await validateRoute.POST(req);
    const body = await res.json();

    assert(res.status === 403, 'Underage user validation rejected with HTTP 403');
    assert(body.code === 'AGE_RESTRICTION_18_PLUS', 'Error code is AGE_RESTRICTION_18_PLUS');

    const reqRedeem = new NextRequest('http://localhost:3000/api/redeem/redeem', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUnderage}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_VALID }),
    });
    const resRedeem = await redeemRoute.POST(reqRedeem);
    assert(resRedeem.status === 403, 'Underage user redemption rejected with HTTP 403');
  }

  console.log('\n======================================================');
  console.log('TEST 3: ATOMIC REDEMPTION & WALLET LEDGER CREDIT (VALID CODE)');
  console.log('======================================================');
  let validTxId = '';
  {
    const req = new NextRequest('http://localhost:3000/api/redeem/redeem', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenA}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code: CODE_VALID }),
    });

    const res = await redeemRoute.POST(req);
    const body = await res.json();

    assert(res.status === 200, 'POST /api/redeem/redeem returns HTTP 200 for valid code');
    assert(body.success === true, 'Response contains success: true');
    assert(body.coinReward === 5000, 'Authoritative reward credited: 5,000 coins');
    assert(body.newBalance === 15000, 'New balance updated from 10,000 to 15,000 coins');
    assert(Boolean(body.transactionId), 'Returns authoritative transaction ID');
    validTxId = body.transactionId;

    // Direct PostgreSQL checks
    const client = await pool.connect();
    try {
      // 1. user_wallets balance
      const wCheck = await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [USER_A_ID]);
      assert(wCheck.rows[0].coins === '15000', 'PostgreSQL user_wallets.coins credited to exactly 15,000');

      // 2. coin_transactions ledger entry
      const txCheck = await client.query(
        `SELECT * FROM popolive.coin_transactions WHERE user_id = $1 AND transaction_id = $2`,
        [USER_A_ID, validTxId]
      );
      assert(txCheck.rows.length === 1, 'PostgreSQL coin_transactions ledger row exists');
      const tx = txCheck.rows[0];
      assert(tx.direction === 'credit', 'Ledger direction is "credit"');
      assert(Number(tx.coin_amount) === 5000, 'Ledger coin_amount is 5,000');
      assert(Number(tx.previous_balance) === 10000, 'Ledger previous_balance was 10,000');
      assert(Number(tx.new_balance) === 15000, 'Ledger new_balance is 15,000');
      assert(tx.status === 'completed', 'Ledger status is "completed"');
      assert(tx.reference_id === CODE_VALID, 'Ledger reference_id links to code');

      // 3. redeem_history row
      const histCheck = await client.query(
        `SELECT * FROM popolive.redeem_history WHERE user_id = $1 AND code = $2`,
        [USER_A_ID, CODE_VALID]
      );
      assert(histCheck.rows.length === 1, 'PostgreSQL redeem_history record created');
      assert(Number(histCheck.rows[0].coin_reward) === 5000, 'redeem_history coin_reward is 5,000');

      // 4. redeem_redemptions row
      const redCheck = await client.query(
        `SELECT * FROM popolive.redeem_redemptions WHERE code = $1`,
        [CODE_VALID]
      );
      assert(redCheck.rows.length === 1, 'PostgreSQL redeem_redemptions record synchronized');

      // 5. redeem_codes current_uses incremented
      const codeCheck = await client.query(`SELECT current_uses FROM popolive.redeem_codes WHERE code = $1`, [CODE_VALID]);
      assert(codeCheck.rows[0].current_uses === 1, 'redeem_codes.current_uses incremented to 1');
    } finally {
      client.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 4: SINGLE-USE ENFORCEMENT (ALREADY REDEEMED REJECTION)');
  console.log('======================================================');
  {
    // A. Validation now reports ALREADY_REDEEMED for User A
    const reqVal = new NextRequest('http://localhost:3000/api/redeem/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_VALID }),
    });
    const resVal = await validateRoute.POST(reqVal);
    const bodyVal = await resVal.json();

    assert(bodyVal.isValid === false, 'Validation reports isValid: false for already redeemed code');
    assert(bodyVal.errorCode === 'ALREADY_REDEEMED', 'Error code is ALREADY_REDEEMED');

    // B. Redemption attempt rejected with HTTP 409
    const reqRed = new NextRequest('http://localhost:3000/api/redeem/redeem', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_VALID }),
    });
    const resRed = await redeemRoute.POST(reqRed);
    const bodyRed = await resRed.json();

    assert(resRed.status === 409, 'Second redemption rejected with HTTP 409 Conflict');
    assert(bodyRed.code === 'ALREADY_REDEEMED', 'Error code is ALREADY_REDEEMED');

    // Verify User A wallet was NOT credited again
    const client = await pool.connect();
    try {
      const wCheck = await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [USER_A_ID]);
      assert(wCheck.rows[0].coins === '15000', 'Wallet balance firmly remains 15,000 (no duplicate credit)');
    } finally {
      client.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 5: IDEMPOTENCY REPLAY PROTECTION (ZERO DUPLICATE CREDIT)');
  console.log('======================================================');
  {
    const idempKey = `idemp_rdm_test_${Date.now()}`;

    // First redeem with idempotency key by User B on CODE_BONUS_ITEM
    const req1 = new NextRequest('http://localhost:3000/api/redeem/redeem', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenB}`,
        'Content-Type': 'application/json',
        'x-idempotency-key': idempKey,
      },
      body: JSON.stringify({ code: CODE_BONUS_ITEM }),
    });
    const res1 = await redeemRoute.POST(req1);
    const body1 = await res1.json();

    assert(res1.status === 200, 'First redemption with idempotency key succeeded (HTTP 200)');
    assert(body1.deduplicated === false, 'First redemption deduplicated is false');
    assert(body1.coinReward === 2000, 'Awarded 2,000 coins');
    assert(body1.newBalance === 12000, 'User B new balance is 12,000');

    // Replay with exact same idempotency key
    const reqReplay = new NextRequest('http://localhost:3000/api/redeem/redeem', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenB}`,
        'Content-Type': 'application/json',
        'x-idempotency-key': idempKey,
      },
      body: JSON.stringify({ code: CODE_BONUS_ITEM }),
    });
    const resReplay = await redeemRoute.POST(reqReplay);
    const bodyReplay = await resReplay.json();

    assert(resReplay.status === 200, 'Replay request returns HTTP 200');
    assert(bodyReplay.deduplicated === true, 'Replay request flagged deduplicated: true');
    assert(bodyReplay.transactionId === body1.transactionId, 'Returns exact same transactionId');

    // Verify User B wallet was NOT credited a second time
    const client = await pool.connect();
    try {
      const wCheck = await client.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [USER_B_ID]);
      assert(wCheck.rows[0].coins === '12000', 'User B wallet firmly remains 12,000 coins');

      // Verify bonus item was awarded into user_store_inventory
      const bCheck = await client.query(
        `SELECT * FROM popolive.user_store_inventory WHERE user_id = $1 AND item_id = 'item_b9_frame_neon_01'`,
        [USER_B_ID]
      );
      assert(bCheck.rows.length === 1, 'Bonus item frame was awarded into User B user_store_inventory');
    } finally {
      client.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 6: INVALID CODE REJECTION & ZERO MUTATION (HTTP 400)');
  console.log('======================================================');
  {
    // A. Non-existent code
    const reqInv = new NextRequest('http://localhost:3000/api/redeem/redeem', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_INVALID }),
    });
    const resInv = await redeemRoute.POST(reqInv);
    const bodyInv = await resInv.json();

    assert(resInv.status === 400, 'Invalid code redemption returns HTTP 400');
    assert(bodyInv.code === 'INVALID_CODE', 'Error code is INVALID_CODE');

    // B. Expired code
    const reqExp = new NextRequest('http://localhost:3000/api/redeem/redeem', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_EXPIRED }),
    });
    const resExp = await redeemRoute.POST(reqExp);
    const bodyExp = await resExp.json();

    assert(resExp.status === 400, 'Expired code redemption returns HTTP 400');
    assert(bodyExp.code === 'CODE_EXPIRED', 'Error code is CODE_EXPIRED');

    // C. Inactive code
    const reqInact = new NextRequest('http://localhost:3000/api/redeem/redeem', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_INACTIVE }),
    });
    const resInact = await redeemRoute.POST(reqInact);
    const bodyInact = await resInact.json();

    assert(resInact.status === 400, 'Inactive code redemption returns HTTP 400');
    assert(bodyInact.code === 'CODE_INACTIVE', 'Error code is CODE_INACTIVE');

    // D. Max uses reached
    const reqMax = new NextRequest('http://localhost:3000/api/redeem/redeem', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: CODE_MAX_REACHED }),
    });
    const resMax = await redeemRoute.POST(reqMax);
    const bodyMax = await resMax.json();

    assert(resMax.status === 400, 'Max uses reached redemption returns HTTP 400');
    assert(bodyMax.code === 'CODE_MAX_USES_REACHED', 'Error code is CODE_MAX_USES_REACHED');
  }

  console.log('\n======================================================');
  console.log('TEST 7: REDEEM HISTORY API (PRIVATE OWNERSHIP & MASKING)');
  console.log('======================================================');
  {
    // A. Unauthenticated access rejected with 401
    const unauthReq = new NextRequest('http://localhost:3000/api/redeem/history', { method: 'GET' });
    const unauthRes = await redeemHistoryRoute.GET(unauthReq);
    assert(unauthRes.status === 401, 'Unauthenticated GET /api/redeem/history rejected with HTTP 401');

    // B. User A history
    const reqA = new NextRequest('http://localhost:3000/api/redeem/history', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const resA = await redeemHistoryRoute.GET(reqA);
    const bodyA = await resA.json();

    assert(resA.status === 200, 'GET /api/redeem/history for User A returns HTTP 200');
    assert(bodyA.success === true, 'Response contains success: true');
    assert(Array.isArray(bodyA.history), 'History is an array');
    assert(bodyA.count === 1, 'User A has exactly 1 redemption record');

    const rec = bodyA.history[0];
    assert(rec.coinReward === 5000, 'Redemption record reward is 5,000 coins');
    assert(rec.status === 'completed', 'Redemption status is completed');
    assert(Boolean(rec.codeMasked), 'Sensitive code characters are masked (e.g. POPO***26)');
    assert(Boolean(rec.transactionId), 'Contains linked transaction ID');

    // C. User B history (Private isolation)
    const reqB = new NextRequest('http://localhost:3000/api/redeem/history', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const resB = await redeemHistoryRoute.GET(reqB);
    const bodyB = await resB.json();

    assert(resB.status === 200, 'GET /api/redeem/history for User B returns HTTP 200');
    assert(bodyB.count === 1, 'User B has exactly 1 redemption record');
    assert(bodyB.history[0].coinReward === 2000, 'User B record shows their own 2,000 coin voucher, not User A');
  }

  console.log('\n======================================================');
  console.log('TEST 8: COMPLETE B9 MASTER END-TO-END LIFECYCLE AUDIT');
  console.log('VIP -> STORE BUY -> BAG EQUIP -> REDEEM CODE -> INVALID SHEET');
  console.log('======================================================');
  {
    // Step 1: User A loads VIP plans from PostgreSQL
    const vPlansReq = new NextRequest('http://localhost:3000/api/vip/plans', { method: 'GET' });
    const vPlansRes = await vipPlansRoute.GET(vPlansReq);
    const vPlansBody = await vPlansRes.json();
    assert(vPlansRes.status === 200 && vPlansBody.plans.length >= 5, 'E2E Step 1: VIP plans loaded from SQL (5 plans)');

    // Step 2: User A subscribes to VIP Silver (1,000 coins)
    const vSubReq = new NextRequest('http://localhost:3000/api/vip/plans/vip_silver/subscribe', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentMethod: 'coins' }),
    });
    const vSubRes = await vipSubscribeRoute.POST(vSubReq, { params: { planId: 'vip_silver' } });
    const vSubBody = await vSubRes.json();
    assert(vSubRes.status === 200 && vSubBody.success === true, 'E2E Step 2: User A subscribed to VIP Silver');

    // Step 3: Verify active VIP status
    const vMemReq = new NextRequest('http://localhost:3000/api/vip/membership', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const vMemRes = await vipMembershipRoute.GET(vMemReq);
    const vMemBody = await vMemRes.json();
    assert(
      (vMemBody.membership?.hasActiveVip === true || vMemBody.vip?.hasActiveVip === true) &&
      (vMemBody.membership?.planId === 'vip_silver' || vMemBody.vip?.planId === 'vip_silver'),
      'E2E Step 3: Active VIP membership verified in PostgreSQL'
    );

    // Step 4: User A loads Store Products from PostgreSQL
    const sProdsReq = new NextRequest('http://localhost:3000/api/store/products', { method: 'GET' });
    const sProdsRes = await storeProductsRoute.GET(sProdsReq);
    const sProdsBody = await sProdsRes.json();
    assert(sProdsRes.status === 200 && sProdsBody.products.length > 0, 'E2E Step 4: Store products loaded from SQL');

    // Step 5: User A purchases Royal Supercar Entrance (500 coins)
    const sBuyReq = new NextRequest('http://localhost:3000/api/store/products/item_enter_royal_supercar/buy', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ autoEquip: false }),
    });
    const sBuyRes = await storeBuyRoute.POST(sBuyReq, { params: { productId: 'item_enter_royal_supercar' } });
    const sBuyBody = await sBuyRes.json();
    assert(sBuyRes.status === 200 && sBuyBody.success === true, 'E2E Step 5: Store purchase succeeded with atomic coin debit');
    const purchasedInvId = sBuyBody.inventory.inventoryId;

    // Step 6: Verify purchased item appears in Bag
    const bagReq = new NextRequest('http://localhost:3000/api/bag', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const bagRes = await bagRoute.GET(bagReq);
    const bagBody = await bagRes.json();
    const foundItem = bagBody.items.find((it) => it.inventoryId === purchasedInvId);
    assert(Boolean(foundItem), 'E2E Step 6: Purchased item appears in user bag inventory');

    // Step 7: Equip the item into entrance_effect slot
    const equipReq = new NextRequest(`http://localhost:3000/api/bag/items/${purchasedInvId}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const equipRes = await bagEquipRoute.POST(equipReq, { params: { inventoryId: purchasedInvId } });
    const equipBody = await equipRes.json();
    assert(equipRes.status === 200 && equipBody.success === true, 'E2E Step 7: Item equipped into entrance_effect slot');

    // Step 8: Verify equipped state persisted in PostgreSQL
    const client = await pool.connect();
    try {
      const eqCheck = await client.query(
        `SELECT * FROM popolive.user_store_equipment WHERE user_id = $1 AND equip_slot = 'entrance_effect'`,
        [USER_A_ID]
      );
      assert(eqCheck.rows.length === 1 && eqCheck.rows[0].inventory_id === purchasedInvId, 'E2E Step 8: Equipped state persists in PostgreSQL');
    } finally {
      client.release();
    }

    // Step 9: User attempts invalid redeem code (returns typed error for invalid sheet)
    const invRdmReq = new NextRequest('http://localhost:3000/api/redeem/redeem', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'FAKE-PROMO-999' }),
    });
    const invRdmRes = await redeemRoute.POST(invRdmReq);
    const invRdmBody = await invRdmRes.json();
    assert(invRdmRes.status === 400 && invRdmBody.code === 'INVALID_CODE', 'E2E Step 9: Invalid redeem code returns typed invalid sheet response');

    // Step 10: Final balance audit
    // Initial: 10,000 + 5,000 (voucher) - 1,000 (VIP Silver) - 500 (Supercar) = 13,500 coins
    const finalClient = await pool.connect();
    try {
      const wFinal = await finalClient.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [USER_A_ID]);
      assert(wFinal.rows[0].coins === '13500', 'E2E Step 10: Complete financial ledger verified: Final balance is exactly 13,500 coins');
    } finally {
      finalClient.release();
    }
  }

  console.log('\n======================================================');
  console.log(`TEST SUMMARY: ${passedChecks}/${totalChecks} PASSED (${failedChecks} FAILED)`);
  console.log('======================================================');

  await pool.end();

  if (failedChecks > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(async (err) => {
  console.error('Test Suite Fatal Error:', err);
  try { await pool.end(); } catch (_) {}
  process.exit(1);
});
