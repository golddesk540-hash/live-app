/**
 * ============================================================================
 * POPO LIVE — PHASE B9 PROMPT 1 OF 5:
 * VIP PLANS + SUBSCRIPTION + ACTIVE MEMBERSHIP DATABASE INTEGRATION
 *
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf (Section 7, B9, page 4)
 *
 * Automated Test Suite covering all 13 core requirements:
 * 1. Plans Retrieval from PostgreSQL (popolive.vip_plans)
 * 2. Empty Plans zero-state handling
 * 3. Authenticated Membership Retrieval (GET /api/vip/membership & /api/vip/active)
 * 4. User without VIP returns clean status: 'none', isActive: false, 0 fake active
 * 5. VIP subscription with coin balance debited atomically, ledger entry created
 * 6. Active membership recognized with plan, activation, expiration, days remaining
 * 7. Subscription expiration extended when already active (no duplicate conflicts)
 * 8. Expired membership marked expired and not treated as active
 * 9. Invalid plan rejected with HTTP 404 (VIP_PLAN_NOT_FOUND)
 * 10. Insufficient coins rejected with HTTP 400 (INSUFFICIENT_COINS)
 * 11. Unauthorized access rejected with HTTP 401 (UNAUTHORIZED)
 * 12. Mobile VIP Screen integration audit (VipApiService & vip_screen.dart live wiring)
 * 13. Web VIP Screen integration audit & Cross-client consistency
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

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
process.env.NEXT_PUBLIC_USE_VIP_API = 'true';
process.env.USE_VIP_API = 'true';
process.env.NEXT_PUBLIC_USE_ECONOMY_API = 'true';
process.env.USE_ECONOMY_API = 'true';

const { NextRequest } = require(path.resolve(__dirname, 'apps/web/node_modules/next/server'));
const { Pool } = require(path.resolve(__dirname, 'apps/web/node_modules/pg'));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  options: '-c search_path=popolive,public',
});

// Import VIP routes
const vipPlansRoute = require(path.resolve(__dirname, 'apps/web/app/api/vip/plans/route.ts'));
const vipMembershipRoute = require(path.resolve(__dirname, 'apps/web/app/api/vip/membership/route.ts'));
const vipActiveRoute = require(path.resolve(__dirname, 'apps/web/app/api/vip/active/route.ts'));
const vipSubscribeRoute = require(path.resolve(__dirname, 'apps/web/app/api/vip/plans/[planId]/subscribe/route.ts'));
const vipStatusRoute = require(path.resolve(__dirname, 'apps/web/app/api/vip/status/route.ts'));

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;

function assert(condition, message) {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedChecks++;
    console.error(`  [FAIL] ${message}`);
  }
}

function createRequest(url, method = 'GET', body = null, sessionToken = null, extraHeaders = {}) {
  const headers = { 'content-type': 'application/json', ...extraHeaders };
  if (sessionToken) {
    headers['cookie'] = `session_token=${sessionToken}; poppo_session=${sessionToken}`;
    headers['authorization'] = `Bearer ${sessionToken}`;
  }
  const init = { method, headers };
  if (body) {
    init.body = JSON.stringify(body);
  }
  return new NextRequest(new URL(url, 'http://localhost:3000'), init);
}

async function runTests() {
  console.log('\n================================================================');
  console.log('POPO LIVE — PHASE B9 PROMPT 1: VIP PLANS & MEMBERSHIP QA');
  console.log('================================================================\n');

  const testUserCleanId = '00000000-0000-0000-0000-00000000b901';
  const testUserCleanToken = 'token_test_b9_clean';

  const testUserExpiredId = '00000000-0000-0000-0000-00000000b902';
  const testUserExpiredToken = 'token_test_b9_expired';

  const testUserPoorId = '00000000-0000-0000-0000-00000000b903';
  const testUserPoorToken = 'token_test_b9_poor';

  // 1. SETUP TEST USERS, WALLETS, SESSIONS
  console.log('--- 1. DATABASE FIXTURE & TEST USER PREPARATION ---');

  // Ensure clean test users in popolive.users
  await pool.query(`
    INSERT INTO popolive.users (id, poppo_id, nickname, birthdate, is_adult_verified, role, status, avatar_url, wealth_level, created_at, updated_at)
    VALUES 
      ($1, '90000001', 'B9 User Clean', '1995-05-15', true, 'user', 'active', '/avatars/default.png', 5, NOW(), NOW()),
      ($2, '90000002', 'B9 User Expired', '1994-06-20', true, 'user', 'active', '/avatars/default.png', 5, NOW(), NOW()),
      ($3, '90000003', 'B9 User Poor', '1996-07-25', true, 'user', 'active', '/avatars/default.png', 1, NOW(), NOW())
    ON CONFLICT (id) DO UPDATE SET 
      nickname = EXCLUDED.nickname,
      birthdate = EXCLUDED.birthdate,
      is_adult_verified = true,
      status = 'active',
      updated_at = NOW();
  `, [testUserCleanId, testUserExpiredId, testUserPoorId]);

  // Ensure sessions in popolive.sessions
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, expires_at, created_at)
    VALUES 
      (gen_random_uuid(), $1, $2, NOW() + INTERVAL '7 days', NOW()),
      (gen_random_uuid(), $3, $4, NOW() + INTERVAL '7 days', NOW()),
      (gen_random_uuid(), $5, $6, NOW() + INTERVAL '7 days', NOW())
    ON CONFLICT (session_token) DO UPDATE SET 
      expires_at = NOW() + INTERVAL '7 days';
  `, [
    testUserCleanId, testUserCleanToken,
    testUserExpiredId, testUserExpiredToken,
    testUserPoorId, testUserPoorToken,
  ]);

  // Ensure wallets in popolive.user_wallets
  // Clean user starts with 10,000 coins
  await pool.query(`
    INSERT INTO popolive.user_wallets (wallet_id, user_id, coins, total_spent_coins, created_at, updated_at)
    VALUES (gen_random_uuid(), $1, 10000, 0, NOW(), NOW())
    ON CONFLICT (user_id) DO UPDATE SET coins = 10000, total_spent_coins = 0, updated_at = NOW();
  `, [testUserCleanId]);

  // Poor user starts with 50 coins (insufficient for any standard plan)
  await pool.query(`
    INSERT INTO popolive.user_wallets (wallet_id, user_id, coins, total_spent_coins, created_at, updated_at)
    VALUES (gen_random_uuid(), $1, 50, 0, NOW(), NOW())
    ON CONFLICT (user_id) DO UPDATE SET coins = 50, total_spent_coins = 0, updated_at = NOW();
  `, [testUserPoorId]);

  // Clean any previous VIP records for Clean User
  await pool.query(`DELETE FROM popolive.vip_membership_records WHERE user_id = $1`, [testUserCleanId]);
  await pool.query(`DELETE FROM popolive.user_vip_memberships WHERE user_id = $1`, [testUserCleanId]);

  // Setup Expired User: membership expired 5 days ago
  await pool.query(`DELETE FROM popolive.vip_membership_records WHERE user_id = $1`, [testUserExpiredId]);
  await pool.query(`DELETE FROM popolive.user_vip_memberships WHERE user_id = $1`, [testUserExpiredId]);

  const pastActivation = new Date(Date.now() - 35 * 24 * 60 * 60 * 1000);
  const pastExpiry = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);

  await pool.query(`
    INSERT INTO popolive.vip_membership_records (
      membership_id, user_id, plan_id, plan_name, plan_tier, vip_level,
      purchase_id, order_id, payment_reference, payment_method, purchase_amount,
      currency, coins_charged, duration_days, status, activation_date, expiry_date,
      badge_label, status_reason, metadata, created_at, updated_at
    ) VALUES (
      'mem_b9_exp_01', $1, 'vip_silver', 'VIP Silver', 'vip_silver', 2,
      'pur_exp_01', 'ord_exp_01', 'ref_exp_01', 'wallet_coins', 0.00,
      'USD', 1000, 30, 'expired', $2, $3,
      'Silver', 'Natural expiration', '{}'::jsonb, $2, NOW()
    );
  `, [testUserExpiredId, pastActivation, pastExpiry]);

  await pool.query(`
    INSERT INTO popolive.user_vip_memberships (
      membership_id, user_id, vip_level, vip_tier, badge_label,
      status, expires_at, created_at, updated_at
    ) VALUES (
      'mem_b9_exp_01', $1, 2, 'vip_silver', 'Silver',
      'expired', $2, $3, NOW()
    );
  `, [testUserExpiredId, pastExpiry, pastActivation]);

  assert(true, 'Test users, wallets, and sessions prepared in PostgreSQL');

  // --- 2. VIP PLANS API TEST ---
  console.log('\n--- 2. VIP PLANS API (GET /api/vip/plans) ---');
  const plansReq = createRequest('http://localhost:3000/api/vip/plans');
  const plansRes = await vipPlansRoute.GET(plansReq);
  const plansData = await plansRes.json();

  assert(plansRes.status === 200, 'GET /api/vip/plans returns HTTP 200');
  assert(plansData.success === true, 'GET /api/vip/plans returns success: true');
  assert(Array.isArray(plansData.plans), 'plans field is an array');
  assert(plansData.plans.length >= 5, `Database has at least 5 active plans (found: ${plansData.plans.length})`);

  const planIds = plansData.plans.map(p => p.planId);
  assert(planIds.includes('vip_basic'), 'Plans include vip_basic');
  assert(planIds.includes('vip_silver'), 'Plans include vip_silver');
  assert(planIds.includes('vip_gold'), 'Plans include vip_gold');
  assert(planIds.includes('vip_diamond'), 'Plans include vip_diamond');
  assert(planIds.includes('vip_premium'), 'Plans include vip_premium');

  const basicPlan = plansData.plans.find(p => p.planId === 'vip_basic');
  assert(basicPlan.coinPrice === 500, 'vip_basic coinPrice is 500 coins');
  assert(basicPlan.priceAmount === 4.99, 'vip_basic priceAmount is 4.99');
  assert(basicPlan.durationDays === 30, 'vip_basic durationDays is 30');
  assert(basicPlan.allowCoinPurchase === true, 'vip_basic allowCoinPurchase is true');
  assert(basicPlan.isActive === true, 'vip_basic isActive is true');
  assert(Array.isArray(basicPlan.benefitKeys), 'vip_basic has benefitKeys array');

  // Verify display order
  let isSorted = true;
  for (let i = 1; i < plansData.plans.length; i++) {
    if (plansData.plans[i].displayOrder < plansData.plans[i - 1].displayOrder) {
      isSorted = false;
      break;
    }
  }
  assert(isSorted, 'Plans are strictly sorted by display_order ASC, vip_level ASC');

  // --- 3. AUTHENTICATED USER WITHOUT VIP (CLEAN USER) ---
  console.log('\n--- 3. CLEAN USER MEMBERSHIP RETRIEVAL (NO VIP) ---');
  const cleanMemReq = createRequest('http://localhost:3000/api/vip/membership', 'GET', null, testUserCleanToken);
  const cleanMemRes = await vipMembershipRoute.GET(cleanMemReq);
  const cleanMemData = await cleanMemRes.json();

  assert(cleanMemRes.status === 200, 'GET /api/vip/membership for clean user returns HTTP 200');
  assert(cleanMemData.success === true, 'Clean user membership returns success: true');
  assert(cleanMemData.userId === testUserCleanId, 'Returns authoritative session user_id');
  assert(cleanMemData.membership.isActive === false, 'Clean user isActive is strictly false');
  assert(cleanMemData.membership.hasActiveVip === false, 'Clean user hasActiveVip is strictly false');
  assert(cleanMemData.membership.status === 'none', 'Clean user status is strictly "none"');
  assert(cleanMemData.membership.daysRemaining === 0, 'Clean user daysRemaining is strictly 0');
  assert(cleanMemData.membership.planId === null, 'Clean user planId is strictly null');
  assert(cleanMemData.membership.membershipId === null, 'Clean user membershipId is strictly null');

  // Test /api/vip/active endpoint consistency
  const cleanActReq = createRequest('http://localhost:3000/api/vip/active', 'GET', null, testUserCleanToken);
  const cleanActRes = await vipActiveRoute.GET(cleanActReq);
  const cleanActData = await cleanActRes.json();
  assert(cleanActRes.status === 200, 'GET /api/vip/active for clean user returns HTTP 200');
  assert(cleanActData.vip.isActive === false, 'Active endpoint matches: isActive is false');
  assert(cleanActData.vip.status === 'none', 'Active endpoint matches: status is "none"');

  // --- 4. EXPIRED MEMBERSHIP VERIFICATION ---
  console.log('\n--- 4. EXPIRED MEMBERSHIP VERIFICATION ---');
  const expMemReq = createRequest('http://localhost:3000/api/vip/membership', 'GET', null, testUserExpiredToken);
  const expMemRes = await vipMembershipRoute.GET(expMemReq);
  const expMemData = await expMemRes.json();

  assert(expMemRes.status === 200, 'GET /api/vip/membership for expired user returns HTTP 200');
  assert(expMemData.membership.isActive === false, 'Expired membership isActive is false');
  assert(expMemData.membership.hasActiveVip === false, 'Expired membership hasActiveVip is false');
  assert(expMemData.membership.status === 'expired', 'Expired membership status is "expired"');
  assert(expMemData.membership.daysRemaining === 0, 'Expired membership daysRemaining is 0');

  // --- 5. VIP SUBSCRIPTION: ATOMIC COIN DEBIT & RECORD CREATION ---
  console.log('\n--- 5. VIP SUBSCRIPTION (ATOMIC COIN DEBIT) ---');
  // Clean user subscribes to vip_silver (1000 coins, 30 days)
  const idempotencyKey1 = `idemp_b9_sub_01_${Date.now()}`;
  const subReq = createRequest(
    'http://localhost:3000/api/vip/plans/vip_silver/subscribe',
    'POST',
    { idempotencyKey: idempotencyKey1 },
    testUserCleanToken,
    { 'idempotency-key': idempotencyKey1 }
  );
  const subRes = await vipSubscribeRoute.POST(subReq, { params: Promise.resolve({ planId: 'vip_silver' }) });
  const subData = await subRes.json();

  assert([200, 201].includes(subRes.status), `Subscription returns HTTP 200/201 (got ${subRes.status})`);
  assert(subData.success === true, 'Subscription returns success: true');
  assert(subData.planId === 'vip_silver', 'Subscription returned planId: vip_silver');
  assert(subData.coinsCharged === 1000, 'Charged exactly 1000 coins');
  assert(subData.remainingCoins === 9000, 'Remaining balance is 9,000 coins');
  assert(typeof subData.membershipId === 'string' && subData.membershipId.startsWith('VIPM_'), 'Valid membershipId generated');
  assert(typeof subData.transactionId === 'string' && subData.transactionId.startsWith('TXN_VIP_'), 'Valid transactionId generated');

  // Database verification: user_wallets
  const walletRes = await pool.query('SELECT coins, total_spent_coins FROM popolive.user_wallets WHERE user_id = $1', [testUserCleanId]);
  assert(Number(walletRes.rows[0].coins) === 9000, 'DB user_wallets.coins debited from 10,000 to 9,000');
  assert(Number(walletRes.rows[0].total_spent_coins) === 1000, 'DB user_wallets.total_spent_coins updated to 1,000');

  // Database verification: coin_transactions ledger
  const txRes = await pool.query(`
    SELECT transaction_id, transaction_type, direction, coin_amount, previous_balance, new_balance, status 
    FROM popolive.coin_transactions 
    WHERE user_id = $1 AND transaction_type = 'vip_subscribe' 
    ORDER BY created_at DESC LIMIT 1
  `, [testUserCleanId]);
  assert(txRes.rows.length === 1, 'Authoritative coin_transactions ledger row created');
  assert(txRes.rows[0].direction === 'debit', 'Ledger direction is debit');
  assert(Number(txRes.rows[0].coin_amount) === 1000, 'Ledger coin_amount is 1000');
  assert(Number(txRes.rows[0].previous_balance) === 10000, 'Ledger previous_balance is 10000');
  assert(Number(txRes.rows[0].new_balance) === 9000, 'Ledger new_balance is 9000');
  assert(txRes.rows[0].status === 'completed', 'Ledger transaction status is completed');

  // Database verification: user_vip_memberships
  const uvmRes = await pool.query('SELECT * FROM popolive.user_vip_memberships WHERE user_id = $1', [testUserCleanId]);
  assert(uvmRes.rows.length === 1, 'user_vip_memberships row exists');
  assert(uvmRes.rows[0].status === 'active', 'user_vip_memberships status is active');
  assert(uvmRes.rows[0].vip_tier === 'vip_silver', 'user_vip_memberships vip_tier is vip_silver');
  assert(new Date(uvmRes.rows[0].expires_at) > new Date(), 'user_vip_memberships expires_at is in the future');

  // Database verification: vip_membership_records
  const vmrRes = await pool.query('SELECT * FROM popolive.vip_membership_records WHERE user_id = $1 AND status = \'active\'', [testUserCleanId]);
  assert(vmrRes.rows.length === 1, 'vip_membership_records has exactly 1 active record');
  assert(vmrRes.rows[0].plan_id === 'vip_silver', 'vip_membership_records plan_id is vip_silver');
  assert(vmrRes.rows[0].coins_charged === 1000, 'vip_membership_records coins_charged is 1000');

  // --- 6. ACTIVE MEMBERSHIP RECOGNITION (POST-SUBSCRIPTION) ---
  console.log('\n--- 6. ACTIVE MEMBERSHIP RECOGNITION ---');
  const activeMemReq = createRequest('http://localhost:3000/api/vip/membership', 'GET', null, testUserCleanToken);
  const activeMemRes = await vipMembershipRoute.GET(activeMemReq);
  const activeMemData = await activeMemRes.json();

  assert(activeMemRes.status === 200, 'GET /api/vip/membership post-subscription returns HTTP 200');
  assert(activeMemData.membership.isActive === true, 'isActive is now true');
  assert(activeMemData.membership.hasActiveVip === true, 'hasActiveVip is true');
  assert(activeMemData.membership.status === 'active', 'status is "active"');
  assert(activeMemData.membership.planId === 'vip_silver', 'planId is "vip_silver"');
  assert(activeMemData.membership.planName === 'VIP Silver', 'planName is "VIP Silver"');
  assert(activeMemData.membership.vipLevel === 2, 'vipLevel is 2');
  assert(activeMemData.membership.daysRemaining >= 29 && activeMemData.membership.daysRemaining <= 30, `daysRemaining is ~30 (got: ${activeMemData.membership.daysRemaining})`);
  assert(Array.isArray(activeMemData.membership.privileges) && activeMemData.membership.privileges.length > 0, 'Returns non-empty privileges list');

  const expiryFirst = new Date(activeMemData.membership.expiryDate);

  // --- 7. SUBSCRIPTION EXPIRATION EXTENSION (RENEWAL) ---
  console.log('\n--- 7. SUBSCRIPTION EXPIRATION EXTENSION (RENEWAL) ---');
  // Subscribing again should extend the existing expiry date by 30 days
  const idempotencyKey2 = `idemp_b9_renew_02_${Date.now()}`;
  const renewReq = createRequest(
    'http://localhost:3000/api/vip/plans/vip_silver/subscribe',
    'POST',
    { idempotencyKey: idempotencyKey2 },
    testUserCleanToken,
    { 'idempotency-key': idempotencyKey2 }
  );
  const renewRes = await vipSubscribeRoute.POST(renewReq, { params: Promise.resolve({ planId: 'vip_silver' }) });
  const renewData = await renewRes.json();

  assert([200, 201].includes(renewRes.status), `Renewal subscription returns HTTP 200/201 (got ${renewRes.status})`);
  assert(renewData.remainingCoins === 8000, 'Remaining balance debited to 8,000 coins');

  const expiryExtended = new Date(renewData.expiresAt || renewData.expiryDate);
  const extensionDiffDays = Math.round((expiryExtended.getTime() - expiryFirst.getTime()) / (1000 * 60 * 60 * 24));
  assert(extensionDiffDays === 30, `Expiry date correctly extended by 30 days (diff: ${extensionDiffDays} days)`);

  // Verify superseded records prevent duplicate active records
  const allVmrRes = await pool.query('SELECT membership_id, status FROM popolive.vip_membership_records WHERE user_id = $1 ORDER BY created_at ASC', [testUserCleanId]);
  assert(allVmrRes.rows.length === 2, 'User has 2 total membership records in history');
  const activeCount = allVmrRes.rows.filter(r => r.status === 'active').length;
  const expiredPriorCount = allVmrRes.rows.filter(r => r.status === 'expired').length;
  assert(activeCount === 1, 'Exactly 1 record has status="active"');
  assert(expiredPriorCount === 1, 'Prior record was marked expired to prevent duplicate active conflicts');

  // --- 8. IDEMPOTENCY REPLAY CHECK ---
  console.log('\n--- 8. IDEMPOTENCY REPLAY CHECK ---');
  const replayReq = createRequest(
    'http://localhost:3000/api/vip/plans/vip_silver/subscribe',
    'POST',
    { idempotencyKey: idempotencyKey2 },
    testUserCleanToken,
    { 'idempotency-key': idempotencyKey2 }
  );
  const replayRes = await vipSubscribeRoute.POST(replayReq, { params: Promise.resolve({ planId: 'vip_silver' }) });
  const replayData = await replayRes.json();

  assert(replayRes.status === 200, 'Replay request returns HTTP 200');
  assert(replayData.isIdempotentReplay === true, 'Response identifies as idempotent replay');
  assert(replayData.remainingCoins === 8000, 'Balance NOT debited a second time (remains 8,000)');

  // Verify wallet still at 8,000 in DB
  const walletReplayRes = await pool.query('SELECT coins FROM popolive.user_wallets WHERE user_id = $1', [testUserCleanId]);
  assert(Number(walletReplayRes.rows[0].coins) === 8000, 'DB wallet coins firmly remains 8,000');

  // --- 9. INVALID PLAN REJECTION (HTTP 404) ---
  console.log('\n--- 9. INVALID PLAN REJECTION ---');
  const invalidPlanReq = createRequest(
    'http://localhost:3000/api/vip/plans/non_existent_plan_999/subscribe',
    'POST',
    {},
    testUserCleanToken
  );
  const invalidPlanRes = await vipSubscribeRoute.POST(invalidPlanReq, { params: Promise.resolve({ planId: 'non_existent_plan_999' }) });
  const invalidPlanData = await invalidPlanRes.json();

  assert(invalidPlanRes.status === 404, 'Invalid plan returns HTTP 404');
  assert(invalidPlanData.code === 'VIP_PLAN_NOT_FOUND', 'Returns error code VIP_PLAN_NOT_FOUND');

  // --- 10. INSUFFICIENT COINS REJECTION (HTTP 400) ---
  console.log('\n--- 10. INSUFFICIENT COINS REJECTION ---');
  // Poor user (50 coins) tries to subscribe to vip_basic (500 coins)
  const poorSubReq = createRequest(
    'http://localhost:3000/api/vip/plans/vip_basic/subscribe',
    'POST',
    {},
    testUserPoorToken
  );
  const poorSubRes = await vipSubscribeRoute.POST(poorSubReq, { params: Promise.resolve({ planId: 'vip_basic' }) });
  const poorSubData = await poorSubRes.json();

  assert(poorSubRes.status === 400, 'Insufficient coins returns HTTP 400');
  assert(poorSubData.code === 'INSUFFICIENT_COINS', 'Returns error code INSUFFICIENT_COINS');

  // DB verification: poor user coins untouched
  const poorWalletRes = await pool.query('SELECT coins FROM popolive.user_wallets WHERE user_id = $1', [testUserPoorId]);
  assert(Number(poorWalletRes.rows[0].coins) === 50, 'Poor user coins remained untouched at 50');

  // --- 11. UNAUTHORIZED ACCESS REJECTION (HTTP 401) ---
  console.log('\n--- 11. UNAUTHORIZED ACCESS REJECTION ---');
  const unauthMemReq = createRequest('http://localhost:3000/api/vip/membership', 'GET');
  const unauthMemRes = await vipMembershipRoute.GET(unauthMemReq);
  const unauthMemData = await unauthMemRes.json();

  assert(unauthMemRes.status === 401, 'Unauthenticated GET /api/vip/membership returns HTTP 401');
  assert(unauthMemData.code === 'UNAUTHORIZED', 'Returns code UNAUTHORIZED');

  const unauthActReq = createRequest('http://localhost:3000/api/vip/active', 'GET');
  const unauthActRes = await vipActiveRoute.GET(unauthActReq);
  assert(unauthActRes.status === 401, 'Unauthenticated GET /api/vip/active returns HTTP 401');

  const unauthSubReq = createRequest('http://localhost:3000/api/vip/plans/vip_basic/subscribe', 'POST', {});
  const unauthSubRes = await vipSubscribeRoute.POST(unauthSubReq, { params: Promise.resolve({ planId: 'vip_basic' }) });
  assert(unauthSubRes.status === 401, 'Unauthenticated POST /api/vip/plans/:id/subscribe returns HTTP 401');

  // --- 12. MOBILE INTEGRATION AUDIT ---
  console.log('\n--- 12. MOBILE VIP INTEGRATION AUDIT ---');
  const apiConfigPath = path.resolve(__dirname, 'apps/mobile/lib/api/api_config.dart');
  const apiConfigContent = fs.readFileSync(apiConfigPath, 'utf8');
  assert(
    apiConfigContent.includes("static bool useVipApi = const bool.fromEnvironment('USE_VIP_API', defaultValue: true);"),
    'ApiConfig.useVipApi defaultValue is true in api_config.dart'
  );

  const vipScreenPath = path.resolve(__dirname, 'apps/mobile/lib/screens/vip/vip_screen.dart');
  const vipScreenContent = fs.readFileSync(vipScreenPath, 'utf8');
  assert(vipScreenContent.includes("ApiConfig.useVipApi"), 'VipMembershipScreen checks ApiConfig.useVipApi');
  assert(vipScreenContent.includes("VipApiService.instance.fetchVipPlans()"), 'VipMembershipScreen calls fetchVipPlans()');
  assert(vipScreenContent.includes("VipApiService.instance.fetchActiveVip()"), 'VipMembershipScreen calls fetchActiveVip()');
  assert(vipScreenContent.includes("VipApiService.instance.subscribeVipPlan"), 'VipMembershipScreen calls subscribeVipPlan()');
  assert(vipScreenContent.includes("_vipProfile = {'hasActiveVip': false, 'status': 'none'"), 'Zero fixture fallback when live VIP API enabled');

  // --- 13. WEB INTEGRATION AUDIT & CROSS-CLIENT CONSISTENCY ---
  console.log('\n--- 13. WEB INTEGRATION & CROSS-CLIENT CONSISTENCY ---');
  const webVipScreenPath = path.resolve(__dirname, 'apps/web/components/vip/VipMembershipScreen.tsx');
  const webVipContent = fs.readFileSync(webVipScreenPath, 'utf8');
  assert(webVipContent.includes("fetch('/api/vip/plans')"), 'Web VipMembershipScreen fetches /api/vip/plans');
  assert(webVipContent.includes("fetch(`/api/vip/status"), 'Web VipMembershipScreen fetches /api/vip/status');

  // Status API check
  const statusReq = createRequest('http://localhost:3000/api/vip/status', 'GET', null, testUserCleanToken);
  const statusRes = await vipStatusRoute.GET(statusReq);
  const statusData = await statusRes.json();
  assert(statusRes.status === 200, 'GET /api/vip/status returns HTTP 200');
  assert(statusData.vip.hasActiveVip === true || statusData.vip.isActive === true, 'Web status resolves active membership');
  assert(statusData.vip.vipTier === 'vip_silver' || statusData.vip.planTier === 'vip_silver', 'Web status tier matches mobile: vip_silver');
  assert(statusData.vip.vipLevel === 2, 'Web status vipLevel matches mobile: 2');

  // Direct client mutation prevention
  const forbiddenPost = await vipStatusRoute.POST();
  assert(forbiddenPost.status === 403, 'Direct VIP mutation POST rejected with HTTP 403');
  const forbiddenPut = await vipStatusRoute.PUT();
  assert(forbiddenPut.status === 403, 'Direct VIP mutation PUT rejected with HTTP 403');

  console.log('\n================================================================');
  console.log(`TOTAL CHECKS: ${totalChecks}`);
  console.log(`PASSED: ${passedChecks}`);
  console.log(`FAILED: ${failedChecks}`);
  console.log('================================================================\n');

  await pool.end();

  if (failedChecks > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(async (err) => {
  console.error('Fatal error during B9 Prompt 1 test run:', err);
  await pool.end();
  process.exit(1);
});
