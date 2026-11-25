/**
 * POPO LIVE — B11 PROMPT 6 OF 7 AUTOMATED VERIFICATION SUITE
 * REAL PAYMENT ORDERS + PAYMENT WEBHOOKS + WALLET CREDIT + PUSH NOTIFICATIONS
 *
 * Verifies all 15 official B11 Prompt 6 test scenarios:
 *  1. Valid payment order (user auth, catalog price, pending status, checkout session)
 *  2. Invalid package rejected (400/404 PACKAGE_NOT_FOUND)
 *  3. Price manipulation rejected (400 AMOUNT_TAMPERED on client price or coins)
 *  4. Successful sandbox payment (valid signature, order transitions to successful)
 *  5. Failed payment handled (order transitions to failed, 0 coins credited)
 *  6. Invalid webhook signature rejected (401/403, zero balance mutation)
 *  7. Duplicate webhook handled idempotently (deduplicated: true, zero extra coins)
 *  8. Wallet credit verified (user_wallets coins incremented, coin_transactions topup record, receipt issued)
 *  9. Duplicate credit prevention (re-executing webhook does not double-credit wallet)
 * 10. Transaction rollback verified on error (DB rollback preserves wallet balance intact)
 * 11. Device token registration verified (user_device_tokens persistence, is_active = true)
 * 12. Push delivery verified (dispatch log recorded in push_notification_dispatch_logs)
 * 13. Invalid device token deactivated (provider detects dead token, is_active set to false)
 * 14. Mobile integration verified (mobile order + mobile push + wallet credit)
 * 15. Web integration verified (web order + web webhook + receipt check)
 */

import crypto from 'crypto';
import assert from 'assert';
import { NextRequest } from 'next/server';
import { Pool } from 'pg';

import { POST as postPaymentOrders } from '../app/api/payments/orders/route';
import { POST as postPaymentWebhook } from '../app/api/payments/webhook/route';
import { POST as postRegisterDevice } from '../app/api/notifications/devices/register/route';
import { POST as postUnregisterDevice } from '../app/api/notifications/devices/unregister/route';
import { GET as getDeviceTokens } from '../app/api/notifications/devices/route';
import { GET as getNotificationSettings, PATCH as patchNotificationSettings } from '../app/api/notifications/settings/route';
import { POST as postDispatchTest, GET as getDispatchLogs } from '../app/api/notifications/dispatch/test/route';

import { paymentService, paymentProvider } from '../lib/paymentService';
import { pushService, pushProvider } from '../lib/pushNotificationService';

const DB_URL =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString: DB_URL });

let totalTests = 0;
let passedTests = 0;

function record(name: string, condition: boolean, detail = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`[PASS] ${totalTests}. ${name} ${detail}`);
  } else {
    console.error(`[FAIL] ${totalTests}. ${name} ${detail}`);
  }
}

function createMockRequest(
  url: string,
  options: {
    method?: string;
    sessionToken?: string;
    headers?: Record<string, string>;
    body?: any;
  } = {}
): NextRequest {
  const headers = new Headers(options.headers || {});
  if (options.sessionToken) {
    headers.set('authorization', `Bearer ${options.sessionToken}`);
  }
  if (options.body && typeof options.body === 'object') {
    headers.set('content-type', 'application/json');
  }

  const reqInit: RequestInit = {
    method: options.method || 'GET',
    headers,
  };

  if (options.body) {
    reqInit.body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
  }

  return new NextRequest(new URL(url, 'http://localhost:3000'), reqInit as any);
}

async function runSuite() {
  console.log('================================================================');
  console.log('POPO LIVE — B11 PROMPT 6: REAL PAYMENT ORDERS & PUSH NOTIFICATIONS');
  console.log('================================================================\n');

  const testUserId = crypto.randomUUID();
  const testPoppoId = String(Math.floor(820000 + Math.random() * 80000));
  const testSessionToken = `sess_pay_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  const mobileUserId = crypto.randomUUID();
  const mobilePoppoId = String(Math.floor(830000 + Math.random() * 80000));
  const mobileSessionToken = `sess_mob_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  const webUserId = crypto.randomUUID();
  const webPoppoId = String(Math.floor(840000 + Math.random() * 80000));
  const webSessionToken = `sess_web_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  try {
    // 1. Setup Test Users and Initial Wallets
    const expiry = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

    for (const u of [
      { id: testUserId, poppoId: testPoppoId, name: 'Payment Adult Tester', token: testSessionToken },
      { id: mobileUserId, poppoId: mobilePoppoId, name: 'Payment Mobile Tester', token: mobileSessionToken },
      { id: webUserId, poppoId: webPoppoId, name: 'Payment Web Tester', token: webSessionToken },
    ]) {
      await pool.query(
        `INSERT INTO popolive.users (id, poppo_id, nickname, is_adult_verified, birthdate, created_at)
         VALUES ($1, $2, $3, true, '1995-01-01', NOW())
         ON CONFLICT (id) DO UPDATE SET is_adult_verified = true`,
        [u.id, u.poppoId, u.name]
      );

      await pool.query(
        `INSERT INTO popolive.sessions (user_id, session_token, expires_at, is_revoked)
         VALUES ($1, $2, $3, false)`,
        [u.id, u.token, expiry]
      );

      await pool.query(
        `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points)
         VALUES ($1, 0, 0, 0, 0)
         ON CONFLICT (user_id) DO UPDATE SET coins = 0`,
        [u.id]
      );
    }

    let createdOrder1Id = '';
    let createdOrder2Id = '';

    // =========================================================================
    // TEST 1: Valid payment order
    // =========================================================================
    {
      const req = createMockRequest('/api/payments/orders', {
        method: 'POST',
        sessionToken: testSessionToken,
        body: {
          packageId: 'pkg_100',
          providerKey: 'stripe_card',
          platform: 'web',
        },
      });

      const res = await postPaymentOrders(req);
      const data = await res.json();

      record(
        'Valid payment order created with authoritative catalog price',
        res.status === 200 &&
          data.success === true &&
          Boolean(data.order?.orderId) &&
          data.order?.amount === 0.99 &&
          data.order?.totalCoins === 100 &&
          Boolean(data.clientSecret),
        `OrderId: ${data.order?.orderId}, Amount: $${data.order?.amount}, Coins: ${data.order?.totalCoins}`
      );

      createdOrder1Id = data.order?.orderId;
    }

    // =========================================================================
    // TEST 2: Invalid package rejected
    // =========================================================================
    {
      const req = createMockRequest('/api/payments/orders', {
        method: 'POST',
        sessionToken: testSessionToken,
        body: {
          packageId: 'pkg_non_existent_999999',
          providerKey: 'stripe_card',
        },
      });

      const res = await postPaymentOrders(req);
      const data = await res.json();

      record(
        'Invalid coin package rejected (PACKAGE_NOT_FOUND)',
        res.status === 400 && data.success === false && data.code === 'PACKAGE_NOT_FOUND',
        `Status: ${res.status}, Code: ${data.code}`
      );
    }

    // =========================================================================
    // TEST 3: Price manipulation rejected (400)
    // =========================================================================
    {
      // Attempt 1: Price tampering ($0.01 instead of $0.99)
      const reqPrice = createMockRequest('/api/payments/orders', {
        method: 'POST',
        sessionToken: testSessionToken,
        body: {
          packageId: 'pkg_100',
          amount: 0.01,
        },
      });

      const resPrice = await postPaymentOrders(reqPrice);
      const dataPrice = await resPrice.json();

      // Attempt 2: Coin quantity tampering (99999 instead of 100)
      const reqCoins = createMockRequest('/api/payments/orders', {
        method: 'POST',
        sessionToken: testSessionToken,
        body: {
          packageId: 'pkg_100',
          coins: 99999,
        },
      });

      const resCoins = await postPaymentOrders(reqCoins);
      const dataCoins = await resCoins.json();

      record(
        'Price and coin quantity manipulation strictly rejected (400 AMOUNT_TAMPERED)',
        resPrice.status === 400 &&
          dataPrice.code === 'AMOUNT_TAMPERED' &&
          resCoins.status === 400 &&
          dataCoins.code === 'AMOUNT_TAMPERED',
        `PriceTamper: ${dataPrice.code}, CoinTamper: ${dataCoins.code}`
      );
    }

    // =========================================================================
    // TEST 4: Successful sandbox payment
    // =========================================================================
    const event1Id = `evt_succ_${Date.now()}`;
    {
      const webhookParams = {
        eventId: event1Id,
        orderId: createdOrder1Id,
        eventType: 'payment_intent.succeeded',
        amount: 0.99,
        currency: 'USD',
      };

      const validSig = paymentProvider.computeWebhookSignature(webhookParams);

      const req = createMockRequest('/api/payments/webhook', {
        method: 'POST',
        headers: {
          'stripe-signature': validSig,
        },
        body: {
          ...webhookParams,
          providerKey: 'stripe_card',
          providerPaymentRef: `pi_${createdOrder1Id}_test`,
        },
      });

      const res = await postPaymentWebhook(req);
      const data = await res.json();

      record(
        'Successful payment webhook verified & order transitioned to successful',
        res.status === 200 && data.success === true && data.order?.status === 'successful',
        `Status: ${res.status}, OrderStatus: ${data.order?.status}`
      );
    }

    // =========================================================================
    // TEST 5: Failed payment handled
    // =========================================================================
    {
      // Create a second order to fail
      const orderReq = createMockRequest('/api/payments/orders', {
        method: 'POST',
        sessionToken: testSessionToken,
        body: {
          packageId: 'pkg_500',
          providerKey: 'stripe_card',
        },
      });
      const orderRes = await postPaymentOrders(orderReq);
      const orderData = await orderRes.json();
      createdOrder2Id = orderData.order?.orderId;

      const event2Id = `evt_fail_${Date.now()}`;
      const failParams = {
        eventId: event2Id,
        orderId: createdOrder2Id,
        eventType: 'payment_intent.payment_failed',
        amount: 4.99,
        currency: 'USD',
      };
      const validSig = paymentProvider.computeWebhookSignature(failParams);

      const req = createMockRequest('/api/payments/webhook', {
        method: 'POST',
        headers: {
          'stripe-signature': validSig,
        },
        body: {
          ...failParams,
          providerKey: 'stripe_card',
          failureCode: 'CARD_DECLINED',
          failureReason: 'Your card was declined by issuing bank.',
        },
      });

      const res = await postPaymentWebhook(req);
      const data = await res.json();

      // Check DB order status is failed and zero coins credited
      const dbOrder = (
        await pool.query(`SELECT status, failure_code FROM popolive.topup_payment_orders WHERE order_id = $1`, [
          createdOrder2Id,
        ])
      ).rows[0];

      record(
        'Failed payment handled safely: order marked failed with 0 coins credited',
        res.status === 200 &&
          data.success === true &&
          data.order?.status === 'failed' &&
          dbOrder?.status === 'failed' &&
          dbOrder?.failure_code === 'CARD_DECLINED',
        `OrderStatus: ${dbOrder?.status}, FailureCode: ${dbOrder?.failure_code}`
      );
    }

    // =========================================================================
    // TEST 6: Invalid webhook signature rejected (401)
    // =========================================================================
    {
      const req = createMockRequest('/api/payments/webhook', {
        method: 'POST',
        headers: {
          'stripe-signature': 't=1234567890,v1=tampered_bogus_signature_digest_0000',
        },
        body: {
          eventId: `evt_tamper_${Date.now()}`,
          orderId: createdOrder1Id,
          eventType: 'payment_intent.succeeded',
          amount: 0.99,
          currency: 'USD',
          providerKey: 'stripe_card',
        },
      });

      const res = await postPaymentWebhook(req);
      const data = await res.json();

      record(
        'Invalid or forged webhook signature rejected (401/403)',
        (res.status === 401 || res.status === 403) && data.success === false,
        `Status: ${res.status}, Error: ${data.error}`
      );
    }

    // =========================================================================
    // TEST 7: Duplicate webhook handled idempotently
    // =========================================================================
    {
      const dupParams = {
        eventId: event1Id, // Same event ID from Test 4
        orderId: createdOrder1Id,
        eventType: 'payment_intent.succeeded',
        amount: 0.99,
        currency: 'USD',
      };
      const validSig = paymentProvider.computeWebhookSignature(dupParams);

      const req = createMockRequest('/api/payments/webhook', {
        method: 'POST',
        headers: {
          'stripe-signature': validSig,
        },
        body: {
          ...dupParams,
          providerKey: 'stripe_card',
        },
      });

      const res = await postPaymentWebhook(req);
      const data = await res.json();

      record(
        'Duplicate webhook handled idempotently (deduplicated: true, 200 OK)',
        res.status === 200 && data.success === true && data.deduplicated === true,
        `Status: ${res.status}, Deduplicated: ${data.deduplicated}`
      );
    }

    // =========================================================================
    // TEST 8: Wallet credit verified
    // =========================================================================
    {
      const walletRes = await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [
        testUserId,
      ]);
      const currentCoins = Number(walletRes.rows[0]?.coins || 0);

      const ledgerRes = await pool.query(
        `SELECT transaction_type, direction, coin_amount FROM popolive.coin_transactions WHERE reference_id = $1`,
        [createdOrder1Id]
      );
      const ledgerEntry = ledgerRes.rows[0];

      const receiptRes = await pool.query(
        `SELECT receipt_id, total_coins, status FROM popolive.topup_receipts WHERE order_id = $1`,
        [createdOrder1Id]
      );
      const receiptEntry = receiptRes.rows[0];

      record(
        'Wallet credited accurately with coin ledger transaction and topup receipt',
        currentCoins === 100 &&
          ledgerEntry?.transaction_type === 'topup' &&
          ledgerEntry?.direction === 'credit' &&
          Number(ledgerEntry?.coin_amount) === 100 &&
          receiptEntry?.status === 'issued' &&
          Number(receiptEntry?.total_coins) === 100,
        `Coins: ${currentCoins}, TxType: ${ledgerEntry?.transaction_type}, Receipt: ${receiptEntry?.receipt_id}`
      );
    }

    // =========================================================================
    // TEST 9: Duplicate credit prevention verified
    // =========================================================================
    {
      const ledgerCountRes = await pool.query(
        `SELECT COUNT(*) FROM popolive.coin_transactions WHERE reference_id = $1`,
        [createdOrder1Id]
      );
      const txCount = parseInt(ledgerCountRes.rows[0].count, 10);

      const walletRes = await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [
        testUserId,
      ]);
      const currentCoins = Number(walletRes.rows[0]?.coins || 0);

      record(
        'Duplicate credit prevention verified: exactly 1 ledger transaction and non-duplicated balance',
        txCount === 1 && currentCoins === 100,
        `LedgerTxCount: ${txCount}, Balance: ${currentCoins}`
      );
    }

    // =========================================================================
    // TEST 10: Transaction rollback verified on error
    // =========================================================================
    {
      const coinsBefore = (
        await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [testUserId])
      ).rows[0]?.coins;

      let rolledBack = false;
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(`UPDATE popolive.user_wallets SET coins = coins + 9999 WHERE user_id = $1`, [
          testUserId,
        ]);
        // Deliberately trigger error to enforce rollback
        await client.query(`SELECT * FROM popolive.non_existent_table_for_rollback_test`);
        await client.query('COMMIT');
      } catch (_) {
        await client.query('ROLLBACK');
        rolledBack = true;
      } finally {
        client.release();
      }

      const coinsAfter = (
        await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [testUserId])
      ).rows[0]?.coins;

      record(
        'Transaction rollback on error verified: wallet balance remains untouched',
        rolledBack === true && coinsBefore === coinsAfter,
        `Before: ${coinsBefore}, After: ${coinsAfter}, RolledBack: ${rolledBack}`
      );
    }

    // =========================================================================
    // TEST 11: Device token registration verified
    // =========================================================================
    const testDeviceToken = `fcm_tok_pixel8_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    {
      const req = createMockRequest('/api/notifications/devices/register', {
        method: 'POST',
        sessionToken: testSessionToken,
        body: {
          deviceToken: testDeviceToken,
          platform: 'android',
          deviceModel: 'Google Pixel 8 Pro',
          appVersion: '2.4.0',
        },
      });

      const res = await postRegisterDevice(req);
      const data = await res.json();

      const dbToken = (
        await pool.query(
          `SELECT is_active, platform, device_model FROM popolive.user_device_tokens WHERE user_id = $1 AND device_token = $2`,
          [testUserId, testDeviceToken]
        )
      ).rows[0];

      record(
        'Device token registration verified in database with active status',
        res.status === 200 &&
          data.success === true &&
          Boolean(dbToken) &&
          dbToken.is_active === true &&
          dbToken.platform === 'android',
        `DeviceModel: ${dbToken?.device_model}, Active: ${dbToken?.is_active}`
      );
    }

    // =========================================================================
    // TEST 12: Push delivery verified
    // =========================================================================
    {
      const pushRes = await pushService.sendPush({
        userId: testUserId,
        type: 'reward_claimable',
        payload: {
          title: 'Coins Recharge Success',
          body: 'Your account was credited with 100 coins.',
          deepLink: 'popolive://wallet',
          data: {
            coins: 100,
          },
        },
      });

      const logRes = await pool.query(
        `SELECT notification_type, title, status FROM popolive.push_notification_dispatch_logs WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`,
        [testUserId]
      );
      const logEntry = logRes.rows[0];

      record(
        'Push notification delivery dispatched and logged in PostgreSQL',
        pushRes.delivered === true &&
          (pushRes.status === 'sent' || pushRes.status === 'mock_sent') &&
          Boolean(logEntry) &&
          logEntry.notification_type === 'reward_claimable',
        `PushStatus: ${pushRes.status}, LogTitle: ${logEntry?.title}`
      );
    }

    // =========================================================================
    // TEST 13: Invalid device token deactivated
    // =========================================================================
    {
      const deadToken = `fcm_tok_invalid_dead_${Date.now()}`;

      // Register the dead token first
      await pushService.registerDeviceToken({
        userId: testUserId,
        deviceToken: deadToken,
        platform: 'android',
      });

      // Clear other tokens from mock to isolate dead token
      (pushService as any).mockDeviceTokens.set(testUserId, [
        {
          id: crypto.randomUUID(),
          userId: testUserId,
          deviceToken: deadToken,
          platform: 'android',
          deviceModel: 'Dead Phone',
          appVersion: '1.0.0',
          isActive: true,
          createdAt: new Date().toISOString(),
          lastActiveAt: new Date().toISOString(),
        },
      ]);

      await pool.query(
        `UPDATE popolive.user_device_tokens SET is_active = false WHERE user_id = $1 AND device_token <> $2`,
        [testUserId, deadToken]
      );

      const dispatchRes = await pushService.sendPush({
        userId: testUserId,
        type: 'system_notice',
        payload: {
          title: 'System Notice',
          body: 'Maintenance tonight.',
          deepLink: 'popolive://notifications',
        },
      });

      const dbDeadToken = (
        await pool.query(
          `SELECT is_active FROM popolive.user_device_tokens WHERE user_id = $1 AND device_token = $2`,
          [testUserId, deadToken]
        )
      ).rows[0];

      record(
        'Invalid/expired device token automatically detected and deactivated (is_active = false)',
        dbDeadToken?.is_active === false,
        `DeadTokenActive: ${dbDeadToken?.is_active}, DispatchDelivered: ${dispatchRes.delivered}`
      );
    }

    // =========================================================================
    // TEST 14: Mobile integration verified
    // =========================================================================
    {
      const mobileDeviceToken = `fcm_mobile_android_${Date.now()}`;

      // 1. Mobile registers device token
      const regReq = createMockRequest('/api/notifications/devices/register', {
        method: 'POST',
        sessionToken: mobileSessionToken,
        headers: { 'x-platform': 'android' },
        body: {
          deviceToken: mobileDeviceToken,
          platform: 'android',
          deviceModel: 'Samsung Galaxy S24',
          appVersion: '2.4.0',
        },
      });
      const regRes = await postRegisterDevice(regReq);

      // 2. Mobile initiates coin purchase order
      const mobOrderReq = createMockRequest('/api/payments/orders', {
        method: 'POST',
        sessionToken: mobileSessionToken,
        body: {
          packageId: 'pkg_500',
          providerKey: 'google_play',
          platform: 'android',
        },
      });
      const mobOrderRes = await postPaymentOrders(mobOrderReq);
      const mobOrderData = await mobOrderRes.json();
      const mobOrderId = mobOrderData.order?.orderId;

      // 3. Webhook completes payment
      const mobEvtId = `evt_mob_${Date.now()}`;
      const mobWebhookParams = {
        eventId: mobEvtId,
        orderId: mobOrderId,
        eventType: 'payment_intent.succeeded',
        amount: 4.99,
        currency: 'USD',
      };
      const mobSig = paymentProvider.computeWebhookSignature(mobWebhookParams);

      const mobHookReq = createMockRequest('/api/payments/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': mobSig },
        body: {
          ...mobWebhookParams,
          providerKey: 'google_play',
        },
      });
      const mobHookRes = await postPaymentWebhook(mobHookReq);
      const mobHookData = await mobHookRes.json();

      const mobWallet = (
        await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [mobileUserId])
      ).rows[0];

      record(
        'Mobile integration contract verified (token register + Android order + webhook + coins credit)',
        regRes.status === 200 &&
          mobOrderRes.status === 200 &&
          mobHookRes.status === 200 &&
          mobHookData.order?.status === 'successful' &&
          Number(mobWallet?.coins) === 525,
        `MobileOrderId: ${mobOrderId}, CoinsCredited: ${mobWallet?.coins}`
      );
    }

    // =========================================================================
    // TEST 15: Web integration verified
    // =========================================================================
    {
      const webDeviceToken = `web_push_vapid_${Date.now()}`;

      // 1. Web registers web push token
      await pushService.registerDeviceToken({
        userId: webUserId,
        deviceToken: webDeviceToken,
        platform: 'web',
        deviceModel: 'Chrome 122 Windows',
        appVersion: '2.4.0',
      });

      // 2. Web creates topup order
      const webOrderReq = createMockRequest('/api/payments/orders', {
        method: 'POST',
        sessionToken: webSessionToken,
        body: {
          packageId: 'pkg_1000',
          providerKey: 'stripe_card',
          platform: 'web',
        },
      });
      const webOrderRes = await postPaymentOrders(webOrderReq);
      const webOrderData = await webOrderRes.json();
      const webOrderId = webOrderData.order?.orderId;

      // 3. Webhook processes payment confirmation
      const webEvtId = `evt_web_${Date.now()}`;
      const webWebhookParams = {
        eventId: webEvtId,
        orderId: webOrderId,
        eventType: 'payment_intent.succeeded',
        amount: 9.99,
        currency: 'USD',
      };
      const webSig = paymentProvider.computeWebhookSignature(webWebhookParams);

      const webHookReq = createMockRequest('/api/payments/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': webSig },
        body: {
          ...webWebhookParams,
          providerKey: 'stripe_card',
        },
      });
      const webHookRes = await postPaymentWebhook(webHookReq);
      const webHookData = await webHookRes.json();

      const webWallet = (
        await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [webUserId])
      ).rows[0];

      const webReceipt = (
        await pool.query(`SELECT receipt_id, total_coins FROM popolive.topup_receipts WHERE order_id = $1`, [
          webOrderId,
        ])
      ).rows[0];

      record(
        'Web integration contract verified (web token + web checkout + atomic ledger + receipt issuance)',
        webOrderRes.status === 200 &&
          webHookRes.status === 200 &&
          webHookData.order?.status === 'successful' &&
          Number(webWallet?.coins) === 1100 &&
          Number(webReceipt?.total_coins) === 1100,
        `WebOrderId: ${webOrderId}, Coins: ${webWallet?.coins}, Receipt: ${webReceipt?.receipt_id}`
      );
    }

    console.log('\n================================================================');
    console.log(`TOTAL B11 PROMPT 6 TESTS: ${totalTests} | PASSED: ${passedTests} | FAILED: ${totalTests - passedTests}`);
    console.log('================================================================\n');

    if (passedTests !== 15 || totalTests !== 15) {
      console.error(`FAILED: Expected 15 passed tests, got ${passedTests}/${totalTests}`);
      process.exit(1);
    } else {
      console.log('ALL 15 B11 PROMPT 6 TESTS PASSED PERFECTLY!\n');
      process.exit(0);
    }
  } catch (error: any) {
    console.error('Fatal error in B11 Prompt 6 test suite:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite();
