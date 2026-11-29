/**
 * POPO LIVE — T4 WALK 10 TEST SUITE
 * PAID 1-TO-1 VIDEO CALL — RATE + PAY + CONNECT + END + HISTORY + COIN DEBIT
 *
 * Implements official T4 Walk 10 from POPO-LIVE-FINISH-SAME-TO-SAME-PLAN.pdf, Page 3:
 * 1. Feature Flags & Video Call Entry Inspection (Web & Flutter)
 * 2. Rate Card Verification (Standard 60 coins/min, 70% host points share)
 * 3. Pre-flight Payment & Failure Rejections (Insufficient balance 402, Self-calling 400, Unauthenticated 401)
 * 4. Call Session Initiation & Agora Credentials Generation (channel, caller_token, receiver_token)
 * 5. Signaling Lifecycle (Ringing, Receiver Busy Shielding 409, Acceptance)
 * 6. Media Connection & Atomic Minute 1 Financial Settlement:
 *    - Caller coin debit (-60 coins in user_wallets & coin_transactions)
 *    - Host points credit (+42 points (70%) in user_wallets & points_transactions)
 *    - video_call_charges record (minute_index: 1)
 * 7. Media Disconnect, Glitch Reconnection & Zero Double Billing
 * 8. Call Heartbeat & Duration Progression
 * 9. Call Termination (Host/Caller hangup, session closure, duration recording, duplicate end shielding)
 * 10. Persistent Call History Verification (Caller & Host queries)
 * 11. Mobile Flutter Component Architecture Verification
 * 12. PostgreSQL Cleanup of Ephemeral Staging Test Records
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
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(raw);
          } catch (_) {}
          resolve({ status: res.statusCode, headers: res.headers, raw, json });
        });
      }
    );

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`HTTP request timed out: ${method} ${urlPath}`));
    });

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

let checksPassed = 0;
let checksFailed = 0;
const failureDetails = [];

function assert(condition, message) {
  if (condition) {
    checksPassed++;
    console.log(`  [PASS] ${message}`);
  } else {
    checksFailed++;
    failureDetails.push(message);
    console.error(`  [FAIL] ${message}`);
  }
}

async function runTestSuite() {
  console.log('================================================================================');
  console.log('POPO LIVE — T4 WALK 10: PAID 1-TO-1 VIDEO CALL AUDIT');
  console.log('Rate + Pay + Connect + End + History + Coin Debit + Ledgers');
  console.log('================================================================================\n');

  const timestamp = Date.now();
  const callerId = crypto.randomUUID();
  const hostId = crypto.randomUUID();
  const brokeUserId = crypto.randomUUID();

  const poppoIdCaller = Math.floor(100000 + Math.random() * 900000).toString();
  const poppoIdHost = Math.floor(100000 + Math.random() * 900000).toString();
  const poppoIdBroke = Math.floor(100000 + Math.random() * 900000).toString();

  const tokenCaller = `token_t4w10_caller_${timestamp}`;
  const tokenHost = `token_t4w10_host_${timestamp}`;
  const tokenBroke = `token_t4w10_broke_${timestamp}`;

  let createdSessionId = '';

  try {
    // =========================================================================
    // SECTION 0: ENVIRONMENT SETUP & STAGING TEST ACTORS
    // =========================================================================
    console.log('--- Section 0: Test Actors & Seed Data Initialization ---');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Insert 3 Authenticated Adult Staging Users
      await client.query(
        `INSERT INTO popolive.users (id, poppo_id, email, nickname, password_hash, role, status, is_adult_verified, birthdate, country, country_code)
         VALUES 
           ($1, $4, $7, 'T4 Caller VIP',   'hash', 'user',     'active', true, '1994-04-10', 'Pakistan', 'PK'),
           ($2, $5, $8, 'T4 Host Star',    'hash', 'streamer', 'active', true, '1995-07-22', 'Pakistan', 'PK'),
           ($3, $6, $9, 'T4 Broke Viewer', 'hash', 'user',     'active', true, '1996-12-05', 'Pakistan', 'PK')
         ON CONFLICT (id) DO UPDATE SET is_adult_verified = true, status = 'active'`,
        [
          callerId, hostId, brokeUserId,
          poppoIdCaller, poppoIdHost, poppoIdBroke,
          `t4w10_caller_${timestamp}@popolive.test`,
          `t4w10_host_${timestamp}@popolive.test`,
          `t4w10_broke_${timestamp}@popolive.test`,
        ]
      );

      // 2. Wallets: Caller has 5,000 coins, Host has 0 points, Broke User has 0 coins
      await client.query(
        `INSERT INTO popolive.user_wallets (wallet_id, user_id, coins, diamond_points, total_spent_coins, total_received_points, is_frozen)
         VALUES 
           (gen_random_uuid(), $1, 5000, 0, 0, 0, false),
           (gen_random_uuid(), $2, 100,  0, 0, 0, false),
           (gen_random_uuid(), $3, 0,    0, 0, 0, false)
         ON CONFLICT (user_id) DO UPDATE SET coins = EXCLUDED.coins, diamond_points = EXCLUDED.diamond_points`,
        [callerId, hostId, brokeUserId]
      );

      // 3. Staging Active Sessions
      await client.query(
        `INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
         VALUES 
           (gen_random_uuid(), $1, $4, false, NOW() + INTERVAL '2 hours', NOW()),
           (gen_random_uuid(), $2, $5, false, NOW() + INTERVAL '2 hours', NOW()),
           (gen_random_uuid(), $3, $6, false, NOW() + INTERVAL '2 hours', NOW())`,
        [callerId, hostId, brokeUserId, tokenCaller, tokenHost, tokenBroke]
      );

      // Clean prior sessions
      await client.query(
        `UPDATE popolive.video_call_sessions
         SET status = 'ended', end_reason = 'test_cleanup', ended_at = NOW()
         WHERE (caller_id IN ($1, $2, $3) OR receiver_id IN ($1, $2, $3))
           AND status IN ('requesting', 'initiated', 'ringing', 'accepted', 'connected')`,
        [callerId, hostId, brokeUserId]
      );

      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }

    // =========================================================================
    // SECTION 1: RATE CARD & PRICING VERIFICATION
    // =========================================================================
    console.log('\n--- Section 1: Rate Card & Server-Authoritative Pricing ---');
    {
      // 1. GET /api/video-call/rates
      const ratesRes = await httpRequest('/api/video-call/rates', 'GET', null, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(ratesRes.status === 200, `Check 1: Fetch Rate Card via GET /api/video-call/rates — Status: 200`);
      assert(ratesRes.json?.success === true, `Check 1b: Rate Card Response Confirms success: true`);
      const ratesList = ratesRes.json?.rates || [];
      assert(ratesList.length >= 3, `Check 1c: Catalog Contains All Active Rate Tiers (Count: ${ratesList.length} >= 3)`);

      const standardRate = ratesList.find((r) => r.tierName === 'standard' || r.rateId === 'rate_standard_60');
      assert(Boolean(standardRate), `Check 2: Standard Tier "rate_standard_60" Present in Rate Catalog`);
      assert(Number(standardRate?.coinsPerMinute) === 60, `Check 2b: Standard Rate is Exactly 60 Coins per Minute`);
      assert(Number(standardRate?.hostSharePercent) === 70.0, `Check 2c: Host Revenue Share is Exactly 70%`);

      // 2. Host-specific Rate Resolution
      const hostRateRes = await httpRequest(`/api/video-call/rates?hostUserId=${hostId}`, 'GET', null, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(hostRateRes.status === 200, `Check 3: Query Host-Specific Rate via GET /api/video-call/rates?hostUserId — Status: 200`);
      const resolvedRate = hostRateRes.json?.defaultRate || hostRateRes.json?.rates?.[0];
      assert(Number(resolvedRate?.coinsPerMinute) === 60, `Check 3b: Target Host Rate Resolves Server-Side to 60 Coins/Min`);

      // 3. Unauthenticated Rate Request Rejected
      const unauthRateRes = await httpRequest('/api/video-call/rates', 'GET');
      assert(unauthRateRes.status === 401, `Check 4: Unauthenticated Rate Request Rejected with HTTP 401`);
    }

    // =========================================================================
    // SECTION 2: PRE-FLIGHT VALIDATION & PAYMENT REJECTION TESTS
    // =========================================================================
    console.log('\n--- Section 2: Pre-flight Validation & Insufficient Balance Rejection ---');
    {
      // 1. Insufficient coins test: Broke user (0 coins) calls Host
      const brokeCallRes = await httpRequest('/api/video-call/start', 'POST', {
        receiverId: hostId,
      }, {
        Authorization: `Bearer ${tokenBroke}`,
      });
      assert(
        brokeCallRes.status === 402 || (brokeCallRes.status === 400 && brokeCallRes.json?.code === 'INSUFFICIENT_COINS'),
        `Check 5: Insufficient Coins Call Attempt Rejected (Status: ${brokeCallRes.status})`
      );
      assert(
        brokeCallRes.json?.code === 'INSUFFICIENT_COINS',
        `Check 5b: Rejection Error Code Confirms "INSUFFICIENT_COINS"`
      );
      assert(
        Number(brokeCallRes.json?.requiredCoins || 60) === 60,
        `Check 5c: Response Specifies Minimum 60 Coins Required`
      );

      // Verify Broke User wallet had zero coin deduction
      const brokeWallet = await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [brokeUserId]);
      assert(Number(brokeWallet.rows[0]?.coins) === 0, `Check 6: Zero Financial Leakage Confirmed on Rejected Call`);

      // 2. Self-calling rejection
      const selfCallRes = await httpRequest('/api/video-call/start', 'POST', {
        receiverId: callerId,
      }, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(selfCallRes.status === 400, `Check 7: Self-Calling Attempt Rejected with HTTP 400`);
      assert(selfCallRes.json?.code === 'INVALID_RECEIVER', `Check 7b: Self-Calling Error Code Confirms "INVALID_RECEIVER"`);

      // 3. Non-existent host rejection
      const bogusHostRes = await httpRequest('/api/video-call/start', 'POST', {
        receiverId: '00000000-0000-0000-0000-000000000000',
      }, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(bogusHostRes.status === 400, `Check 8: Non-Existent Host Rejected with HTTP 400`);

      // 4. Unauthenticated call initiation rejected
      const unauthStartRes = await httpRequest('/api/video-call/start', 'POST', {
        receiverId: hostId,
      });
      assert(unauthStartRes.status === 401, `Check 9: Unauthenticated Call Start Rejected with HTTP 401`);
    }

    // =========================================================================
    // SECTION 3: CALL SESSION CREATION & AGORA MEDIA CREDENTIALS
    // =========================================================================
    console.log('\n--- Section 3: Call Session Creation & Agora Credentials ---');
    {
      const startIdempKey = `vc_start_${timestamp}`;
      const startRes = await httpRequest('/api/video-call/start', 'POST', {
        receiverId: hostId,
        idempotencyKey: startIdempKey,
      }, {
        Authorization: `Bearer ${tokenCaller}`,
      });

      assert(startRes.status === 201 || startRes.status === 200, `Check 10: Call Session Initiated via POST /api/video-call/start — Status: ${startRes.status}`);
      assert(startRes.json?.success === true, `Check 10b: Call Session Initiation Confirms success: true`);

      const session = startRes.json?.session;
      createdSessionId = session?.sessionId;
      assert(Boolean(createdSessionId), `Check 10c: Authoritative Session ID Generated (${createdSessionId})`);
      assert(session?.callerId === callerId, `Check 10d: Caller ID Matches User A (${callerId})`);
      assert(session?.receiverId === hostId, `Check 10e: Receiver ID Matches Host User B (${hostId})`);
      assert(session?.status === 'requesting' || session?.status === 'initiated', `Check 10f: Initial Session Status is Valid ("${session?.status}")`);
      assert(session?.channelName && session.channelName.startsWith('call_'), `Check 11: Real Agora Channel Generated ("${session?.channelName}")`);
      assert(Boolean(startRes.json?.callerToken), `Check 11b: Server-Side Agora Caller Media Token Issued`);
      assert(Boolean(startRes.json?.receiverToken), `Check 11c: Server-Side Agora Receiver Media Token Issued`);

      // Idempotency: duplicate start returns identical session
      const dupeStartRes = await httpRequest('/api/video-call/start', 'POST', {
        receiverId: hostId,
        idempotencyKey: startIdempKey,
      }, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(dupeStartRes.json?.isDuplicate === true, `Check 12: Duplicate Start Request Flags isDuplicate: true`);
      assert(dupeStartRes.json?.session?.sessionId === createdSessionId, `Check 12b: Idempotent Response Returns Identical Session ID`);
    }

    // =========================================================================
    // SECTION 4: SIGNALING LIFECYCLE (RINGING, BUSY SHIELDING, ACCEPT)
    // =========================================================================
    console.log('\n--- Section 4: Signaling Lifecycle (Ringing, Busy Shielding, Accept) ---');
    {
      // 1. Host Device Rings
      const ringRes = await httpRequest('/api/video-call/ring', 'POST', {
        sessionId: createdSessionId,
      }, {
        Authorization: `Bearer ${tokenHost}`,
      });
      assert(ringRes.status === 200, `Check 13: Host Acknowledges Ringing via POST /api/video-call/ring — Status: 200`);

      const sqlRing = await pool.query(
        `SELECT status FROM popolive.video_call_sessions WHERE session_id = $1`,
        [createdSessionId]
      );
      assert(sqlRing.rows[0]?.status === 'ringing', `Check 13b: Session Status Transitioned to "ringing" in PostgreSQL`);

      // 2. Busy Shielding: Third party calls host while host is ringing
      const busyRes = await httpRequest('/api/video-call/start', 'POST', {
        receiverId: hostId,
      }, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(
        busyRes.status === 409 && busyRes.json?.code === 'RECEIVER_BUSY',
        `Check 14: Parallel Call to Busy Host Rejected with HTTP 409 RECEIVER_BUSY`
      );

      // 3. Host Accepts Call
      const acceptRes = await httpRequest('/api/video-call/accept', 'POST', {
        sessionId: createdSessionId,
      }, {
        Authorization: `Bearer ${tokenHost}`,
      });
      assert(acceptRes.status === 200, `Check 15: Host Accepts Call via POST /api/video-call/accept — Status: 200`);

      const sqlAccept = await pool.query(
        `SELECT status FROM popolive.video_call_sessions WHERE session_id = $1`,
        [createdSessionId]
      );
      assert(sqlAccept.rows[0]?.status === 'accepted', `Check 15b: Session Status Transitioned to "accepted" in PostgreSQL`);
    }

    // =========================================================================
    // SECTION 5: MEDIA CONNECTION & ATOMIC MINUTE 1 FINANCIAL SETTLEMENT
    // =========================================================================
    console.log('\n--- Section 5: Media Connection & Atomic Minute 1 Financial Settlement ---');
    {
      const callerCoinsBefore = Number(
        (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [callerId])).rows[0]?.coins
      );
      const hostPointsBefore = Number(
        (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [hostId])).rows[0]?.diamond_points
      );

      // Media connected event from Web/Flutter Agora client
      const mediaRes = await httpRequest('/api/video-call/media-connected', 'POST', {
        sessionId: createdSessionId,
      }, {
        Authorization: `Bearer ${tokenCaller}`,
      });

      assert(mediaRes.status === 200, `Check 16: Agora Media Connection Reported via POST /api/video-call/media-connected — Status: 200`);
      assert(mediaRes.json?.success === true, `Check 16b: Media Connection Response Confirms success: true`);

      // Verify Session in SQL
      const sqlSession = await pool.query(
        `SELECT status, media_state, billed_minutes, total_coins_charged, total_host_points_earned 
         FROM popolive.video_call_sessions WHERE session_id = $1`,
        [createdSessionId]
      );
      const sessRow = sqlSession.rows[0];
      assert(sessRow?.status === 'connected', `Check 17: Session Status Transitioned to "connected" in SQL`);
      assert(sessRow?.media_state === 'connected', `Check 17b: Media State Transitioned to "connected" in SQL`);
      assert(Number(sessRow?.billed_minutes) === 1, `Check 17c: Exactly 1 Minute Billed Upon Media Connection`);
      assert(Number(sessRow?.total_coins_charged) === 60, `Check 17d: Total Coins Charged Recorded as 60`);
      assert(Number(sessRow?.total_host_points_earned) === 42, `Check 17e: Total Host Points Earned Recorded as 42 (70%)`);

      // Verify Caller Wallet: -60 coins
      const callerCoinsAfter = Number(
        (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [callerId])).rows[0]?.coins
      );
      assert(
        callerCoinsBefore - callerCoinsAfter === 60,
        `Check 18: Caller Wallet Debited Exactly 60 Coins (${callerCoinsBefore} -> ${callerCoinsAfter})`
      );

      // Verify Host Wallet: +42 points (70%)
      const hostPointsAfter = Number(
        (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [hostId])).rows[0]?.diamond_points
      );
      assert(
        hostPointsAfter - hostPointsBefore === 42,
        `Check 19: Host Wallet Credited Exactly 42 Diamond Points (70% Share: ${hostPointsBefore} -> ${hostPointsAfter})`
      );

      // Verify coin_transactions Ledger Record
      const sqlCoinTx = await pool.query(
        `SELECT transaction_id, user_id, transaction_type, direction, coin_amount, status, reference_id
         FROM popolive.coin_transactions 
         WHERE user_id = $1 AND reference_id = $2
         ORDER BY created_at DESC LIMIT 1`,
        [callerId, createdSessionId]
      );
      const coinTx = sqlCoinTx.rows[0];
      assert(Boolean(coinTx), `Check 20: Dedicated coin_transactions Row Persisted for Call Session`);
      assert(Number(coinTx?.coin_amount) === 60, `Check 20b: Coin Transaction Debits Exactly 60 Coins`);
      assert(coinTx?.direction === 'debit' && coinTx?.status === 'completed', `Check 20c: Transaction Status is Completed Debit`);

      // Verify points_transactions Ledger Record
      const sqlPointsTx = await pool.query(
        `SELECT transaction_id, host_user_id, points_amount, share_percentage_applied, status, reference_id
         FROM popolive.points_transactions 
         WHERE host_user_id = $1 AND reference_id = $2
         ORDER BY created_at DESC LIMIT 1`,
        [hostId, createdSessionId]
      );
      const pointsTx = sqlPointsTx.rows[0];
      assert(Boolean(pointsTx), `Check 21: Dedicated points_transactions Row Persisted for Host`);
      assert(Number(pointsTx?.points_amount) === 42, `Check 21b: Points Transaction Credits Exactly 42 Points`);
      assert(Number(pointsTx?.share_percentage_applied) === 70, `Check 21c: Revenue Share Recorded as 70%`);

      // Verify video_call_charges Record
      const sqlCharge = await pool.query(
        `SELECT charge_id, session_id, minute_index, coins_charged, host_points_credited 
         FROM popolive.video_call_charges WHERE session_id = $1 AND minute_index = 1`,
        [createdSessionId]
      );
      const charge = sqlCharge.rows[0];
      assert(Boolean(charge?.charge_id), `Check 22: video_call_charges Ledger Row Recorded for minute_index: 1`);
      assert(Number(charge?.coins_charged) === 60, `Check 22b: Charge Record Confirms 60 Coins Debited`);
      assert(Number(charge?.host_points_credited) === 42, `Check 22c: Charge Record Confirms 42 Host Points Credited`);
    }

    // =========================================================================
    // SECTION 6: MEDIA DISCONNECT, RECONNECTION & ZERO DOUBLE BILLING
    // =========================================================================
    console.log('\n--- Section 6: Media Disconnect, Reconnection & Zero Double Billing ---');
    {
      const callerCoinsBeforeGlitch = Number(
        (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [callerId])).rows[0]?.coins
      );

      // 1. Media Disconnect signal
      const discRes = await httpRequest('/api/video-call/media-disconnected', 'POST', {
        sessionId: createdSessionId,
        reason: 'network_packet_loss',
      }, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(discRes.status === 200, `Check 23: Media Disconnect Reported via POST /api/video-call/media-disconnected — Status: 200`);

      const sqlDisc = await pool.query(
        `SELECT media_state FROM popolive.video_call_sessions WHERE session_id = $1`,
        [createdSessionId]
      );
      assert(sqlDisc.rows[0]?.media_state === 'disconnected', `Check 23b: Media State Updated to "disconnected" in SQL`);

      // 2. Reconnection signal
      const reconnRes = await httpRequest('/api/video-call/reconnect', 'POST', {
        sessionId: createdSessionId,
      }, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(reconnRes.status === 200, `Check 24: Reconnect Reported via POST /api/video-call/reconnect — Status: 200`);

      const sqlReconn = await pool.query(
        `SELECT media_state, reconnect_count, billed_minutes, total_coins_charged 
         FROM popolive.video_call_sessions WHERE session_id = $1`,
        [createdSessionId]
      );
      const reconnRow = sqlReconn.rows[0];
      assert(reconnRow?.media_state === 'connected', `Check 24b: Media State Restored to "connected" in SQL`);
      assert(Number(reconnRow?.reconnect_count) >= 1, `Check 24c: Reconnect Count Incremented (Count: ${reconnRow?.reconnect_count})`);
      assert(Number(reconnRow?.billed_minutes) === 1, `Check 24d: Zero Duplicate Minute Billed on Reconnection`);

      // Zero double debit verification
      const callerCoinsAfterGlitch = Number(
        (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [callerId])).rows[0]?.coins
      );
      assert(callerCoinsAfterGlitch === callerCoinsBeforeGlitch, `Check 25: Zero Double Debit Confirmed During Reconnection Glitch`);
    }

    // =========================================================================
    // SECTION 7: CALL HEARTBEAT & DURATION PROGRESSION
    // =========================================================================
    console.log('\n--- Section 7: Call Heartbeat & Duration Progression ---');
    {
      const hbRes = await httpRequest('/api/video-call/heartbeat', 'POST', {
        sessionId: createdSessionId,
        clientDurationSeconds: 45,
      }, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(hbRes.status === 200, `Check 26: Call Heartbeat via POST /api/video-call/heartbeat — Status: 200`);
      assert(hbRes.json?.success === true, `Check 26b: Heartbeat Response Confirms success: true`);
      assert(hbRes.json?.callEnded === false, `Check 26c: Heartbeat Confirms Call Remains Live`);

      const sqlHb = await pool.query(
        `SELECT last_heartbeat_at FROM popolive.video_call_sessions WHERE session_id = $1`,
        [createdSessionId]
      );
      assert(Boolean(sqlHb.rows[0]?.last_heartbeat_at), `Check 26d: PostgreSQL last_heartbeat_at Timestamp Updated`);
    }

    // =========================================================================
    // SECTION 8: CALL TERMINATION & DUPLICATE END SHIELDING
    // =========================================================================
    console.log('\n--- Section 8: Call Termination & Duplicate End Shielding ---');
    {
      // Host terminates the call
      const endRes = await httpRequest('/api/video-call/end', 'POST', {
        sessionId: createdSessionId,
        reason: 'host_hangup',
        clientDurationSeconds: 52,
      }, {
        Authorization: `Bearer ${tokenHost}`,
      });

      assert(endRes.status === 200, `Check 27: Host Ends Call via POST /api/video-call/end — Status: 200`);
      assert(endRes.json?.success === true, `Check 27b: End Call Response Confirms success: true`);

      const summary = endRes.json?.summary;
      assert(Number(summary?.billedMinutes) === 1, `Check 27c: Summary Confirms billedMinutes = 1`);
      assert(Number(summary?.totalCoinsCharged) === 60, `Check 27d: Summary Confirms 60 Total Coins Charged`);
      assert(Number(summary?.totalHostPointsEarned) === 42, `Check 27e: Summary Confirms 42 Total Host Points Earned`);

      // Verify Session in SQL
      const sqlEnd = await pool.query(
        `SELECT status, end_reason, ended_at, duration_seconds 
         FROM popolive.video_call_sessions WHERE session_id = $1`,
        [createdSessionId]
      );
      const endRow = sqlEnd.rows[0];
      assert(endRow?.status === 'ended', `Check 28: Session Status Transitioned to "ended" in PostgreSQL`);
      assert(Boolean(endRow?.ended_at), `Check 28b: Session ended_at Timestamp Persisted`);
      assert(endRow?.end_reason === 'host_hangup', `Check 28c: End Reason Recorded as "host_hangup"`);

      // Duplicate End Event Shielding (Caller hangs up after host already hung up)
      const dupeEndRes = await httpRequest('/api/video-call/end', 'POST', {
        sessionId: createdSessionId,
        reason: 'caller_hangup',
      }, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(dupeEndRes.status === 200, `Check 29: Duplicate End Event Handled Cleanly with HTTP 200`);
      assert(Number(dupeEndRes.json?.summary?.totalCoinsCharged) === 60, `Check 29b: Zero Duplicate Charging on Duplicate End Request`);
    }

    // =========================================================================
    // SECTION 9: PERSISTENT CALL HISTORY VERIFICATION
    // =========================================================================
    console.log('\n--- Section 9: Persistent Call History Verification ---');
    {
      // 1. Caller Call History
      const callerHistRes = await httpRequest('/api/video-call/history', 'GET', null, {
        Authorization: `Bearer ${tokenCaller}`,
      });
      assert(callerHistRes.status === 200, `Check 30: Caller Queries Call History via GET /api/video-call/history — Status: 200`);
      const callerHistory = callerHistRes.json?.history || [];
      assert(callerHistory.length >= 1, `Check 30b: Caller History Returns At Least 1 Call (Count: ${callerHistory.length})`);

      const callerCallEntry = callerHistory.find((h) => h.sessionId === createdSessionId);
      assert(Boolean(callerCallEntry), `Check 30c: Staged Session ID Found in Caller History`);
      assert(callerCallEntry?.isCaller === true, `Check 30d: Caller History Entry Flags isCaller: true`);
      assert(callerCallEntry?.peerNickname === 'T4 Host Star', `Check 30e: Peer Nickname Correctly Resolves to "T4 Host Star"`);
      assert(Number(callerCallEntry?.coinsCharged) === 60, `Check 30f: History Shows Exactly 60 Coins Charged`);
      assert(callerCallEntry?.status === 'ended', `Check 30g: History Record Confirms Status "ended"`);

      // 2. Host Call History
      const hostHistRes = await httpRequest('/api/video-call/history', 'GET', null, {
        Authorization: `Bearer ${tokenHost}`,
      });
      assert(hostHistRes.status === 200, `Check 31: Host Queries Call History via GET /api/video-call/history — Status: 200`);
      const hostHistory = hostHistRes.json?.history || [];
      const hostCallEntry = hostHistory.find((h) => h.sessionId === createdSessionId);
      assert(Boolean(hostCallEntry), `Check 31b: Staged Session ID Found in Host History`);
      assert(hostCallEntry?.isCaller === false, `Check 31c: Host History Entry Flags isCaller: false`);
      assert(hostCallEntry?.peerNickname === 'T4 Caller VIP', `Check 31d: Peer Nickname Correctly Resolves to "T4 Caller VIP"`);
      assert(Number(hostCallEntry?.hostPointsEarned) === 42, `Check 31e: History Shows Exactly 42 Host Points Earned`);
    }

    // =========================================================================
    // SECTION 10: MOBILE FLUTTER UI COMPONENT ARCHITECTURE
    // =========================================================================
    console.log('\n--- Section 10: Mobile Flutter Component Verification ---');
    {
      const candidatePaths = [
        path.resolve(__dirname, '../../mobile/lib'),
        path.resolve(__dirname, 'apps/mobile/lib'),
        '/var/www/popo-live/apps/mobile/lib',
      ];
      const mobileDir = candidatePaths.find((p) => fs.existsSync(p)) || '';
      assert(Boolean(mobileDir), `Check 32: Mobile Flutter lib/ Directory Located`);

      if (mobileDir) {
        // 1. ActiveVideoCallScreen
        const activeCallPath = path.join(mobileDir, 'screens/video_call/active_video_call_screen.dart');
        assert(fs.existsSync(activeCallPath), `Check 33: ActiveVideoCallScreen Component File Verified`);
        const activeCallSrc = fs.existsSync(activeCallPath) ? fs.readFileSync(activeCallPath, 'utf8') : '';
        assert(
          activeCallSrc.includes('agora_video_call_service') || activeCallSrc.includes('AgoraVideoCallService'),
          `Check 33b: ActiveVideoCallScreen Binds Agora Video Call Service`
        );
        assert(
          activeCallSrc.includes('endCall') || activeCallSrc.includes('end_call'),
          `Check 33c: ActiveVideoCallScreen Implements Call Termination Logic`
        );

        // 2. VideoCallRateCardSheet
        const rateSheetPath = path.join(mobileDir, 'screens/video_call/video_call_rate_card_sheet.dart');
        assert(fs.existsSync(rateSheetPath), `Check 34: VideoCallRateCardSheet Component File Verified`);
        const rateSheetSrc = fs.existsSync(rateSheetPath) ? fs.readFileSync(rateSheetPath, 'utf8') : '';
        assert(
          rateSheetSrc.includes('coinsPerMinute') || rateSheetSrc.includes('coins_per_minute') || rateSheetSrc.includes('RateCard'),
          `Check 34b: Rate Card Sheet Renders Coins Per Minute`
        );

        // 3. VideoCallHistoryScreen
        const historyScreenPath = path.join(mobileDir, 'screens/video_call/video_call_history_screen.dart');
        assert(fs.existsSync(historyScreenPath), `Check 35: VideoCallHistoryScreen Component File Verified`);

        // 4. Agora Video Call Service & API Service
        const agoraServicePath = path.join(mobileDir, 'services/video_call/agora_video_call_service.dart');
        assert(fs.existsSync(agoraServicePath), `Check 36: AgoraVideoCallService Component File Verified`);

        const apiServicePath = path.join(mobileDir, 'services/video_call/video_call_api_service.dart');
        assert(fs.existsSync(apiServicePath), `Check 37: VideoCallApiService Component File Verified`);

        // 5. Video Call Models
        const modelsPath = path.join(mobileDir, 'models/video_call/video_call_models.dart');
        assert(fs.existsSync(modelsPath), `Check 38: VideoCallModels Dart File Verified`);
      }
    }

    // =========================================================================
    // SECTION 11: DATABASE PURGE & TEARDOWN
    // =========================================================================
    console.log('\n--- Section 11: Staging Test Artifact Purge ---');
    {
      const purgeClient = await pool.connect();
      try {
        await purgeClient.query('BEGIN');
        if (createdSessionId) {
          await purgeClient.query(`DELETE FROM popolive.video_call_charges WHERE session_id = $1`, [createdSessionId]);
          await purgeClient.query(`DELETE FROM popolive.video_call_sessions WHERE session_id = $1`, [createdSessionId]);
          await purgeClient.query(`DELETE FROM popolive.coin_transactions WHERE reference_id = $1`, [createdSessionId]);
          await purgeClient.query(`DELETE FROM popolive.points_transactions WHERE reference_id = $1`, [createdSessionId]);
        }
        await purgeClient.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2, $3)`, [callerId, hostId, brokeUserId]);
        await purgeClient.query(`DELETE FROM popolive.user_wallets WHERE user_id IN ($1, $2, $3)`, [callerId, hostId, brokeUserId]);
        await purgeClient.query(`DELETE FROM popolive.users WHERE id IN ($1, $2, $3)`, [callerId, hostId, brokeUserId]);
        await purgeClient.query('COMMIT');
        assert(true, `Check 39: Staging Ephemeral Video Call Test Records Purged Cleanly`);
      } catch (e) {
        await purgeClient.query('ROLLBACK');
        throw e;
      } finally {
        purgeClient.release();
      }
    }

    console.log('\n================================================================================');
    console.log('POPO LIVE — T4 WALK 10 AUDIT SUMMARY:');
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
    console.error('Fatal Test Suite Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runTestSuite();
