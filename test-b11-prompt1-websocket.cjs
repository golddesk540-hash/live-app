/**
 * POPO LIVE — B11 PROMPT 1 OF 7 VERIFICATION TEST SUITE
 * 
 * Verifies:
 * 1. Valid session connection (authentic PostgreSQL session token)
 * 2. Missing token rejection (close code 4401)
 * 3. Invalid session token rejection (close code 4401)
 * 4. Expired session rejection (expires_at < NOW())
 * 5. Revoked session rejection (is_revoked = true)
 * 6. Inactive/banned user rejection
 * 7. Multi-device connection tracking (same user, 2 sockets, broadcast to both)
 * 8. Disconnect cleanup and viewer count adjustment
 * 9. Reconnection handling
 * 10. Heartbeat ping-pong (ws:ping -> ws:pong with timestamp & echo)
 * 11. Channel subscription: live room join/leave + viewer count broadcast
 * 12. Chat message broadcast + sender identity forgery prevention (overwrites spoofed senderId)
 * 13. Real-time gift alert broadcast (ws:gift_alert)
 * 14. Party room channel + 9-seat layout update broadcast
 * 15. DM conversation authorization: participant joins, non-participant rejected
 * 16. DM typing indicator dispatch
 * 17. User personal notifications (ws:notification)
 * 18. User wallet update push (ws:wallet_update)
 * 19. Anti-spam sliding window rate limiter (burst exceeds limit -> RATE_LIMIT_EXCEEDED)
 * 20. Malformed payload resilience (non-JSON -> MALFORMED_PAYLOAD without crashing)
 * 21. Graceful server shutdown
 * 22. Flag discipline (USE_REAL_WEBSOCKET=false everywhere)
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const WebSocket = require('./apps/api/node_modules/ws');
const { Pool } = require('./apps/api/node_modules/pg');

// Import compiled WebSocket server from apps/api/dist/websocket
const { PopoWebSocketServer, WsAuthService, closeDatabasePool } = require('./apps/api/dist/websocket');

const TEST_PORT = 49152;
const DB_URL =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({
  connectionString: DB_URL,
  max: 5,
});

let server = null;
let testUsers = [];
let testSessions = [];
let testConvs = [];

async function setupDatabaseFixtures() {
  console.log('--- Setting up PostgreSQL test fixtures ---');
  // Create 3 test users: user1 (active), user2 (active), user3 (banned)
  const user1Id = crypto.randomUUID();
  const user2Id = crypto.randomUUID();
  const user3Id = crypto.randomUUID();

  await pool.query(
    `INSERT INTO popolive.users (id, poppo_id, nickname, avatar_url, role, status, is_staff, is_adult_verified)
     VALUES 
      ($1, '9110001', 'B11 Alice', '/avatars/alice.png', 'host', 'active', false, true),
      ($2, '9110002', 'B11 Bob', '/avatars/bob.png', 'viewer', 'active', false, true),
      ($3, '9110003', 'B11 Charlie', '/avatars/charlie.png', 'viewer', 'banned', false, true)
     ON CONFLICT (id) DO NOTHING`,
    [user1Id, user2Id, user3Id]
  );
  testUsers.push(user1Id, user2Id, user3Id);

  // Create test sessions:
  // session1: valid active session for user1 (expires in 24h)
  // session2: valid active session for user2 (expires in 24h)
  // session3_expired: expired session for user1 (expired 1h ago)
  // session4_revoked: revoked session for user1 (is_revoked = true)
  // session5_banned: session for banned user3
  const tokenValid1 = crypto.randomBytes(32).toString('hex');
  const tokenValid2 = crypto.randomBytes(32).toString('hex');
  const tokenExpired = crypto.randomBytes(32).toString('hex');
  const tokenRevoked = crypto.randomBytes(32).toString('hex');
  const tokenBanned = crypto.randomBytes(32).toString('hex');

  const now = new Date();
  const future = new Date(now.getTime() + 86400 * 1000);
  const past = new Date(now.getTime() - 3600 * 1000);

  await pool.query(
    `INSERT INTO popolive.sessions (user_id, session_token, expires_at, is_revoked, created_at)
     VALUES
      ($1, $2, $3, false, $4),
      ($5, $6, $3, false, $4),
      ($1, $7, $8, false, $4),
      ($1, $9, $3, true, $4),
      ($10, $11, $3, false, $4)`,
    [
      user1Id, tokenValid1, future, now,
      user2Id, tokenValid2,
      tokenExpired, past,
      tokenRevoked,
      user3Id, tokenBanned,
    ]
  );
  testSessions.push(tokenValid1, tokenValid2, tokenExpired, tokenRevoked, tokenBanned);

  // Create test DM conversation between user1 and user2
  const convId = crypto.randomUUID();
  await pool.query(
    `INSERT INTO popolive.inbox_conversations (id, participant_one_id, participant_two_id, status)
     VALUES ($1, $2, $3, 'active')`,
    [convId, user1Id, user2Id]
  );
  testConvs.push(convId);

  return {
    user1Id,
    user2Id,
    user3Id,
    tokenValid1,
    tokenValid2,
    tokenExpired,
    tokenRevoked,
    tokenBanned,
    convId,
  };
}

async function cleanupFixtures() {
  console.log('--- Cleaning up test fixtures ---');
  try {
    for (const c of testConvs) {
      await pool.query('DELETE FROM popolive.inbox_conversations WHERE id = $1', [c]);
    }
    for (const s of testSessions) {
      await pool.query('DELETE FROM popolive.sessions WHERE session_token = $1', [s]);
    }
    for (const u of testUsers) {
      await pool.query('DELETE FROM popolive.users WHERE id = $1', [u]);
    }
  } catch (err) {
    console.error('Cleanup warning:', err.message);
  }
}

function connectWs(token, extraHeaders = {}) {
  const url = token ? `ws://127.0.0.1:${TEST_PORT}?token=${encodeURIComponent(token)}` : `ws://127.0.0.1:${TEST_PORT}`;
  return new WebSocket(url, { headers: extraHeaders });
}

function waitForMessage(ws, predicate, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timeout waiting for message matching predicate after ${timeoutMs}ms`));
    }, timeoutMs);

    const onMessage = (raw) => {
      try {
        const parsed = JSON.parse(raw.toString('utf-8'));
        if (predicate(parsed)) {
          clearTimeout(timer);
          ws.off('message', onMessage);
          resolve(parsed);
        }
      } catch (_) {}
    };

    ws.on('message', onMessage);
  });
}

function waitForClose(ws, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timeout waiting for socket close after ${timeoutMs}ms`));
    }, timeoutMs);

    ws.on('close', (code, reason) => {
      clearTimeout(timer);
      resolve({ code, reason: reason ? reason.toString() : '' });
    });
  });
}

async function runTests() {
  console.log('================================================================');
  console.log('POPO LIVE — B11 PROMPT 1: REAL-TIME WEBSOCKET & AUTH TEST SUITE');
  console.log('================================================================');

  let passed = 0;
  let total = 0;

  function record(desc, ok, details = '') {
    total++;
    if (ok) {
      passed++;
      console.log(`[PASS] ${total}. ${desc} ${details}`);
    } else {
      console.error(`[FAIL] ${total}. ${desc} ${details}`);
      throw new Error(`Test failed: ${desc}`);
    }
  }

  const fixtures = await setupDatabaseFixtures();

  // Start WebSocket Server
  console.log(`Starting PopoWebSocketServer on port ${TEST_PORT}...`);
  server = new PopoWebSocketServer({
    port: TEST_PORT,
    rateLimitWindowMs: 3000,
    rateLimitMaxEvents: 10,
  });

  // Wait 200ms for server to bind
  await new Promise((r) => setTimeout(r, 200));

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Valid PostgreSQL Session Connection
    // -------------------------------------------------------------------------
    console.log('\n--- Section 1: Session Token Authentication ---');
    const wsUser1 = connectWs(fixtures.tokenValid1);
    const authMsg1 = await waitForMessage(wsUser1, (m) => m.event === 'ws:authenticated');
    record(
      'Valid session authenticates successfully',
      authMsg1.event === 'ws:authenticated' &&
      authMsg1.data.userId === fixtures.user1Id &&
      authMsg1.data.nickname === 'B11 Alice' &&
      authMsg1.data.role === 'host',
      `(userId: ${authMsg1.data.userId}, nickname: ${authMsg1.data.nickname})`
    );

    // -------------------------------------------------------------------------
    // TEST 2: Missing Token Rejection
    // -------------------------------------------------------------------------
    const wsNoToken = connectWs(null);
    const closeNoToken = await waitForClose(wsNoToken);
    record(
      'Missing token rejected with close code 4401',
      closeNoToken.code === 4401,
      `(code: ${closeNoToken.code}, reason: "${closeNoToken.reason}")`
    );

    // -------------------------------------------------------------------------
    // TEST 3: Invalid/Fabricated Token Rejection
    // -------------------------------------------------------------------------
    const wsInvalid = connectWs('fake_non_existent_token_123456');
    const closeInvalid = await waitForClose(wsInvalid);
    record(
      'Fabricated token rejected with close code 4401',
      closeInvalid.code === 4401,
      `(code: ${closeInvalid.code})`
    );

    // -------------------------------------------------------------------------
    // TEST 4: Expired Session Rejection
    // -------------------------------------------------------------------------
    const wsExpired = connectWs(fixtures.tokenExpired);
    const closeExpired = await waitForClose(wsExpired);
    record(
      'Expired session rejected with close code 4401',
      closeExpired.code === 4401,
      `(code: ${closeExpired.code})`
    );

    // -------------------------------------------------------------------------
    // TEST 5: Revoked Session Rejection
    // -------------------------------------------------------------------------
    const wsRevoked = connectWs(fixtures.tokenRevoked);
    const closeRevoked = await waitForClose(wsRevoked);
    record(
      'Revoked session (is_revoked=true) rejected with close code 4401',
      closeRevoked.code === 4401,
      `(code: ${closeRevoked.code})`
    );

    // -------------------------------------------------------------------------
    // TEST 6: Banned User Rejection
    // -------------------------------------------------------------------------
    const wsBanned = connectWs(fixtures.tokenBanned);
    const closeBanned = await waitForClose(wsBanned);
    record(
      'Banned user session rejected with close code 4401',
      closeBanned.code === 4401,
      `(code: ${closeBanned.code})`
    );

    // -------------------------------------------------------------------------
    // TEST 7: Cookie / Header Token Extraction
    // -------------------------------------------------------------------------
    const wsCookie = new WebSocket(`ws://127.0.0.1:${TEST_PORT}`, {
      headers: { cookie: `poppo_session=${fixtures.tokenValid2}` },
    });
    const authCookie = await waitForMessage(wsCookie, (m) => m.event === 'ws:authenticated');
    record(
      'Token extracted and authenticated from Cookie header',
      authCookie.data.userId === fixtures.user2Id && authCookie.data.nickname === 'B11 Bob',
      `(userId: ${authCookie.data.userId})`
    );
    wsCookie.close();

    // -------------------------------------------------------------------------
    // TEST 8: Multi-Device Connection Tracking
    // -------------------------------------------------------------------------
    console.log('\n--- Section 2: Multi-Device Tracking & Heartbeat ---');
    const roomManager = server.getRoomManager();
    const countBefore = roomManager.getUserConnectionCount(fixtures.user1Id);
    assert.strictEqual(countBefore, 1, 'User 1 should currently have 1 connection');

    // Connect second device for User 1
    const wsUser1Device2 = connectWs(fixtures.tokenValid1);
    await waitForMessage(wsUser1Device2, (m) => m.event === 'ws:authenticated');
    const countMulti = roomManager.getUserConnectionCount(fixtures.user1Id);
    record(
      'Multi-device tracking registers 2 concurrent sockets for User 1',
      countMulti === 2 && roomManager.isUserConnected(fixtures.user1Id),
      `(device count: ${countMulti})`
    );

    // Broadcast personal notification to User 1
    const p1 = waitForMessage(wsUser1, (m) => m.event === 'ws:notification');
    const p2 = waitForMessage(wsUser1Device2, (m) => m.event === 'ws:notification');
    server.pushNotification(fixtures.user1Id, 'vip_renewal', { daysLeft: 7 });
    const [n1, n2] = await Promise.all([p1, p2]);
    record(
      'Personal notification broadcast delivers to all connected devices of User 1',
      n1.data.type === 'vip_renewal' && n2.data.type === 'vip_renewal',
      `(both received type: ${n1.data.type})`
    );

    // Close Device 2 -> Device count drops back to 1
    wsUser1Device2.close();
    await new Promise((r) => setTimeout(r, 100));
    const countAfterClose = roomManager.getUserConnectionCount(fixtures.user1Id);
    record(
      'Socket disconnect decrements user multi-device count back to 1',
      countAfterClose === 1,
      `(remaining count: ${countAfterClose})`
    );

    // -------------------------------------------------------------------------
    // TEST 9: Heartbeat Ping-Pong
    // -------------------------------------------------------------------------
    const pongPromise = waitForMessage(wsUser1, (m) => m.event === 'ws:pong');
    wsUser1.send(JSON.stringify({ event: 'ws:ping', data: { pingSeq: 42 } }));
    const pongMsg = await pongPromise;
    record(
      'Heartbeat ws:ping returns ws:pong with valid ISO timestamp and echo',
      pongMsg.event === 'ws:pong' &&
      Boolean(pongMsg.data.timestamp) &&
      pongMsg.data.echo?.pingSeq === 42,
      `(timestamp: ${pongMsg.data.timestamp})`
    );

    // -------------------------------------------------------------------------
    // TEST 10: Live Room Subscription & Viewer Counts
    // -------------------------------------------------------------------------
    console.log('\n--- Section 3: Live & Party Channel Routing ---');
    const testLiveRoom = 'b11_live_room_' + Date.now();
    await pool.query(
      `INSERT INTO popolive.live_rooms (id, room_number, host_id, title, status, is_live, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, 'Prompt 1 Test Room', 'live', true, NOW(), NOW())
       ON CONFLICT (room_number) DO NOTHING`,
      [testLiveRoom, fixtures.user1Id]
    );

    // User 1 joins live room
    const vcPromise1 = waitForMessage(wsUser1, (m) => m.event === 'ws:viewer_count');
    wsUser1.send(JSON.stringify({ event: 'ws:join_live', data: { roomId: testLiveRoom } }));
    const vc1 = await vcPromise1;
    record(
      'User 1 joins live room, viewer count broadcast is 1',
      vc1.data.roomId === testLiveRoom && vc1.data.count === 1,
      `(count: ${vc1.data.count})`
    );

    // User 2 connects and joins same live room
    const wsUser2 = connectWs(fixtures.tokenValid2);
    await waitForMessage(wsUser2, (m) => m.event === 'ws:authenticated');

    const vcPromise2A = waitForMessage(wsUser1, (m) => m.event === 'ws:viewer_count' && m.data.count === 2);
    const vcPromise2B = waitForMessage(wsUser2, (m) => m.event === 'ws:viewer_count' && m.data.count === 2);
    wsUser2.send(JSON.stringify({ event: 'ws:join_live', data: { roomId: testLiveRoom } }));
    const [vc2A, vc2B] = await Promise.all([vcPromise2A, vcPromise2B]);
    record(
      'User 2 joins live room, both users receive updated viewer count = 2',
      vc2A.data.count === 2 && vc2B.data.count === 2,
      `(count: 2 received on both clients)`
    );

    // User 2 leaves live room
    const vcPromise3 = waitForMessage(wsUser1, (m) => m.event === 'ws:viewer_count' && m.data.count === 1);
    wsUser2.send(JSON.stringify({ event: 'ws:leave_live', data: { roomId: testLiveRoom } }));
    const vc3 = await vcPromise3;
    record(
      'User 2 leaves live room, viewer count decrements to 1 on User 1',
      vc3.data.count === 1,
      `(count: ${vc3.data.count})`
    );

    // -------------------------------------------------------------------------
    // TEST 11: Live Chat & Spoofed Sender Identity Overwrite
    // -------------------------------------------------------------------------
    console.log('\n--- Section 4: Chat & Security Identity Verification ---');
    // User 2 joins live room again to listen
    wsUser2.send(JSON.stringify({ event: 'ws:join_live', data: { roomId: testLiveRoom } }));
    await new Promise((r) => setTimeout(r, 50));

    const chatPromise = waitForMessage(wsUser2, (m) => m.event === 'ws:chat_message');
    // User 1 sends chat message attempting to forge senderId and senderNickname
    wsUser1.send(
      JSON.stringify({
        event: 'ws:chat_message',
        data: {
          roomId: testLiveRoom,
          messageText: 'Hello from authentic Alice',
          senderId: 'hacked_admin_spoof_id',
          senderNickname: 'Fake System Admin',
          senderRole: 'superadmin',
        },
      })
    );
    const chatMsg = await chatPromise;
    record(
      'Server strictly overrides spoofed sender fields with verified session user identity',
      chatMsg.data.senderId === fixtures.user1Id &&
      chatMsg.data.senderNickname === 'B11 Alice' &&
      chatMsg.data.senderRole === 'host' &&
      chatMsg.data.messageText === 'Hello from authentic Alice',
      `(verified senderId: ${chatMsg.data.senderId}, nickname: ${chatMsg.data.senderNickname})`
    );

    // -------------------------------------------------------------------------
    // TEST 12: Real-time Gift Alert Broadcast
    // -------------------------------------------------------------------------
    const giftPromise1 = waitForMessage(wsUser1, (m) => m.event === 'ws:gift_alert');
    const giftPromise2 = waitForMessage(wsUser2, (m) => m.event === 'ws:gift_alert');
    server.broadcastGiftAlert(
      testLiveRoom,
      { id: 'gift_super_car', name: 'Super Sports Car', coins: 5000, icon: 'car.png' },
      { id: fixtures.user2Id, nickname: 'B11 Bob', avatar: '/avatars/bob.png' },
      3500, // 70% of 5000
      '888123'
    );
    const [ga1, ga2] = await Promise.all([giftPromise1, giftPromise2]);
    record(
      'Real-time gift alert broadcast delivered to all live room subscribers',
      ga1.data.gift.name === 'Super Sports Car' &&
      ga2.data.gift.coins === 5000 &&
      ga1.data.hostShare === 3500,
      `(gift: ${ga1.data.gift.name}, hostShare: ${ga1.data.hostShare})`
    );

    // -------------------------------------------------------------------------
    // TEST 13: Party Room Channel & 9-Seat Updates
    // -------------------------------------------------------------------------
    const testPartyRoom = 'b11_party_room_' + Date.now();
    const seatInitialPromise = waitForMessage(wsUser1, (m) => m.event === 'ws:seat_update');
    wsUser1.send(JSON.stringify({ event: 'ws:join_party', data: { roomId: testPartyRoom } }));
    const initialSeats = await seatInitialPromise;
    record(
      'Joining party room receives initial 9-seat grid state',
      initialSeats.data.roomId === testPartyRoom &&
      Array.isArray(initialSeats.data.seats) &&
      initialSeats.data.seats.length === 9,
      `(seats length: ${initialSeats.data.seats.length})`
    );

    // Update seat 2 and broadcast
    const seatUpdatePromise = waitForMessage(wsUser1, (m) => m.event === 'ws:seat_update');
    const updatedSeats = roomManager.updatePartySeat(testPartyRoom, 2, {
      participantId: fixtures.user2Id,
      participantName: 'B11 Bob',
      participantAvatar: '/avatars/bob.png',
      status: 'occupied',
      isMuted: false,
    });
    server.broadcastPartySeats(testPartyRoom, updatedSeats);
    const seatUpdateMsg = await seatUpdatePromise;
    record(
      'Party seat updates broadcast correctly to room subscribers',
      seatUpdateMsg.data.seats[1].participantId === fixtures.user2Id &&
      seatUpdateMsg.data.seats[1].status === 'occupied',
      `(seat 2 occupant: ${seatUpdateMsg.data.seats[1].participantName})`
    );

    // -------------------------------------------------------------------------
    // TEST 14: DM Conversation Authorization & Typing Indicators
    // -------------------------------------------------------------------------
    console.log('\n--- Section 5: Direct Messages & System Notices ---');
    // User 1 joins DM conversation (valid member)
    wsUser1.send(JSON.stringify({ event: 'ws:join_dm', data: { convId: fixtures.convId } }));
    // User 2 joins DM conversation (valid member)
    wsUser2.send(JSON.stringify({ event: 'ws:join_dm', data: { convId: fixtures.convId } }));
    await new Promise((r) => setTimeout(r, 400));

    // Typing indicator from User 1 should reach User 2
    const typingPromise = waitForMessage(wsUser2, (m) => m.event === 'ws:typing_start');
    wsUser1.send(JSON.stringify({ event: 'ws:typing', data: { convId: fixtures.convId, isTyping: true } }));
    const typingMsg = await typingPromise;
    record(
      'DM typing indicator delivered to conversation counterpart',
      typingMsg.data.convId === fixtures.convId && typingMsg.data.userId === fixtures.user1Id,
      `(typing user: ${typingMsg.data.nickname})`
    );

    // Unauthorized user joins DM conversation -> rejected
    // Connect User 4 (HMAC token, not in conversation)
    const tokenExternal = WsAuthService.createSignedToken({
      userId: 'u_stranger_999',
      nickname: 'Intruder',
      role: 'viewer',
    });
    const wsStranger = connectWs(tokenExternal);
    await waitForMessage(wsStranger, (m) => m.event === 'ws:authenticated');
    const strangerErrPromise = waitForMessage(wsStranger, (m) => m.event === 'ws:error');
    wsStranger.send(JSON.stringify({ event: 'ws:join_dm', data: { convId: fixtures.convId } }));
    const strangerErr = await strangerErrPromise;
    record(
      'Non-participant attempting to join DM rejected with NOT_CONVERSATION_MEMBER',
      strangerErr.data.code === 'NOT_CONVERSATION_MEMBER',
      `(code: ${strangerErr.data.code})`
    );
    wsStranger.close();

    // -------------------------------------------------------------------------
    // TEST 15: Wallet Update Push (ws:wallet_update)
    // -------------------------------------------------------------------------
    const walletPromise = waitForMessage(wsUser1, (m) => m.event === 'ws:wallet_update');
    server.pushWalletUpdate(fixtures.user1Id, {
      coins: 45000,
      points: 98000,
      diamondBalance: 120,
    });
    const walletMsg = await walletPromise;
    record(
      'Real-time wallet balance push delivered to user notification channel',
      walletMsg.event === 'ws:wallet_update' &&
      walletMsg.data.wallet.coins === 45000 &&
      walletMsg.data.wallet.points === 98000,
      `(coins: ${walletMsg.data.wallet.coins}, points: ${walletMsg.data.wallet.points})`
    );

    // -------------------------------------------------------------------------
    // TEST 16: Anti-Spam Sliding Window Rate Limiting
    // -------------------------------------------------------------------------
    console.log('\n--- Section 6: Rate Limiting & Malformed Payloads ---');
    let rateLimitHit = false;
    const rateLimitPromise = waitForMessage(wsUser1, (m) => m.data?.code === 'RATE_LIMIT_EXCEEDED');

    // Burst 15 ping messages in rapid succession (rateLimitMaxEvents = 10 in 3000ms)
    for (let i = 0; i < 15; i++) {
      wsUser1.send(JSON.stringify({ event: 'ws:ping', data: { burst: i } }));
    }
    const rlMsg = await rateLimitPromise;
    record(
      'Bursting events exceeds sliding window rate limiter, returning RATE_LIMIT_EXCEEDED',
      rlMsg.data.code === 'RATE_LIMIT_EXCEEDED',
      `(code: ${rlMsg.data.code}, message: "${rlMsg.data.message}")`
    );

    // -------------------------------------------------------------------------
    // TEST 17: Malformed Payload Resilience
    // -------------------------------------------------------------------------
    // User 2 sends non-JSON text
    const malformedPromise = waitForMessage(wsUser2, (m) => m.data?.code === 'MALFORMED_PAYLOAD');
    wsUser2.send('NOT_A_VALID_JSON_STRING{{{');
    const mfMsg = await malformedPromise;
    record(
      'Malformed non-JSON payload returns MALFORMED_PAYLOAD without crashing server',
      mfMsg.data.code === 'MALFORMED_PAYLOAD',
      `(code: ${mfMsg.data.code})`
    );

    // User 2 sends JSON missing event name
    const missingEventPromise = waitForMessage(wsUser2, (m) => m.data?.code === 'MALFORMED_PAYLOAD');
    wsUser2.send(JSON.stringify({ someField: 123 }));
    const meMsg = await missingEventPromise;
    record(
      'JSON missing event name returns MALFORMED_PAYLOAD error',
      meMsg.data.code === 'MALFORMED_PAYLOAD',
      `(code: ${meMsg.data.code})`
    );

    // -------------------------------------------------------------------------
    // TEST 18: Reconnection Handling
    // -------------------------------------------------------------------------
    console.log('\n--- Section 7: Reconnection & Graceful Shutdown ---');
    wsUser1.close();
    await new Promise((r) => setTimeout(r, 100));

    // Reconnect with same valid session
    const wsUser1Reconnected = connectWs(fixtures.tokenValid1);
    const reconnectedAuth = await waitForMessage(wsUser1Reconnected, (m) => m.event === 'ws:authenticated');
    record(
      'Client reconnects with valid session and immediately authenticates',
      reconnectedAuth.data.userId === fixtures.user1Id,
      `(reconnected userId: ${reconnectedAuth.data.userId})`
    );
    wsUser1Reconnected.close();
    wsUser2.close();

    // -------------------------------------------------------------------------
    // TEST 19: Graceful Server Shutdown
    // -------------------------------------------------------------------------
    const tempWs = connectWs(fixtures.tokenValid2);
    await waitForMessage(tempWs, (m) => m.event === 'ws:authenticated');

    const serverClosePromise = server.close();
    const clientClosedByServer = await waitForClose(tempWs);
    await serverClosePromise;
    record(
      'Graceful server.close() closes active sockets with code 1001 (Going Away)',
      clientClosedByServer.code === 1001,
      `(client close code: ${clientClosedByServer.code})`
    );

    // -------------------------------------------------------------------------
    // TEST 20: Flag Discipline (USE_REAL_WEBSOCKET = false)
    // -------------------------------------------------------------------------
    console.log('\n--- Section 8: Flag Discipline ---');
    const apiDevEnv = fs.readFileSync(path.join(__dirname, 'apps/api/.env.development'), 'utf8');
    const apiProdEnv = fs.readFileSync(path.join(__dirname, 'apps/api/.env.production'), 'utf8');
    const webDevEnv = fs.readFileSync(path.join(__dirname, 'apps/web/.env.development'), 'utf8');
    const mobileConfig = fs.readFileSync(path.join(__dirname, 'apps/mobile/lib/api/api_config.dart'), 'utf8');

    const flag1 = apiDevEnv.includes('USE_REAL_WEBSOCKET=false');
    const flag2 = apiProdEnv.includes('USE_REAL_WEBSOCKET=false');
    const flag3 = webDevEnv.includes('USE_REAL_WEBSOCKET=false');
    const flag4 = mobileConfig.includes("useRealWebsocket = const bool.fromEnvironment('USE_REAL_WEBSOCKET', defaultValue: false)");

    record(
      'Flag discipline: USE_REAL_WEBSOCKET strictly OFF (false) across apps/api, apps/web, apps/mobile',
      flag1 && flag2 && flag3 && flag4,
      `(apiDev: ${flag1}, apiProd: ${flag2}, webDev: ${flag3}, mobile: ${flag4})`
    );

  } finally {
    if (server) {
      try {
        await server.close();
      } catch (_) {}
    }
    await cleanupFixtures();
    await closeDatabasePool();
    await pool.end();
  }

  console.log('\n================================================================');
  console.log(`B11 PROMPT 1 TEST RESULTS: ${passed} / ${total} PASSED`);
  console.log('================================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
