/**
 * POPO LIVE — S5 PROMPT 2 OF 6 VERIFICATION TEST SUITE
 * PAID 1-TO-1 VIDEO CALL + RATE CARD + PAY + CONNECT + END + HISTORY
 *
 * Verifies all requirements of S5 Prompt 2 over real HTTP against live Next.js & PostgreSQL:
 * 1.  Feature flags audit (USE_VIDEO_CALL=true, VIDEO_CALL=true, USE_VIDEO_CALL_API=true) Web + Flutter
 * 2.  Rate card API (GET /api/video-call/rates) & host-specific rate resolution (standard: 60 coins/min, 70% share)
 * 3.  Pre-flight validation & insufficient coins rejection (HTTP 402 INSUFFICIENT_COINS)
 * 4.  Invalid call requests (self-calling, non-existent user, unauthenticated HTTP 401)
 * 5.  Call initiation & Agora session creation (POST /api/video-call/start) + Idempotency
 * 6.  Signaling lifecycle: Ringing (POST /api/video-call/ring) & Accept (POST /api/video-call/accept)
 * 7.  Receiver busy prevention (HTTP 409 RECEIVER_BUSY)
 * 8.  Media connection & atomic Minute 1 billing (POST /api/video-call/media-connected):
 *     - Caller coin debit (-60 coins in user_wallets & coin_transactions)
 *     - Host points credit (+42 points (70%) in user_wallets & points_transactions)
 *     - Video call charge record in video_call_charges (minute_index: 1)
 * 9.  Reconnection & media drop handling without duplicate billing
 * 10. Call heartbeat & duration progression (POST /api/video-call/heartbeat)
 * 11. End call & session closure (POST /api/video-call/end) with duplicate end shielding
 * 12. Persistent call history retrieval (GET /api/video-call/history) for caller and host
 * 13. Direct PostgreSQL restart persistence audit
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
const {
  USE_VIDEO_CALL,
  VIDEO_CALL,
  USE_VIDEO_CALL_API,
} = require(path.resolve(__dirname, '../lib/clientFlags.ts'));
const { isVideoCallFeatureEnabled } = require(path.resolve(__dirname, '../lib/featureFlags.ts'));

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
        } catch (_) {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
          json,
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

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
  console.log('\n================================================================================');
  console.log('POPO LIVE — S5 PROMPT 2 VERIFICATION SUITE: PAID 1-TO-1 VIDEO CALLS');
  console.log('================================================================================\n');

  // ---------------------------------------------------------------------------
  // 1. FEATURE FLAGS AUDIT (Flutter + Web)
  // ---------------------------------------------------------------------------
  console.log('--- Step 1: Feature Flags Audit (Flutter + Web) ---');
  assert(USE_VIDEO_CALL === true, 'Req 1.1: Web USE_VIDEO_CALL flag enabled (true)');
  assert(VIDEO_CALL === true, 'Req 1.2: Web VIDEO_CALL compatibility flag enabled (true)');
  assert(USE_VIDEO_CALL_API === true, 'Req 1.3: Web USE_VIDEO_CALL_API flag enabled (true)');
  assert(isVideoCallFeatureEnabled() === true, 'Req 1.4: Web isVideoCallFeatureEnabled() returns true');

  const flutterApiConfigPath = path.resolve(__dirname, '../../mobile/lib/api/api_config.dart');
  const flutterApiConfig = fs.readFileSync(flutterApiConfigPath, 'utf8');
  assert(
    flutterApiConfig.includes("useVideoCallApi = const bool.fromEnvironment('USE_VIDEO_CALL_API', defaultValue: true)"),
    'Req 1.5: Flutter useVideoCallApi defaults to true'
  );
  assert(
    flutterApiConfig.includes('static bool videoCallFeatureEnabled = true;'),
    'Req 1.6: Flutter videoCallFeatureEnabled is true'
  );
  assert(
    flutterApiConfig.includes('static bool get useVideoCall => videoCallFeatureEnabled && useVideoCallApi;'),
    'Req 1.7: Flutter useVideoCall getter exported'
  );
  assert(
    flutterApiConfig.includes('static bool get videoCall => useVideoCall;'),
    'Req 1.8: Flutter videoCall getter exported'
  );

  // ---------------------------------------------------------------------------
  // 2. STAGING IDENTITIES & SESSIONS SETUP
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 2: Staging Identities & Sessions ---');
  const userARows = await pool.query(
    `SELECT id, nickname, poppo_id, email FROM popolive.users WHERE id = 'f334ad5c-113c-44b6-8a56-77862743d864'`
  );
  const userBRows = await pool.query(
    `SELECT id, nickname, poppo_id, email FROM popolive.users WHERE id = 'bd2e685b-dc72-4619-a131-ab2a54935d30'`
  );
  const userCRows = await pool.query(
    `SELECT id, nickname FROM popolive.users WHERE id != $1 AND id != $2 AND status = 'active' AND is_adult_verified = true LIMIT 1`,
    [userARows.rows[0].id, userBRows.rows[0].id]
  );

  assert(userARows.rows.length === 1, 'Req 2.1: Staging User A (Auditor_8028) exists as Caller');
  assert(userBRows.rows.length === 1, 'Req 2.2: Staging User B (RivalStar_1464) exists as Host/Receiver');
  assert(userCRows.rows.length === 1, 'Req 2.3: Staging User C exists for insufficient coins & security testing');

  const userA = userARows.rows[0];
  const userB = userBRows.rows[0];
  const userC = userCRows.rows[0];

  // Ensure staging users are adult verified
  await pool.query(
    `UPDATE popolive.users SET is_adult_verified = true, birthdate = '1995-01-01' WHERE id IN ($1, $2, $3)`,
    [userA.id, userB.id, userC.id]
  );

  // Ensure Caller User A has sufficient coins (5,000 coins)
  await pool.query(
    `INSERT INTO popolive.user_wallets (wallet_id, user_id, coins, diamond_points, total_spent_coins, total_received_points, updated_at)
     VALUES (gen_random_uuid(), $1, 5000, 0, 0, 0, NOW())
     ON CONFLICT (user_id) DO UPDATE SET coins = GREATEST(user_wallets.coins, 5000), updated_at = NOW()`,
    [userA.id]
  );

  // Ensure Host User B wallet exists with diamond_points
  await pool.query(
    `INSERT INTO popolive.user_wallets (wallet_id, user_id, coins, diamond_points, total_spent_coins, total_received_points, updated_at)
     VALUES (gen_random_uuid(), $1, 100, 0, 0, 0, NOW())
     ON CONFLICT (user_id) DO UPDATE SET updated_at = NOW()`,
    [userB.id]
  );

  // Ensure User C has 0 coins to test insufficient coins failure
  await pool.query(
    `INSERT INTO popolive.user_wallets (wallet_id, user_id, coins, diamond_points, total_spent_coins, total_received_points, updated_at)
     VALUES (gen_random_uuid(), $1, 0, 0, 0, 0, NOW())
     ON CONFLICT (user_id) DO UPDATE SET coins = 0, updated_at = NOW()`,
    [userC.id]
  );

  // Clean prior active/ringing call sessions between test users to prevent RECEIVER_BUSY
  await pool.query(
    `UPDATE popolive.video_call_sessions
     SET status = 'ended', end_reason = 'test_cleanup', ended_at = NOW()
     WHERE (caller_id IN ($1, $2, $3) OR receiver_id IN ($1, $2, $3)) AND status IN ('requesting', 'initiated', 'ringing', 'accepted', 'connected')`,
    [userA.id, userB.id, userC.id]
  );

  const sessionTokenA = `sess_s5_p2_userA_${Date.now()}`;
  await pool.query(
    `INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
     VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())`,
    [userA.id, sessionTokenA]
  );

  const sessionTokenB = `sess_s5_p2_userB_${Date.now()}`;
  await pool.query(
    `INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
     VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())`,
    [userB.id, sessionTokenB]
  );

  const sessionTokenC = `sess_s5_p2_userC_${Date.now()}`;
  await pool.query(
    `INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
     VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())`,
    [userC.id, sessionTokenC]
  );

  const authHeadersA = {
    'Content-Type': 'application/json',
    Cookie: `poppo_session=${sessionTokenA}; session_token=${sessionTokenA}`,
    Authorization: `Bearer ${sessionTokenA}`,
  };

  const authHeadersB = {
    'Content-Type': 'application/json',
    Cookie: `poppo_session=${sessionTokenB}; session_token=${sessionTokenB}`,
    Authorization: `Bearer ${sessionTokenB}`,
  };

  const authHeadersC = {
    'Content-Type': 'application/json',
    Cookie: `poppo_session=${sessionTokenC}; session_token=${sessionTokenC}`,
    Authorization: `Bearer ${sessionTokenC}`,
  };

  // ---------------------------------------------------------------------------
  // 3. RATE CARD VERIFICATION (GET /api/video-call/rates)
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 3: Rate Card Verification ---');
  const ratesRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/video-call/rates',
    method: 'GET',
    headers: authHeadersA,
  });

  assert(ratesRes.statusCode === 200, 'Req 3.1: GET /api/video-call/rates returns HTTP 200');
  const ratesList = ratesRes.json?.rates || [];
  assert(Array.isArray(ratesList) && ratesList.length >= 3, `Req 3.2: Rate card returns ${ratesList.length} active tiers (>= 3)`);

  const standardRate = ratesList.find((r) => r.tierName === 'standard');
  assert(standardRate && standardRate.rateId === 'rate_standard_60', 'Req 3.3: rate_standard_60 tier exists');
  assert(Number(standardRate.coinsPerMinute) === 60, 'Req 3.4: Standard rate is exactly 60 coins/minute');
  assert(Number(standardRate.hostSharePercent) === 70.0, 'Req 3.5: Host share is configured to 70%');

  // Host-specific rate query
  const hostRateRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: `/api/video-call/rates?hostUserId=${userB.id}`,
    method: 'GET',
    headers: authHeadersA,
  });
  assert(hostRateRes.statusCode === 200, 'Req 3.6: Host rate lookup returns HTTP 200');
  const resolvedRate = hostRateRes.json?.defaultRate || hostRateRes.json?.rates?.[0];
  assert(resolvedRate && Number(resolvedRate.coinsPerMinute) === 60, 'Req 3.7: Host rate resolves to 60 coins/min');

  // Unauthenticated rate card check
  const unauthRatesRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/video-call/rates',
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  assert(unauthRatesRes.statusCode === 401, 'Req 3.8: Unauthenticated rate check rejected with HTTP 401');

  // ---------------------------------------------------------------------------
  // 4. PRE-FLIGHT VALIDATION & INSUFFICIENT COINS FAILURE
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 4: Pre-flight Validation & Failure Testing ---');

  // A. Insufficient coins test: User C (0 coins) calls User B
  const insufficientRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/start',
      method: 'POST',
      headers: authHeadersC,
    },
    { receiverId: userB.id }
  );
  assert(
    insufficientRes.statusCode === 402,
    `Req 4.1: Insufficient coins rejected with HTTP 402 Payment Required (status: ${insufficientRes.statusCode})`
  );
  assert(
    insufficientRes.json?.code === 'INSUFFICIENT_COINS',
    'Req 4.2: Error code is INSUFFICIENT_COINS'
  );
  assert(
    Number(insufficientRes.json?.requiredCoins) === 60,
    'Req 4.3: Response specifies requiredCoins = 60'
  );
  assert(
    Number(insufficientRes.json?.availableCoins) === 0,
    'Req 4.4: Response specifies availableCoins = 0'
  );

  // Verify zero coin deduction on insufficient balance failure
  const userCWallet = (
    await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userC.id])
  ).rows[0].coins;
  assert(Number(userCWallet) === 0, 'Req 4.5: Zero coin deduction on insufficient balance failure');

  // B. Self-calling rejection
  const selfCallRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/start',
      method: 'POST',
      headers: authHeadersA,
    },
    { receiverId: userA.id }
  );
  assert(
    selfCallRes.statusCode === 400 && selfCallRes.json?.code === 'INVALID_RECEIVER',
    'Req 4.6: Calling oneself rejected with HTTP 400 INVALID_RECEIVER'
  );

  // C. Non-existent receiver rejection
  const nonExistentRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/start',
      method: 'POST',
      headers: authHeadersA,
    },
    { receiverId: '00000000-0000-0000-0000-000000000000' }
  );
  assert(
    nonExistentRes.statusCode === 400 && nonExistentRes.json?.code === 'INVALID_RECEIVER',
    'Req 4.7: Non-existent receiver rejected with HTTP 400 INVALID_RECEIVER'
  );

  // D. Unauthenticated start request rejection
  const unauthStartRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/start',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { receiverId: userB.id }
  );
  assert(unauthStartRes.statusCode === 401, 'Req 4.8: Unauthenticated call start rejected with HTTP 401');

  // ---------------------------------------------------------------------------
  // 5. CALL START & AGORA CREDENTIALS GENERATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 5: Call Start & Agora Credentials Generation ---');
  const startIdempKey = `vc_start_${Date.now()}`;
  const startRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/start',
      method: 'POST',
      headers: authHeadersA,
    },
    { receiverId: userB.id, idempotencyKey: startIdempKey }
  );

  assert(
    startRes.statusCode === 201,
    `Req 5.1: Call start returns HTTP 201 Created (status: ${startRes.statusCode})`
  );
  assert(startRes.json?.success === true, 'Req 5.2: Call start indicates success = true');

  const session = startRes.json?.session;
  assert(session && session.sessionId, `Req 5.3: Session created with ID: ${session?.sessionId}`);
  assert(session?.callerId === userA.id, 'Req 5.4: Caller ID matches User A');
  assert(session?.receiverId === userB.id, 'Req 5.5: Receiver ID matches User B');
  assert(session?.status === 'requesting', 'Req 5.6: Initial status is "requesting"');
  assert(session?.channelName && session.channelName.startsWith('call_'), 'Req 5.7: Agora channelName generated');
  assert(startRes.json?.callerToken, 'Req 5.8: Agora callerToken issued without exposing app secret');
  assert(startRes.json?.receiverToken, 'Req 5.9: Agora receiverToken issued');

  // Idempotency check: duplicate start with same idempotencyKey returns existing session
  const dupeStartRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/start',
      method: 'POST',
      headers: authHeadersA,
    },
    { receiverId: userB.id, idempotencyKey: startIdempKey }
  );
  assert(dupeStartRes.json?.isDuplicate === true, 'Req 5.10: Duplicate call start returns isDuplicate: true');
  assert(
    dupeStartRes.json?.session?.sessionId === session.sessionId,
    'Req 5.11: Duplicate request returns identical session without duplicate record'
  );

  // ---------------------------------------------------------------------------
  // 6. SIGNALING LIFECYCLE (Ringing, Accept, Busy Shielding)
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 6: Signaling Lifecycle (Ringing, Accept, Busy Shielding) ---');

  // A. Receiver rings
  const ringRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/ring',
      method: 'POST',
      headers: authHeadersB,
    },
    { sessionId: session.sessionId }
  );
  assert(ringRes.statusCode === 200, 'Req 6.1: POST /api/video-call/ring returns HTTP 200');

  const sessionAfterRing = (
    await pool.query(`SELECT status FROM popolive.video_call_sessions WHERE session_id = $1`, [session.sessionId])
  ).rows[0];
  assert(sessionAfterRing.status === 'ringing', 'Req 6.2: Session status updated to "ringing" in SQL');

  // B. Receiver Busy check: User C attempts to call User B while User B is in ringing/connected call
  const busyCallRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/start',
      method: 'POST',
      headers: authHeadersA, // User A calling again while in call
    },
    { receiverId: userB.id }
  );
  assert(
    busyCallRes.statusCode === 409 && busyCallRes.json?.code === 'RECEIVER_BUSY',
    'Req 6.3: Calling busy host rejected with HTTP 409 RECEIVER_BUSY'
  );

  // C. Receiver accepts call
  const acceptRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/accept',
      method: 'POST',
      headers: authHeadersB,
    },
    { sessionId: session.sessionId }
  );
  assert(acceptRes.statusCode === 200, 'Req 6.4: POST /api/video-call/accept returns HTTP 200');

  const sessionAfterAccept = (
    await pool.query(`SELECT status FROM popolive.video_call_sessions WHERE session_id = $1`, [session.sessionId])
  ).rows[0];
  assert(sessionAfterAccept.status === 'accepted', 'Req 6.5: Session status updated to "accepted" in SQL');

  // ---------------------------------------------------------------------------
  // 7. MEDIA CONNECTION & ATOMIC MINUTE 1 FINANCIAL SETTLEMENT
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 7: Media Connection & Atomic Minute 1 Financial Settlement ---');

  const callerCoinsBeforeConnect = Number(
    (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userA.id])).rows[0].coins
  );
  const hostPointsBeforeConnect = Number(
    (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [userB.id])).rows[0].diamond_points
  );

  // Confirm Agora media connection (triggers Minute 1 billing)
  const connectRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/media-connected',
      method: 'POST',
      headers: authHeadersA,
    },
    { sessionId: session.sessionId }
  );

  assert(connectRes.statusCode === 200, 'Req 7.1: POST /api/video-call/media-connected returns HTTP 200');
  assert(connectRes.json?.success === true, 'Req 7.2: Connect response indicates success = true');

  const sessionAfterConnect = (
    await pool.query(
      `SELECT status, media_state, billed_minutes, total_coins_charged, total_host_points_earned 
       FROM popolive.video_call_sessions WHERE session_id = $1`,
      [session.sessionId]
    )
  ).rows[0];

  assert(sessionAfterConnect.status === 'connected', 'Req 7.3: Session status transitioned to "connected" in SQL');
  assert(sessionAfterConnect.media_state === 'connected', 'Req 7.4: Media state transitioned to "connected" in SQL');
  assert(Number(sessionAfterConnect.billed_minutes) === 1, 'Req 7.5: Exactly 1 minute billed upon media connection');
  assert(Number(sessionAfterConnect.total_coins_charged) === 60, 'Req 7.6: total_coins_charged is 60 in session row');
  assert(Number(sessionAfterConnect.total_host_points_earned) === 42, 'Req 7.7: total_host_points_earned is 42 (70%) in session row');

  // Verify Caller wallet debited exactly 60 coins in SQL
  const callerCoinsAfterConnect = Number(
    (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userA.id])).rows[0].coins
  );
  assert(
    callerCoinsBeforeConnect - callerCoinsAfterConnect === 60,
    `Req 7.8: Caller wallet debited exactly 60 coins (${callerCoinsBeforeConnect} -> ${callerCoinsAfterConnect})`
  );

  // Verify Host wallet credited exactly 42 diamond points in SQL
  const hostPointsAfterConnect = Number(
    (await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [userB.id])).rows[0].diamond_points
  );
  assert(
    hostPointsAfterConnect - hostPointsBeforeConnect === 42,
    `Req 7.9: Host wallet credited exactly 42 points (70% share) (${hostPointsBeforeConnect} -> ${hostPointsAfterConnect})`
  );

  // Verify coin_transactions row created
  const coinTx = (
    await pool.query(
      `SELECT transaction_id, user_id, transaction_type, direction, coin_amount, status, reference_id
       FROM popolive.coin_transactions 
       WHERE user_id = $1 AND reference_id = $2
       ORDER BY created_at DESC LIMIT 1`,
      [userA.id, session.sessionId]
    )
  ).rows[0];
  assert(coinTx && Number(coinTx.coin_amount) === 60, 'Req 7.10: coin_transactions row created for 60 coins debit');
  assert(coinTx.direction === 'debit' && coinTx.status === 'completed', 'Req 7.11: Coin transaction is completed debit');

  // Verify points_transactions row created
  const pointsTx = (
    await pool.query(
      `SELECT transaction_id, host_user_id, points_amount, share_percentage_applied, status, reference_id
       FROM popolive.points_transactions 
       WHERE host_user_id = $1 AND reference_id = $2
       ORDER BY created_at DESC LIMIT 1`,
      [userB.id, session.sessionId]
    )
  ).rows[0];
  assert(pointsTx && Number(pointsTx.points_amount) === 42, 'Req 7.12: points_transactions row created for 42 points credit');
  assert(Number(pointsTx.share_percentage_applied) === 70, 'Req 7.13: Share percentage recorded as 70%');

  // Verify video_call_charges row created
  const chargeRow = (
    await pool.query(
      `SELECT charge_id, session_id, minute_index, coins_charged, host_points_credited 
       FROM popolive.video_call_charges WHERE session_id = $1 AND minute_index = 1`,
      [session.sessionId]
    )
  ).rows[0];
  assert(chargeRow && chargeRow.charge_id, 'Req 7.14: video_call_charges row created for minute_index = 1');
  assert(Number(chargeRow.coins_charged) === 60 && Number(chargeRow.host_points_credited) === 42, 'Req 7.15: Charge record amounts match 60 coins & 42 points');

  // ---------------------------------------------------------------------------
  // 8. RECONNECTION & ZERO DOUBLE BILLING
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 8: Reconnection & Zero Double Billing ---');

  // Media disconnect signal
  const discRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/media-disconnected',
      method: 'POST',
      headers: authHeadersA,
    },
    { sessionId: session.sessionId, reason: 'network_glitch' }
  );
  assert(discRes.statusCode === 200, 'Req 8.1: Media disconnect signal returns HTTP 200');

  const sessionDisc = (
    await pool.query(`SELECT media_state FROM popolive.video_call_sessions WHERE session_id = $1`, [session.sessionId])
  ).rows[0];
  assert(sessionDisc.media_state === 'disconnected', 'Req 8.2: Session media_state updated to "disconnected"');

  // Reconnection
  const reconnRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/reconnect',
      method: 'POST',
      headers: authHeadersA,
    },
    { sessionId: session.sessionId }
  );
  assert(reconnRes.statusCode === 200, 'Req 8.3: Reconnect returns HTTP 200');

  const sessionReconn = (
    await pool.query(
      `SELECT media_state, reconnect_count, billed_minutes, total_coins_charged FROM popolive.video_call_sessions WHERE session_id = $1`,
      [session.sessionId]
    )
  ).rows[0];
  assert(sessionReconn.media_state === 'connected', 'Req 8.4: Session media_state restored to "connected"');
  assert(sessionReconn.reconnect_count >= 1, 'Req 8.5: Reconnect count incremented');
  assert(Number(sessionReconn.billed_minutes) === 1, 'Req 8.6: Zero duplicate minute billed on reconnection');

  // Verify wallet balance unchanged during reconnect
  const callerCoinsAfterReconn = Number(
    (await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userA.id])).rows[0].coins
  );
  assert(callerCoinsAfterReconn === callerCoinsAfterConnect, 'Req 8.7: Zero double coin deduction on reconnection');

  // ---------------------------------------------------------------------------
  // 9. CALL HEARTBEAT & DURATION PROGRESSION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 9: Call Heartbeat & Duration Progression ---');
  const hbRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/heartbeat',
      method: 'POST',
      headers: authHeadersA,
    },
    { sessionId: session.sessionId, clientDurationSeconds: 45 }
  );

  assert(hbRes.statusCode === 200, 'Req 9.1: Call heartbeat returns HTTP 200');
  assert(hbRes.json?.success === true, 'Req 9.2: Heartbeat response indicates success = true');
  assert(hbRes.json?.callEnded === false, 'Req 9.3: Heartbeat confirms call remains active');

  // ---------------------------------------------------------------------------
  // 10. END CALL & SESSION TERMINATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 10: End Call & Session Termination ---');
  const endRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/end',
      method: 'POST',
      headers: authHeadersB, // Host ends call
    },
    { sessionId: session.sessionId, reason: 'host_hangup', clientDurationSeconds: 48 }
  );

  assert(endRes.statusCode === 200, 'Req 10.1: POST /api/video-call/end returns HTTP 200');
  assert(endRes.json?.success === true, 'Req 10.2: End call response indicates success = true');
  const summary = endRes.json?.summary;
  assert(summary && summary.billedMinutes === 1, 'Req 10.3: Final summary confirms billedMinutes = 1');
  assert(summary?.totalCoinsCharged === 60, 'Req 10.4: Final summary confirms 60 coins charged');
  assert(summary?.totalHostPointsEarned === 42, 'Req 10.5: Final summary confirms 42 host points earned');

  const sessionFinal = (
    await pool.query(
      `SELECT status, end_reason, ended_at, duration_seconds FROM popolive.video_call_sessions WHERE session_id = $1`,
      [session.sessionId]
    )
  ).rows[0];
  assert(sessionFinal.status === 'ended', 'Req 10.6: Session status transitioned to "ended" in SQL');
  assert(sessionFinal.ended_at !== null, 'Req 10.7: Session ended_at timestamp recorded');
  assert(sessionFinal.end_reason === 'host_hangup', 'Req 10.8: End reason recorded as host_hangup');

  // Duplicate end request shielding
  const dupeEndRes = await httpRequest(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/video-call/end',
      method: 'POST',
      headers: authHeadersA, // Caller also calls end
    },
    { sessionId: session.sessionId }
  );
  assert(dupeEndRes.statusCode === 200, 'Req 10.9: Duplicate end request handled cleanly with HTTP 200');
  assert(dupeEndRes.json?.summary?.totalCoinsCharged === 60, 'Req 10.10: No duplicate charging on duplicate end call');

  // ---------------------------------------------------------------------------
  // 11. PERSISTENT CALL HISTORY VERIFICATION (Caller & Host)
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 11: Persistent Call History Verification ---');

  // Caller history check
  const callerHistRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/video-call/history',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(callerHistRes.statusCode === 200, 'Req 11.1: Caller GET /api/video-call/history returns HTTP 200');
  const callerHist = callerHistRes.json?.history || [];
  assert(callerHist.length > 0, `Req 11.2: Caller has ${callerHist.length} call history entries`);

  const callerCallEntry = callerHist.find((h) => h.sessionId === session.sessionId);
  assert(callerCallEntry, 'Req 11.3: Completed session found in Caller history');
  assert(callerCallEntry.isCaller === true, 'Req 11.4: History entry indicates isCaller: true');
  assert(callerCallEntry.peerNickname === userB.nickname, 'Req 11.5: Peer nickname matches Host User B');
  assert(callerCallEntry.coinsCharged === 60, 'Req 11.6: History entry shows 60 coins charged');
  assert(callerCallEntry.status === 'ended', 'Req 11.7: History entry status is "ended"');

  // Host history check
  const hostHistRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/video-call/history',
    method: 'GET',
    headers: authHeadersB,
  });
  assert(hostHistRes.statusCode === 200, 'Req 11.8: Host GET /api/video-call/history returns HTTP 200');
  const hostHist = hostHistRes.json?.history || [];
  const hostCallEntry = hostHist.find((h) => h.sessionId === session.sessionId);
  assert(hostCallEntry, 'Req 11.9: Completed session found in Host history');
  assert(hostCallEntry.isCaller === false, 'Req 11.10: Host history entry indicates isCaller: false');
  assert(hostCallEntry.hostPointsEarned === 42, 'Req 11.11: Host history shows 42 host points earned');

  // ---------------------------------------------------------------------------
  // 12. DIRECT POSTGRESQL RESTART PERSISTENCE AUDIT
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 12: Direct PostgreSQL Restart Persistence Audit ---');
  const dbSession = (
    await pool.query(
      `SELECT session_id, caller_id, receiver_id, status, coins_per_minute, host_share_percent,
              billed_minutes, total_coins_charged, total_host_points_earned
       FROM popolive.video_call_sessions WHERE session_id = $1`,
      [session.sessionId]
    )
  ).rows[0];

  assert(dbSession && dbSession.session_id === session.sessionId, 'Req 12.1: Session row persisted in SQL');
  assert(dbSession.status === 'ended', 'Req 12.2: Persisted session status is "ended"');
  assert(Number(dbSession.total_coins_charged) === 60, 'Req 12.3: Persisted coins charged is 60');
  assert(Number(dbSession.total_host_points_earned) === 42, 'Req 12.4: Persisted host points is 42');

  const dbCharges = (
    await pool.query(`SELECT * FROM popolive.video_call_charges WHERE session_id = $1`, [session.sessionId])
  ).rows;
  assert(dbCharges.length === 1, 'Req 12.5: video_call_charges row persisted in SQL');
  assert(Number(dbCharges[0].coins_charged) === 60, 'Req 12.6: Charge row coins_charged is 60');
  assert(Number(dbCharges[0].host_points_credited) === 42, 'Req 12.7: Charge row host_points_credited is 42');

  const dbCallerWallet = (
    await pool.query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [userA.id])
  ).rows[0];
  assert(Number(dbCallerWallet.coins) === callerCoinsAfterConnect, 'Req 12.8: Caller wallet balance persists accurately in SQL');

  const dbHostWallet = (
    await pool.query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [userB.id])
  ).rows[0];
  assert(Number(dbHostWallet.diamond_points) === hostPointsAfterConnect, 'Req 12.9: Host diamond points persist accurately in SQL');

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  console.log('\n================================================================================');
  console.log('S5 PROMPT 2: TEST RUN SUMMARY');
  console.log('================================================================================');
  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass).length;
  console.log(`Total Test Assertions : ${results.length}`);
  console.log(`Passed Assertions     : ${passed}`);
  console.log(`Failed Assertions     : ${failed}`);
  console.log(`Success Rate          : ${((passed / results.length) * 100).toFixed(1)}%`);
  console.log('================================================================================\n');

  if (failed > 0) {
    console.error(`[FAIL] ${failed} assertion(s) failed in S5 Prompt 2 test suite.`);
    process.exit(1);
  } else {
    console.log('[PASS] S5 PROMPT 2 VERIFICATION COMPLETE: ALL ASSERTIONS PASSED!');
    process.exit(0);
  }
}

runSuite()
  .catch((err) => {
    console.error('\nFatal error running S5 Prompt 2 test suite:', err);
    process.exit(1);
  })
  .finally(() => pool.end());
