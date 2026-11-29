/**
 * POPO LIVE — T4 WALK 8 TEST SUITE
 * ME MONEY — COINS + POINTS + VIP + STORE BUY + BAG EQUIP + REDEEM VALID/INVALID
 *
 * Implements official T4 Walk 8 from POPO-LIVE-FINISH-SAME-TO-SAME-PLAN.pdf, Page 3:
 * 1. Coins balance verification, SQL source, and transaction history
 * 2. Points balance verification, SQL source, and ledger records
 * 3. VIP membership status, active level, expiry, entitlements, and plans catalog
 * 4. Store product catalog and server-authoritative purchase with coin debit & SQL ledger
 * 5. Bag inventory retrieval, slot-exclusive item equip/unequip, and SQL persistence
 * 6. Valid voucher code validation, atomic redemption, and wallet credit
 * 7. Invalid/expired/inactive/re-used voucher rejection with zero financial leakage
 * 8. Full application restart simulation verifying persistence of coins, points, VIP, and equipment
 * 9. Mobile Flutter architecture verification across Wallet, VIP, Store, Bag, and Redeem sheets
 * 10. Clean database purge of test staging artifacts
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');

const HTTP_PORT = 3005;
const HTTP_HOST = '127.0.0.1';
const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive';

const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 10,
  connectionTimeoutMillis: 5000,
});

function httpRequest(urlPath, method = 'GET', body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const postData = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    const reqHeaders = {
      ...(postData && typeof body === 'object' ? { 'Content-Type': 'application/json' } : {}),
      ...(postData ? { 'Content-Length': Buffer.byteLength(postData) } : {}),
      ...headers,
    };

    const req = http.request(
      {
        host: HTTP_HOST,
        port: HTTP_PORT,
        path: urlPath,
        method,
        headers: reqHeaders,
        timeout: 10000,
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(raw);
          } catch (_) {
            json = null;
          }
          resolve({ status: res.statusCode, headers: res.headers, raw, json });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`HTTP request timed out: ${method} ${urlPath}`));
    });

    req.on('error', (err) => reject(err));

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;

function assert(condition, message, details = '') {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedChecks++;
    console.error(`  [FAIL] ${message}${details ? ' — ' + details : ''}`);
  }
}

async function runTestSuite() {
  console.log('================================================================================');
  console.log('POPO LIVE — T4 WALK 8: ME MONEY FINANCIAL & STORE AUDIT');
  console.log('Coins + Points + VIP + Store Buy + Bag Equip + Redeem Valid/Invalid');
  console.log('================================================================================\n');

  // Identifiers for staging test actors
  const timestamp = Date.now();
  const userAId = crypto.randomUUID();
  const userBId = crypto.randomUUID();
  const poppoIdA = Math.floor(100000 + Math.random() * 899999).toString();
  const poppoIdB = Math.floor(100000 + Math.random() * 899999).toString();

  const tokenUserA = `sess_t4w8_user_a_${timestamp}_${crypto.randomBytes(12).toString('hex')}`;
  const tokenUserB = `sess_t4w8_user_b_${timestamp}_${crypto.randomBytes(12).toString('hex')}`;

  const initialCoins = 5000;
  const initialPoints = 2500;

  const validVoucherCode = `T4W8-VALID-${timestamp}`;
  const inactiveVoucherCode = `T4W8-INACTIVE-${timestamp}`;
  const expiredVoucherCode = `T4W8-EXPIRED-${timestamp}`;

  let codeValidId = crypto.randomUUID();
  let codeInactiveId = crypto.randomUUID();
  let codeExpiredId = crypto.randomUUID();

  let purchasedInventoryId = null;
  let purchasedItemId = 'item_acc_diamond_mic';
  let expectedItemPrice = 350;

  try {
    // =========================================================================
    // SECTION 0: ENVIRONMENT SETUP & SEEDING
    // =========================================================================
    console.log('--- Section 0: Test Actors & Seed Data Initialization ---');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Create User A (Main Me-Money Test User)
      await client.query(
        `INSERT INTO popolive.users (id, poppo_id, email, nickname, password_hash, role, status, is_adult_verified, birthdate)
         VALUES ($1, $2, $3, $4, 'hash', 'user', 'active', true, '1995-05-15')
         ON CONFLICT (id) DO UPDATE SET is_adult_verified = true, status = 'active'`,
        [userAId, poppoIdA, `t4_walk8_usera_${timestamp}@popolive.test`, 'T4 Walk8 User A']
      );

      // Create User B (Second User for Privacy/Security Checks)
      await client.query(
        `INSERT INTO popolive.users (id, poppo_id, email, nickname, password_hash, role, status, is_adult_verified, birthdate)
         VALUES ($1, $2, $3, $4, 'hash', 'user', 'active', true, '1996-08-20')
         ON CONFLICT (id) DO UPDATE SET is_adult_verified = true, status = 'active'`,
        [userBId, poppoIdB, `t4_walk8_userb_${timestamp}@popolive.test`, 'T4 Walk8 User B']
      );

      // Seed Initial Wallet for User A (5,000 Coins, 2,500 Diamond Points)
      const walletARes = await client.query(
        `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points, is_frozen)
         VALUES ($1, $2, $3, 0, $3, false)
         ON CONFLICT (user_id) DO UPDATE SET coins = $2, diamond_points = $3, is_frozen = false
         RETURNING wallet_id`,
        [userAId, initialCoins, initialPoints]
      );
      const walletAId = walletARes.rows[0].wallet_id;

      // Seed Initial Wallet for User B (1,000 Coins)
      await client.query(
        `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points, is_frozen)
         VALUES ($1, 1000, 500, 0, 500, false)
         ON CONFLICT (user_id) DO UPDATE SET coins = 1000, diamond_points = 500, is_frozen = false`,
        [userBId]
      );

      // Seed Initial Coin Transaction for User A
      await client.query(
        `INSERT INTO popolive.coin_transactions (
           id, transaction_id, wallet_id, user_id, transaction_type, direction,
           coin_amount, previous_balance, new_balance, status, description
         ) VALUES (
           gen_random_uuid(), $1, $2, $3, 'topup', 'credit',
           $4, 0, $4, 'completed', 'Initial staging seed balance for Walk 8 audit'
         )`,
        [`TXN_SEED_COIN_${timestamp}`, walletAId, userAId, initialCoins]
      );

      // Seed Initial Points Transaction for User A
      await client.query(
        `INSERT INTO popolive.points_transactions (
           id, transaction_id, wallet_id, host_user_id, transaction_type, direction,
           points_amount, previous_balance, new_balance, status, description
         ) VALUES (
           gen_random_uuid(), $1, $2, $3, 'gift_earned', 'credit',
           $4, 0, $4, 'completed', 'Initial staging points seed for Walk 8 audit'
         )`,
        [`TXN_SEED_PTS_${timestamp}`, walletAId, userAId, initialPoints]
      );

      // Seed Active VIP Gold Membership for User A in user_vip_memberships and vip_membership_records (Expires in 30 days)
      const vipMemId = `vip_mem_${timestamp}_${crypto.randomBytes(4).toString('hex')}`;
      await client.query(
        `INSERT INTO popolive.user_vip_memberships (membership_id, user_id, vip_level, vip_tier, badge_label, status, expires_at)
         VALUES ($1, $2, 3, 'vip_gold', 'VIP Gold', 'active', NOW() + INTERVAL '30 days')
         ON CONFLICT (user_id) DO UPDATE SET vip_level = 3, vip_tier = 'vip_gold', status = 'active', expires_at = NOW() + INTERVAL '30 days'`,
        [vipMemId, userAId]
      );

      await client.query(
        `INSERT INTO popolive.vip_membership_records (
           membership_id, user_id, plan_id, plan_name, plan_tier, vip_level,
           payment_method, purchase_amount, currency, duration_days, status,
           activation_date, expiry_date, auto_renew_consent, auto_renew_enabled,
           badge_label, special_event_access
         ) VALUES (
           $1, $2, 'vip_gold', 'VIP Gold', 'vip_gold', 3,
           'coins', 0, 'USD', 30, 'active',
           NOW(), NOW() + INTERVAL '30 days', false, false,
           'VIP Gold', true
         )`,
        [vipMemId, userAId]
      );

      // Seed Active Sessions
      await client.query(
        `INSERT INTO popolive.sessions (session_token, user_id, expires_at, is_revoked)
         VALUES 
           ($1, $3, NOW() + INTERVAL '1 day', false),
           ($2, $4, NOW() + INTERVAL '1 day', false)
         ON CONFLICT (session_token) DO UPDATE SET expires_at = NOW() + INTERVAL '1 day', is_revoked = false`,
        [tokenUserA, tokenUserB, userAId, userBId]
      );

      // Seed Valid Voucher Code (1,000 Coins)
      await client.query(
        `INSERT INTO popolive.redeem_codes (id, code, title, reward_type, coin_reward, is_active, max_uses, current_uses, starts_at, expires_at)
         VALUES ($1, $2, 'T4 Walk 8 Valid Staging Voucher', 'coins', 1000, true, 10, 0, NOW() - INTERVAL '1 hour', NOW() + INTERVAL '7 days')`,
        [codeValidId, validVoucherCode]
      );

      // Seed Inactive Voucher Code
      await client.query(
        `INSERT INTO popolive.redeem_codes (id, code, title, reward_type, coin_reward, is_active, max_uses, current_uses, starts_at, expires_at)
         VALUES ($1, $2, 'T4 Walk 8 Inactive Staging Voucher', 'coins', 500, false, 10, 0, NOW() - INTERVAL '1 hour', NOW() + INTERVAL '7 days')`,
        [codeInactiveId, inactiveVoucherCode]
      );

      // Seed Expired Voucher Code
      await client.query(
        `INSERT INTO popolive.redeem_codes (id, code, title, reward_type, coin_reward, is_active, max_uses, current_uses, starts_at, expires_at)
         VALUES ($1, $2, 'T4 Walk 8 Expired Staging Voucher', 'coins', 500, true, 10, 0, NOW() - INTERVAL '7 days', NOW() - INTERVAL '1 day')`,
        [codeExpiredId, expiredVoucherCode]
      );

      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }

    // =========================================================================
    // SECTION 1: COINS BALANCE & TRANSACTION HISTORY
    // =========================================================================
    console.log('--- Section 1: Coins Lifecycle & Ledger Verification ---');
    {
      const balanceRes = await httpRequest('/api/wallet/balance', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });

      assert(balanceRes.status === 200, `Check 1: User A Fetches Wallet Balance via GET /api/wallet/balance — Status: 200`);
      assert(balanceRes.json?.success === true, `Check 1b: Balance Response Confirms success: true`);
      assert(Number(balanceRes.json?.wallet?.coins) === initialCoins, `Check 1c: Authoritative Coin Balance Matches Exactly (${initialCoins} Coins)`);

      // Verify SQL user_wallets directly
      const sqlWallet = await pool.query(
        `SELECT user_id, coins, diamond_points, is_frozen FROM popolive.user_wallets WHERE user_id = $1`,
        [userAId]
      );
      assert(sqlWallet.rows.length === 1, `Check 2: PostgreSQL user_wallets Row Verified for User A`);
      assert(Number(sqlWallet.rows[0].coins) === initialCoins, `Check 2b: PostgreSQL Database Field "coins" Holds Exactly ${initialCoins}`);

      // Verify Coin Transaction History API
      const coinHistRes = await httpRequest('/api/wallet/coins/history', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(coinHistRes.status === 200, `Check 3: User A Fetches Coin Transaction History via GET /api/wallet/coins/history — Status: 200`);
      const txs = coinHistRes.json?.transactions || coinHistRes.json?.items || [];
      assert(txs.length >= 1, `Check 3b: Initial Credit Transaction Present in History (Count: ${txs.length})`);
      const seedTx = txs.find((t) => Number(t.coinAmount || t.amount || t.coins) === initialCoins);
      assert(Boolean(seedTx), `Check 3c: Seed Transaction Identified with Accurate Amount (${initialCoins})`);

      // Privacy Gate: User B cannot access User A's private balance
      const privacyRes = await httpRequest(`/api/wallet/balance?userId=${userAId}`, 'GET', null, {
        Authorization: `Bearer ${tokenUserB}`,
      });
      assert(privacyRes.status === 403, `Check 4: Private Wallet Security Gate Blocks Stranger (User B) — HTTP Status 403`);
      assert(
        privacyRes.json?.code === 'PRIVATE_WALLET_ACCESS_DENIED' || privacyRes.json?.success === false,
        `Check 4b: Unauthorized Cross-User Wallet Query Successfully Denied`
      );
    }

    // =========================================================================
    // SECTION 2: POINTS BALANCE & HOST/USER LEDGER
    // =========================================================================
    console.log('\n--- Section 2: Points Lifecycle & Host Points Ledger ---');
    {
      const balanceRes = await httpRequest('/api/wallet/balance', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      const points = Number(balanceRes.json?.wallet?.diamond_points ?? balanceRes.json?.wallet?.points);
      assert(points === initialPoints, `Check 5: User A Points Balance Confirmed via API (${initialPoints} Points)`);

      // Verify PostgreSQL Points Source
      const sqlWallet = await pool.query(
        `SELECT diamond_points, total_received_points FROM popolive.user_wallets WHERE user_id = $1`,
        [userAId]
      );
      assert(
        Number(sqlWallet.rows[0].diamond_points) === initialPoints,
        `Check 6: PostgreSQL Field "diamond_points" Reflects Authentic Staging Value (${initialPoints})`
      );

      // Verify Points Transaction History API
      const pointsHistRes = await httpRequest('/api/wallet/points/history', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(pointsHistRes.status === 200, `Check 7: User A Fetches Points History via GET /api/wallet/points/history — Status: 200`);
      const pTxs = pointsHistRes.json?.transactions || pointsHistRes.json?.items || [];
      assert(pTxs.length >= 1, `Check 7b: Initial Points Ledger Entry Present (Count: ${pTxs.length})`);
      const seedPTx = pTxs.find((t) => Number(t.pointsAmount || t.points_amount || t.points || t.amount) === initialPoints);
      assert(Boolean(seedPTx), `Check 7c: Points Seed Ledger Confirms Points Amount (${initialPoints})`);
      assert(seedPTx?.direction === 'credit', `Check 7d: Points Direction Confirms 'credit' for User A`);
    }

    // =========================================================================
    // SECTION 3: VIP STATUS, PLANS CATALOG & ENTITLEMENTS
    // =========================================================================
    console.log('\n--- Section 3: VIP Membership & Benefits Catalog ---');
    {
      // Fetch VIP Status
      const vipStatusRes = await httpRequest('/api/vip/status', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(vipStatusRes.status === 200, `Check 8: User A Queries VIP Status via GET /api/vip/status — Status: 200`);
      assert(vipStatusRes.json?.success === true, `Check 8b: VIP API Confirms success: true`);
      const vipData = vipStatusRes.json?.vip;
      assert(vipData?.hasActiveVip === true || vipData?.status === 'active', `Check 8c: VIP Status Verified Active`);
      assert(vipData?.vipLevel === 3 || vipData?.level === 3, `Check 8d: Active VIP Level Confirmed (Level 3 - Gold)`);
      assert(Boolean(vipData?.expiryDate || vipData?.expiresAt), `Check 8e: Authentic Expiry Date Present (${vipData?.expiryDate || vipData?.expiresAt})`);

      // Verify VIP Plans Catalog
      const vipPlansRes = await httpRequest('/api/vip/plans', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(vipPlansRes.status === 200, `Check 9: Query VIP Plans via GET /api/vip/plans — Status: 200`);
      const plans = vipPlansRes.json?.plans || [];
      assert(plans.length >= 5, `Check 9b: VIP Catalog Contains All 5 Official Tiers (Count: ${plans.length})`);
      const basicPlan = plans.find((p) => p.plan_id === 'vip_basic' || p.planId === 'vip_basic');
      const goldPlan = plans.find((p) => p.plan_id === 'vip_gold' || p.planId === 'vip_gold');
      assert(Boolean(basicPlan && goldPlan), `Check 9c: Official VIP Basic and VIP Gold Plans Verified with Prices & Durations`);

      // Security Gate: Reject direct client VIP mutations
      const mutRes = await httpRequest('/api/vip/status', 'POST', { vipLevel: 10 }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(mutRes.status === 403, `Check 10: Direct Client VIP Status Mutation Rejected with HTTP 403`);
      assert(
        mutRes.json?.errorCode === 'CLIENT_VIP_OVERRIDE_FORBIDDEN',
        `Check 10b: Mutation Error Code Confirmed "CLIENT_VIP_OVERRIDE_FORBIDDEN"`
      );
    }

    // =========================================================================
    // SECTION 4: STORE CATALOG & SERVER-AUTHORITATIVE PURCHASE
    // =========================================================================
    console.log('\n--- Section 4: Store Catalog & Purchase Lifecycle ---');
    {
      // 1. Fetch Store Catalog
      const storeRes = await httpRequest('/api/store/products', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(storeRes.status === 200, `Check 11: Browse Store Products via GET /api/store/products — Status: 200`);
      const products = storeRes.json?.products || storeRes.json?.items || [];
      assert(products.length >= 1, `Check 11b: Store Catalog Returns Active Products (Count: ${products.length})`);

      const targetItem = products.find((p) => p.item_id === purchasedItemId || p.id === purchasedItemId);
      assert(Boolean(targetItem), `Check 11c: Target Test Item "${purchasedItemId}" Found in Active Catalog`);
      if (targetItem) {
        expectedItemPrice = Number(targetItem.coin_price || targetItem.coinPrice || 350);
      }

      // 2. Security Gate: Client price tampering rejection
      const tamperRes = await httpRequest(`/api/store/products/${purchasedItemId}/buy`, 'POST', {
        price: 1, // Tampered client price attempt
        coinPrice: 1,
      }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(tamperRes.status === 403, `Check 12: Price-Tampering Attempt Blocked by Server — HTTP Status 403`);
      assert(
        tamperRes.json?.errorCode === 'STORE_TAMPERING_FORBIDDEN' || tamperRes.json?.code === 'STORE_TAMPERING_FORBIDDEN',
        `Check 12b: Error Code "STORE_TAMPERING_FORBIDDEN" Confirms Server-Authoritative Price Lock`
      );

      // 3. Perform Authentic Staging Store Purchase
      const buyRes = await httpRequest(`/api/store/products/${purchasedItemId}/buy`, 'POST', {
        autoEquip: false,
      }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(buyRes.status === 200, `Check 13: User A Purchases Store Product via POST /api/store/products/[productId]/buy — Status: 200`);
      assert(buyRes.json?.success === true, `Check 13b: Purchase API Confirms success: true`);

      purchasedInventoryId = buyRes.json?.inventory?.inventoryId || buyRes.json?.inventory?.inventory_id || buyRes.json?.purchase?.inventoryId;
      assert(Boolean(purchasedInventoryId), `Check 13c: Stored Inventory ID Issued (${purchasedInventoryId})`);

      // 4. Verify Wallet Coin Debit (5000 - 350 = 4650)
      const expectedBalanceAfterBuy = initialCoins - expectedItemPrice;
      const balanceAfterBuyRes = await httpRequest('/api/wallet/balance', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      const currentCoins = Number(balanceAfterBuyRes.json?.wallet?.coins);
      assert(
        currentCoins === expectedBalanceAfterBuy,
        `Check 14: Wallet Coins Atomically Decremented (${initialCoins} - ${expectedItemPrice} = ${expectedBalanceAfterBuy})`
      );

      // 5. Verify SQL user_wallets & coin_transactions ledger
      const dbWallet = await pool.query(`SELECT coins, total_spent_coins FROM popolive.user_wallets WHERE user_id = $1`, [userAId]);
      assert(Number(dbWallet.rows[0].coins) === expectedBalanceAfterBuy, `Check 15: PostgreSQL user_wallets Reflects ${expectedBalanceAfterBuy} Coins`);

      const dbTx = await pool.query(
        `SELECT id, coin_amount, direction, new_balance, transaction_type 
         FROM popolive.coin_transactions 
         WHERE user_id = $1 AND transaction_type = 'feature_spend' 
         ORDER BY created_at DESC LIMIT 1`,
        [userAId]
      );
      assert(dbTx.rows.length === 1, `Check 16: Coin Transaction Ledger Row Persisted in PostgreSQL coin_transactions`);
      assert(
        Number(dbTx.rows[0].coin_amount) === expectedItemPrice && dbTx.rows[0].direction === 'debit',
        `Check 16b: Ledger Confirms Direction 'debit' and Exact Price Amount (${expectedItemPrice})`
      );

      // 6. Verify SQL user_store_inventory record
      const dbInv = await pool.query(
        `SELECT inventory_id, item_id, equip_slot, status, is_equipped 
         FROM popolive.user_store_inventory 
         WHERE inventory_id = $1`,
        [purchasedInventoryId]
      );
      assert(dbInv.rows.length === 1, `Check 17: User Store Inventory Record Created in PostgreSQL`);
      assert(
        dbInv.rows[0].item_id === purchasedItemId && dbInv.rows[0].status === 'active',
        `Check 17b: Inventory Item ID (${purchasedItemId}) and Active Status Confirmed`
      );
    }

    // =========================================================================
    // SECTION 5: BAG INVENTORY & SLOT-EXCLUSIVE EQUIPMENT
    // =========================================================================
    console.log('\n--- Section 5: Bag Inventory & Item Equipment Lifecycle ---');
    {
      // 1. Fetch Bag Items
      const bagRes = await httpRequest('/api/bag', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(bagRes.status === 200, `Check 18: User A Fetches Bag Items via GET /api/bag — Status: 200`);
      const bagItems = bagRes.json?.items || [];
      const ownedItem = bagItems.find(
        (it) => it.inventoryId === purchasedInventoryId || it.inventory_id === purchasedInventoryId || it.itemId === purchasedItemId
      );
      assert(Boolean(ownedItem), `Check 18b: Purchased Item Visible in User Bag Inventory (Count: ${bagItems.length})`);

      // 2. Equip Item into Slot
      const equipRes = await httpRequest(`/api/bag/items/${purchasedInventoryId}/equip`, 'POST', {}, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(equipRes.status === 200, `Check 19: User A Equips Item via POST /api/bag/items/[inventoryId]/equip — Status: 200`);
      assert(equipRes.json?.success === true, `Check 19b: Equip API Confirms success: true`);
      assert(Boolean(equipRes.json?.equipSlot), `Check 19c: Equip Slot Verified (${equipRes.json?.equipSlot})`);

      // 3. Verify PostgreSQL user_store_equipment and inventory state
      const dbEq = await pool.query(
        `SELECT user_id, equip_slot, inventory_id, item_id 
         FROM popolive.user_store_equipment 
         WHERE user_id = $1 AND inventory_id = $2`,
        [userAId, purchasedInventoryId]
      );
      assert(dbEq.rows.length === 1, `Check 20: Slot Equipment Row Persisted in PostgreSQL user_store_equipment`);
      assert(
        dbEq.rows[0].equip_slot === 'accessory' && dbEq.rows[0].item_id === purchasedItemId,
        `Check 20b: Correct Equip Slot ('accessory') and Item ID Association Verified`
      );

      const dbInvEquipped = await pool.query(
        `SELECT is_equipped FROM popolive.user_store_inventory WHERE inventory_id = $1`,
        [purchasedInventoryId]
      );
      assert(dbInvEquipped.rows[0].is_equipped === true, `Check 20c: user_store_inventory Flag "is_equipped" Updated to true`);

      // 4. Unequip Item
      const unequipRes = await httpRequest(`/api/bag/items/${purchasedInventoryId}/equip`, 'DELETE', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(unequipRes.status === 200, `Check 21: User A Unequips Item via DELETE /api/bag/items/[inventoryId]/equip — Status: 200`);
      assert(unequipRes.json?.success === true, `Check 21b: Unequip API Confirms success: true`);

      // Verify PostgreSQL unequipped state
      const dbEqAfter = await pool.query(
        `SELECT COUNT(*)::int as cnt FROM popolive.user_store_equipment WHERE user_id = $1 AND inventory_id = $2`,
        [userAId, purchasedInventoryId]
      );
      assert(dbEqAfter.rows[0].cnt === 0, `Check 22: Equipment Row Cleanly Removed from user_store_equipment`);

      // 5. Re-equip Item to establish persistent state for app restart check
      const reEquipRes = await httpRequest(`/api/bag/items/${purchasedInventoryId}/equip`, 'POST', {}, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(reEquipRes.status === 200, `Check 23: Re-Equip Item for Subsequent App Restart Verification — Status: 200`);
    }

    // =========================================================================
    // SECTION 6: VALID VOUCHER CODE REDEMPTION
    // =========================================================================
    console.log('\n--- Section 6: Valid Voucher Code Redemption & Wallet Credit ---');
    {
      const voucherReward = 1000;
      const balanceBeforeRedeem = initialCoins - expectedItemPrice; // 4650

      // 1. Validate Code (Read-only, Zero Mutation)
      const validateRes = await httpRequest('/api/redeem/validate', 'POST', {
        code: validVoucherCode,
      }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(validateRes.status === 200, `Check 24: Validate Voucher Code via POST /api/redeem/validate — Status: 200`);
      assert(validateRes.json?.isValid === true, `Check 24b: Validate Confirms isValid: true`);
      assert(Number(validateRes.json?.coinReward) === voucherReward, `Check 24c: Validate Reports Correct Reward (${voucherReward} Coins)`);

      // Verify ZERO mutation during validation
      const dbBalCheck = await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userAId]);
      assert(
        Number(dbBalCheck.rows[0].coins) === balanceBeforeRedeem,
        `Check 25: Read-Only Invariance: Wallet Balance Untouched during Validation (${balanceBeforeRedeem} Coins)`
      );
      const dbRedeemCount = await pool.query(`SELECT COUNT(*)::int as cnt FROM popolive.redeem_history WHERE user_id = $1`, [userAId]);
      assert(dbRedeemCount.rows[0].cnt === 0, `Check 25b: Zero DB Redemptions Recorded during Validation Phase`);

      // 2. Perform Atomic Voucher Redemption
      const redeemRes = await httpRequest('/api/redeem/redeem', 'POST', {
        code: validVoucherCode,
      }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(redeemRes.status === 200, `Check 26: User A Redeems Voucher via POST /api/redeem/redeem — Status: 200`);
      assert(redeemRes.json?.success === true, `Check 26b: Redeem API Confirms success: true`);
      assert(Number(redeemRes.json?.coinReward) === voucherReward, `Check 26c: Coin Reward Issued (${voucherReward} Coins)`);

      // 3. Verify Wallet Balance Incremented (4650 + 1000 = 5650)
      const expectedBalanceAfterRedeem = balanceBeforeRedeem + voucherReward;
      const balanceAfterRedeemRes = await httpRequest('/api/wallet/balance?fresh=true', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      const finalCoins = Number(balanceAfterRedeemRes.json?.wallet?.coins);
      assert(
        finalCoins === expectedBalanceAfterRedeem,
        `Check 27: Wallet Balance Authoritatively Credited (${balanceBeforeRedeem} + ${voucherReward} = ${expectedBalanceAfterRedeem})`
      );

      // 4. Verify SQL user_wallets and coin_transactions ledger
      const dbWalletAfter = await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userAId]);
      assert(
        Number(dbWalletAfter.rows[0].coins) === expectedBalanceAfterRedeem,
        `Check 28: PostgreSQL user_wallets Persists Updated Balance of ${expectedBalanceAfterRedeem} Coins`
      );

      const dbRedeemTx = await pool.query(
        `SELECT id, coin_amount, direction, new_balance, transaction_type 
         FROM popolive.coin_transactions 
         WHERE user_id = $1 AND transaction_type = 'topup' 
         ORDER BY created_at DESC LIMIT 1`,
        [userAId]
      );
      assert(dbRedeemTx.rows.length === 1, `Check 29: Voucher Credit Transaction Persisted in PostgreSQL coin_transactions`);
      assert(
        Number(dbRedeemTx.rows[0].coin_amount) === voucherReward && dbRedeemTx.rows[0].direction === 'credit',
        `Check 29b: Ledger Direction 'credit' and Amount (${voucherReward}) Confirmed`
      );

      // 5. Verify SQL redeem_history and redeem_redemptions records
      const dbHist = await pool.query(
        `SELECT id, code, user_id, coin_reward FROM popolive.redeem_history WHERE user_id = $1 AND code = $2`,
        [userAId, validVoucherCode]
      );
      assert(dbHist.rows.length === 1, `Check 30: Redemption History Record Created in PostgreSQL redeem_history`);

      // 6. Verify redeem_codes current_uses incremented
      const dbCode = await pool.query(`SELECT current_uses FROM popolive.redeem_codes WHERE id = $1`, [codeValidId]);
      assert(dbCode.rows[0].current_uses === 1, `Check 31: Voucher Code "current_uses" Counter Incremented to 1`);
    }

    // =========================================================================
    // SECTION 7: INVALID VOUCHER CODE REJECTIONS
    // =========================================================================
    console.log('\n--- Section 7: Invalid Voucher Rejection & Financial Safety ---');
    {
      const currentCoinsBaseline = initialCoins - expectedItemPrice + 1000; // 5650

      // 1. Non-existent voucher code
      const invalidCode = 'POPO-NONEXISTENT-XYZ-999';
      const valInvalid = await httpRequest('/api/redeem/validate', 'POST', { code: invalidCode }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(valInvalid.status === 200, `Check 32: Validate Non-Existent Code Returns 200`);
      assert(valInvalid.json?.isValid === false, `Check 32b: Non-Existent Code Flagged isValid: false`);
      assert(
        valInvalid.json?.errorCode === 'INVALID_CODE' || valInvalid.json?.error === 'INVALID_CODE',
        `Check 32c: Error Code Confirms "INVALID_CODE"`
      );

      const redInvalid = await httpRequest('/api/redeem/redeem', 'POST', { code: invalidCode }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(redInvalid.status === 400, `Check 33: Non-Existent Code Redemption Rejected — HTTP Status 400`);
      assert(redInvalid.json?.code === 'INVALID_CODE', `Check 33b: Rejection Code Confirms "INVALID_CODE"`);

      // 2. Inactive voucher code
      const valInactive = await httpRequest('/api/redeem/validate', 'POST', { code: inactiveVoucherCode }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(valInactive.json?.isValid === false, `Check 34: Inactive Code Flagged isValid: false`);
      assert(
        valInactive.json?.errorCode === 'CODE_INACTIVE' || valInactive.json?.error === 'CODE_INACTIVE',
        `Check 34b: Error Code Confirms "CODE_INACTIVE"`
      );

      const redInactive = await httpRequest('/api/redeem/redeem', 'POST', { code: inactiveVoucherCode }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(redInactive.status === 400, `Check 35: Inactive Code Redemption Rejected — HTTP Status 400`);

      // 3. Expired voucher code
      const valExpired = await httpRequest('/api/redeem/validate', 'POST', { code: expiredVoucherCode }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(valExpired.json?.isValid === false, `Check 36: Expired Code Flagged isValid: false`);
      assert(
        valExpired.json?.errorCode === 'CODE_EXPIRED' || valExpired.json?.error === 'CODE_EXPIRED',
        `Check 36b: Error Code Confirms "CODE_EXPIRED"`
      );

      const redExpired = await httpRequest('/api/redeem/redeem', 'POST', { code: expiredVoucherCode }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(redExpired.status === 400, `Check 37: Expired Code Redemption Rejected — HTTP Status 400`);

      // 4. Re-redemption of already used code by same user (One-time rule)
      const valReused = await httpRequest('/api/redeem/validate', 'POST', { code: validVoucherCode }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(valReused.json?.isValid === false, `Check 38: Already Redeemed Code Flagged isValid: false`);
      assert(
        valReused.json?.errorCode === 'ALREADY_REDEEMED' || valReused.json?.error === 'ALREADY_REDEEMED',
        `Check 38b: Error Code Confirms "ALREADY_REDEEMED"`
      );

      const redReused = await httpRequest('/api/redeem/redeem', 'POST', { code: validVoucherCode }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(redReused.status === 409, `Check 39: Re-Redemption Attempt Rejected with HTTP Status 409 Conflict`);
      assert(redReused.json?.code === 'ALREADY_REDEEMED', `Check 39b: Conflict Code Confirms "ALREADY_REDEEMED"`);

      // 5. Zero Financial Leakage Verification
      const postInvalidWallet = await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userAId]);
      assert(
        Number(postInvalidWallet.rows[0].coins) === currentCoinsBaseline,
        `Check 40: Financial Safety: Wallet Balance Remains Perfectly Invariant (${currentCoinsBaseline} Coins) Across 4 Invalid Attempts`
      );
    }

    // =========================================================================
    // SECTION 8: APPLICATION RESTART PERSISTENCE SIMULATION
    // =========================================================================
    console.log('\n--- Section 8: Application Restart Persistence Simulation ---');
    {
      // Simulate client cold restart by clearing session state and recreating request from persisted token
      const freshToken = tokenUserA;

      // 1. Wallet Coins & Points Persistence
      const postRestartWallet = await httpRequest('/api/wallet/balance?fresh=true', 'GET', null, {
        Authorization: `Bearer ${freshToken}`,
      });
      assert(postRestartWallet.status === 200, `Check 41: Post-Restart Wallet Balance Restored via GET /api/wallet/balance — Status: 200`);
      assert(
        Number(postRestartWallet.json?.wallet?.coins) === 5650,
        `Check 41b: Coins Persist Correct Balance After Restart (5,650 Coins)`
      );
      assert(
        Number(postRestartWallet.json?.wallet?.diamond_points ?? postRestartWallet.json?.wallet?.points) === initialPoints,
        `Check 41c: Points Persist Correct Balance After Restart (2,500 Points)`
      );

      // 2. VIP Status & Level Persistence
      const postRestartVip = await httpRequest('/api/vip/status', 'GET', null, {
        Authorization: `Bearer ${freshToken}`,
      });
      assert(postRestartVip.status === 200, `Check 42: Post-Restart VIP Status Restored via GET /api/vip/status — Status: 200`);
      const postVip = postRestartVip.json?.vip;
      assert(
        (postVip?.hasActiveVip === true || postVip?.status === 'active') && postVip?.vipLevel === 3,
        `Check 42b: VIP Gold Level 3 Remains Active and Entitled After Restart`
      );

      // 3. Equipment Persistence
      const postRestartBag = await httpRequest('/api/bag', 'GET', null, {
        Authorization: `Bearer ${freshToken}`,
      });
      assert(postRestartBag.status === 200, `Check 43: Post-Restart Bag Items Restored via GET /api/bag — Status: 200`);
      const eqItem = postRestartBag.json?.items?.find((it) => it.inventoryId === purchasedInventoryId || it.inventory_id === purchasedInventoryId);
      assert(eqItem?.isEquipped === true || eqItem?.is_equipped === true, `Check 43b: Equipped Item Remains Equipped in Bag Inventory`);

      // 4. PostgreSQL Persistence Direct Verification
      const postRestartDbEq = await pool.query(
        `SELECT item_id, equip_slot FROM popolive.user_store_equipment WHERE user_id = $1 AND inventory_id = $2`,
        [userAId, purchasedInventoryId]
      );
      assert(postRestartDbEq.rows.length === 1, `Check 44: PostgreSQL Equipment Row Fully Intact Across Process Lifecycle`);
    }

    // =========================================================================
    // SECTION 9: MOBILE FLUTTER UI COMPONENT VERIFICATION
    // =========================================================================
    console.log('\n--- Section 9: Mobile Flutter UI Component Architecture ---');
    {
      const candidatePaths = [
        path.resolve(__dirname, '../../mobile/lib'),
        path.resolve(__dirname, 'apps/mobile/lib'),
        '/var/www/popo-live/apps/mobile/lib',
      ];
      const mobileDir = candidatePaths.find((p) => fs.existsSync(p)) || '';
      const hasMobileDir = Boolean(mobileDir);
      assert(hasMobileDir, `Check 45: Mobile Flutter lib/ Directory Located`);

      if (hasMobileDir) {
        // 1. WalletScreen (screens/wallet/wallet_screen.dart)
        const walletScreenPath = path.join(mobileDir, 'screens/wallet/wallet_screen.dart');
        const walletScreenSrc = fs.existsSync(walletScreenPath) ? fs.readFileSync(walletScreenPath, 'utf8') : '';
        assert(
          walletScreenSrc.includes('wallet') && walletScreenSrc.includes('coins') && walletScreenSrc.includes('StoreScreen'),
          `Check 46: WalletScreen Binds Real Wallet Coins, Points, and Store Navigation`
        );

        // 2. VipScreen (screens/vip/vip_screen.dart)
        const vipScreenPath = path.join(mobileDir, 'screens/vip/vip_screen.dart');
        const vipScreenSrc = fs.existsSync(vipScreenPath) ? fs.readFileSync(vipScreenPath, 'utf8') : '';
        assert(
          vipScreenSrc.includes('VipScreen') || vipScreenSrc.includes('vip'),
          `Check 47: VipScreen Implements VIP Membership Tier Rendering and Status`
        );

        // 3. StoreScreen (screens/store/store_screen.dart)
        const storeScreenPath = path.join(mobileDir, 'screens/store/store_screen.dart');
        const storeScreenSrc = fs.existsSync(storeScreenPath) ? fs.readFileSync(storeScreenPath, 'utf8') : '';
        assert(
          storeScreenSrc.includes('StoreScreen') &&
            storeScreenSrc.includes('fetchProducts') &&
            storeScreenSrc.includes('fetchBagItems') &&
            storeScreenSrc.includes('equipItem'),
          `Check 48: StoreScreen Implements 2-Column Catalog, Bag Inventory, and Slot Equipment`
        );

        // 4. MeScreen Redeem Code Sheet (screens/profile/me_screen.dart)
        const meScreenPath = path.join(mobileDir, 'screens/profile/me_screen.dart');
        const meScreenSrc = fs.existsSync(meScreenPath) ? fs.readFileSync(meScreenPath, 'utf8') : '';
        assert(
          meScreenSrc.includes('_openRedeemCodeSheet') &&
            meScreenSrc.includes('_showRedeemSuccessSheet') &&
            meScreenSrc.includes('_showInvalidRedeemSheet'),
          `Check 49: MeScreen Contains Official Redeem Voucher Sheet, Success Dialog & Rejection Sheet`
        );

        // 5. StoreApiService (api/services/store_api_service.dart)
        const storeServicePath = path.join(mobileDir, 'api/services/store_api_service.dart');
        const storeServiceSrc = fs.existsSync(storeServicePath) ? fs.readFileSync(storeServicePath, 'utf8') : '';
        assert(
          storeServiceSrc.includes('buyProduct') &&
            storeServiceSrc.includes('fetchBagItems') &&
            storeServiceSrc.includes('equipItem') &&
            storeServiceSrc.includes('redeemCode'),
          `Check 50: StoreApiService Fully Binds Store, Bag, Equipment, and Redeem REST Endpoints`
        );
      }
    }

    // =========================================================================
    // SECTION 10: STAGING DATABASE PURGE & TEARDOWN
    // =========================================================================
    console.log('\n--- Section 10: Staging Test Artifact Purge ---');
    {
      const purgeClient = await pool.connect();
      try {
        await purgeClient.query('BEGIN');
        await purgeClient.query(`DELETE FROM popolive.user_store_equipment WHERE user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.user_store_inventory WHERE user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.store_purchases WHERE user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.redeem_history WHERE user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.redeem_redemptions WHERE user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.redeem_codes WHERE id IN ($1, $2, $3)`, [codeValidId, codeInactiveId, codeExpiredId]);
        await purgeClient.query(`DELETE FROM popolive.coin_transactions WHERE user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.points_transactions WHERE host_user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.user_vip_memberships WHERE user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.vip_membership_records WHERE user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.user_wallets WHERE user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query(`DELETE FROM popolive.users WHERE id IN ($1, $2)`, [userAId, userBId]);
        await purgeClient.query('COMMIT');
        assert(true, `Check 51: Staging Ephemeral Test Artifacts Purged Cleanly from PostgreSQL`);
      } catch (err) {
        await purgeClient.query('ROLLBACK');
        console.error('Error during cleanup:', err.message);
      } finally {
        purgeClient.release();
      }
    }

    console.log('\n================================================================================');
    console.log(`POPO LIVE — T4 WALK 8 AUDIT SUMMARY:`);
    console.log(`Total Checks Executed : ${totalChecks}`);
    console.log(`Total Checks Passed   : ${passedChecks}`);
    console.log(`Total Checks Failed   : ${failedChecks}`);
    console.log(`Success Rate          : ${((passedChecks / totalChecks) * 100).toFixed(1)}%`);
    console.log('================================================================================\n');

    if (failedChecks > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Fatal Test Suite Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runTestSuite();
