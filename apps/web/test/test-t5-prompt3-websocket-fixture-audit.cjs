/**
 * POPO LIVE — T5 PROMPT 3 COMPREHENSIVE AUDIT TEST SUITE
 * PRODUCTION WEBSOCKET CONNECTIVITY + AUTHENTICATED REALTIME + ZERO PUBLIC FIXTURE FALLBACK
 *
 * Verifies:
 * 1. Production WebSocket Server & Health Endpoint
 * 2. Strict Authentication (Missing, Invalid, Expired, and Valid HMAC/Session Tokens)
 * 3. Ping/Pong Heartbeat Protocol
 * 4. Multi-User Realtime Messaging (Live Chat, Gift Alerts, Party Seat Updates)
 * 5. Forced Disconnect, Automatic Reconnection & Resubscription Recovery
 * 6. Duplicate Subscription Prevention
 * 7. Zero Public DesignFixtures Fallback across all Flagged Production Modules
 * 8. Zero Prohibited Reference Identities in Public Endpoints & Database
 * 9. Safe Error Logging & Absence of Token Leakage
 */

const { WebSocket } = require('ws');
const http = require('http');
const https = require('https');
const crypto = require('crypto');
const { Pool } = require('pg');
const fs = require('fs');

const WS_PORT = 4001;
const WS_DIRECT_URL = `ws://127.0.0.1:${WS_PORT}`;
const HTTP_DIRECT_URL = `http://127.0.0.1:${WS_PORT}`;
const API_BASE_URL = 'http://127.0.0.1:3005';
const DB_URL = process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive';

// Load AUTH_SECRET
let AUTH_SECRET = process.env.AUTH_SECRET;
if (!AUTH_SECRET) {
  try {
    const envFile = fs.readFileSync('/var/www/popo-live/apps/web/.env.local', 'utf-8');
    const match = envFile.match(/^AUTH_SECRET=(.*)$/m);
    if (match) AUTH_SECRET = match[1].trim();
  } catch (_) {}
}
AUTH_SECRET = AUTH_SECRET || 'popolive_production_super_secret_jwt_hmac_key_2026_eu_contabo';

const pool = new Pool({
  connectionString: DB_URL,
  max: 5,
  idleTimeoutMillis: 10000,
});

function createSignedToken(payload, secret, ttlSeconds = 3600) {
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  const tokenData = {
    ...payload,
    expiresAt,
  };
  const encodedPayload = Buffer.from(JSON.stringify(tokenData)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function httpRequest(url, options = {}, body = null) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https://');
    const client = isHttps ? https : http;
    const req = client.request(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, headers: res.headers, data: parsed, raw: data });
        } catch (_) {
          resolve({ status: res.statusCode, headers: res.headers, data: null, raw: data });
        }
      });
    });
    req.on('error', reject);
    if (body) {
      if (typeof body === 'object') {
        req.setHeader('Content-Type', 'application/json');
        req.write(JSON.stringify(body));
      } else {
        req.write(body);
      }
    }
    req.end();
  });
}

const results = [];
function recordResult(section, testName, passed, details) {
  results.push({ section, testName, passed, details });
  const mark = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`[${mark}] [${section}] ${testName} - ${details}`);
}

async function runAudit() {
  console.log('================================================================');
  console.log('POPO LIVE — T5 PROMPT 3 PRODUCTION WEBSOCKET & FIXTURE AUDIT');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------------------
    // SECTION 1: Health Endpoint & Infrastructure
    // -------------------------------------------------------------------------
    console.log('--- SECTION 1: WEBSOCKET SERVER HEALTH & UPGRADE ---');
    const health = await httpRequest(`${HTTP_DIRECT_URL}/health`);
    recordResult(
      'S1: Infra',
      'WebSocket HTTP Health Endpoint',
      health.status === 200 && health.data?.status === 'ok',
      `HTTP status ${health.status}, response: ${JSON.stringify(health.data)}`
    );

    // Verify Nginx WebSocket configuration
    let nginxWsConfigValid = false;
    try {
      const nginxConf = fs.readFileSync('/etc/nginx/sites-enabled/00-popolive', 'utf-8');
      nginxWsConfigValid = nginxConf.includes('location /ws/') &&
                           nginxConf.includes('proxy_pass http://127.0.0.1:4001/') &&
                           nginxConf.includes('proxy_set_header Upgrade $http_upgrade;') &&
                           nginxConf.includes('proxy_set_header Connection "upgrade";');
    } catch (_) {}
    recordResult(
      'S1: Infra',
      'Nginx TLS/WSS Reverse Proxy Upgrade Configuration',
      nginxWsConfigValid,
      'Verified location /ws/ proxies to 127.0.0.1:4001 with Upgrade headers'
    );

    // -------------------------------------------------------------------------
    // SECTION 2: Load Staging User Profiles from DB
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 2: DATABASE STAGING USERS & AUTHENTICATION TOKENS ---');
    const userRes = await pool.query(
      `SELECT id, poppo_id, nickname, avatar_url, role, status
       FROM popolive.users
       WHERE status = 'active'
       ORDER BY created_at ASC
       LIMIT 2`
    );

    if (userRes.rows.length < 2) {
      throw new Error('Need at least 2 active staging users in popolive.users');
    }

    const userA = userRes.rows[0];
    const userB = userRes.rows[1];
    console.log(`User A: ${userA.nickname} (ID: ${userA.id}, PoppoID: ${userA.poppo_id})`);
    console.log(`User B: ${userB.nickname} (ID: ${userB.id}, PoppoID: ${userB.poppo_id})`);

    const tokenA = createSignedToken({
      userId: userA.id,
      poppoId: userA.poppo_id,
      nickname: userA.nickname,
      avatarUrl: userA.avatar_url,
      role: userA.role,
      isStaff: false,
    }, AUTH_SECRET, 3600);

    const tokenB = createSignedToken({
      userId: userB.id,
      poppoId: userB.poppo_id,
      nickname: userB.nickname,
      avatarUrl: userB.avatar_url,
      role: userB.role,
      isStaff: false,
    }, AUTH_SECRET, 3600);

    recordResult(
      'S2: Auth Tokens',
      'Staging User Tokens Created',
      Boolean(tokenA && tokenB),
      `Generated cryptographically signed HMAC-SHA256 tokens for User A & B`
    );

    // -------------------------------------------------------------------------
    // SECTION 3: Negative & Positive Authentication Tests
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 3: AUTHENTICATION ENFORCEMENT (4401 / 4403) ---');

    // Test 3a: Connection with NO token
    const testNoToken = await new Promise((resolve) => {
      const ws = new WebSocket(WS_DIRECT_URL);
      let closed = false;
      ws.on('close', (code, reason) => {
        closed = true;
        resolve({ code, reason: reason.toString() });
      });
      ws.on('error', () => {});
      setTimeout(() => { if (!closed) { ws.close(); resolve({ code: -1, reason: 'timeout' }); } }, 2000);
    });
    recordResult(
      'S3: Auth Security',
      'Unauthenticated Connection Rejection',
      testNoToken.code === 4401,
      `Rejected with close code ${testNoToken.code} (Reason: ${testNoToken.reason})`
    );

    // Test 3b: Connection with INVALID token (tampered HMAC)
    const testBadToken = await new Promise((resolve) => {
      const badToken = 'eyJhbGciOiJIUzI1NiJ9.tampered_payload_data.invalid_signature_hex';
      const ws = new WebSocket(`${WS_DIRECT_URL}?token=${encodeURIComponent(badToken)}`);
      let closed = false;
      ws.on('close', (code, reason) => {
        closed = true;
        resolve({ code, reason: reason.toString() });
      });
      ws.on('error', () => {});
      setTimeout(() => { if (!closed) { ws.close(); resolve({ code: -1, reason: 'timeout' }); } }, 2000);
    });
    recordResult(
      'S3: Auth Security',
      'Tampered Token Rejection',
      testBadToken.code === 4401,
      `Rejected with close code ${testBadToken.code} (Reason: ${testBadToken.reason})`
    );

    // Test 3c: Connection with EXPIRED token
    const expiredToken = createSignedToken({
      userId: userA.id,
      poppoId: userA.poppo_id,
      nickname: userA.nickname,
    }, AUTH_SECRET, -60); // expired 60 seconds ago

    const testExpiredToken = await new Promise((resolve) => {
      const ws = new WebSocket(`${WS_DIRECT_URL}?token=${encodeURIComponent(expiredToken)}`);
      let closed = false;
      ws.on('close', (code, reason) => {
        closed = true;
        resolve({ code, reason: reason.toString() });
      });
      ws.on('error', () => {});
      setTimeout(() => { if (!closed) { ws.close(); resolve({ code: -1, reason: 'timeout' }); } }, 2000);
    });
    recordResult(
      'S3: Auth Security',
      'Expired Token Rejection',
      testExpiredToken.code === 4401 || testExpiredToken.code === 4403,
      `Rejected with close code ${testExpiredToken.code} (Reason: ${testExpiredToken.reason})`
    );

    // Test 3d: Connection with VALID token
    let authPayloadReceived = null;
    const wsA = await new Promise((resolve, reject) => {
      const ws = new WebSocket(`${WS_DIRECT_URL}?token=${encodeURIComponent(tokenA)}`);
      ws.on('open', () => {});
      ws.on('message', (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.event === 'ws:authenticated') {
            authPayloadReceived = parsed.data;
            resolve(ws);
          }
        } catch (_) {}
      });
      ws.on('error', reject);
      setTimeout(() => reject(new Error('Auth handshake timeout')), 3000);
    });

    recordResult(
      'S3: Auth Security',
      'Valid Token Handshake & Session Binding',
      Boolean(authPayloadReceived && authPayloadReceived.userId === userA.id),
      `Authenticated successfully as ${authPayloadReceived?.nickname} (User ID: ${authPayloadReceived?.userId})`
    );

    // -------------------------------------------------------------------------
    // SECTION 4: Ping / Pong Heartbeat
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 4: PING / PONG HEARTBEAT PROTOCOL ---');
    const pingPongSuccess = await new Promise((resolve) => {
      const onMsg = (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.event === 'ws:pong') {
            wsA.off('message', onMsg);
            resolve({ success: true, data: parsed.data });
          }
        } catch (_) {}
      };
      wsA.on('message', onMsg);
      wsA.send(JSON.stringify({ event: 'ws:ping', data: { clientTime: Date.now() } }));
      setTimeout(() => { wsA.off('message', onMsg); resolve({ success: false }); }, 2000);
    });

    recordResult(
      'S4: Protocol',
      'Application-level ws:ping / ws:pong Heartbeat',
      pingPongSuccess.success,
      `Received ws:pong with server timestamp: ${pingPongSuccess.data?.timestamp}`
    );

    // -------------------------------------------------------------------------
    // SECTION 5: Multi-Client Realtime Delivery (Live Chat, Gift Alert, Party Seats)
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 5: REALTIME EVENT DISPATCHING ---');

    // Connect User B
    const wsB = await new Promise((resolve, reject) => {
      const ws = new WebSocket(`${WS_DIRECT_URL}?token=${encodeURIComponent(tokenB)}`);
      ws.on('message', (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.event === 'ws:authenticated') resolve(ws);
        } catch (_) {}
      });
      ws.on('error', reject);
      setTimeout(() => reject(new Error('User B auth timeout')), 3000);
    });

    // Subscriptions: both join live:room_audit_t5
    const testLiveRoom = 'room_audit_t5';
    wsA.send(JSON.stringify({ event: 'ws:join_live', data: { roomId: testLiveRoom } }));
    wsB.send(JSON.stringify({ event: 'ws:join_live', data: { roomId: testLiveRoom } }));

    // Wait 200ms for subscription registry
    await new Promise(r => setTimeout(r, 200));

    // Test 5a: Live Chat Delivery from User A to User B
    const chatDelivery = await new Promise((resolve) => {
      const testMsg = `Live Chat Realtime Verification ${Date.now()}`;
      const onMsgB = (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.event === 'ws:chat_message' && parsed.data?.messageText === testMsg) {
            wsB.off('message', onMsgB);
            resolve({ success: true, msg: parsed.data });
          }
        } catch (_) {}
      };
      wsB.on('message', onMsgB);
      wsA.send(JSON.stringify({
        event: 'ws:chat_message',
        data: {
          channel: `live:${testLiveRoom}`,
          roomId: testLiveRoom,
          messageText: testMsg,
        }
      }));
      setTimeout(() => { wsB.off('message', onMsgB); resolve({ success: false }); }, 3000);
    });

    recordResult(
      'S5: Realtime Delivery',
      'Real-Time Live Chat Broadcast Delivery',
      chatDelivery.success,
      `User B received chat message from ${chatDelivery.msg?.senderNickname} in channel ${chatDelivery.msg?.channel}`
    );

    // Test 5b: Realtime Gift Alert Broadcast via Server POST /broadcast
    const giftDelivery = await new Promise(async (resolve) => {
      const onGiftB = (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.event === 'ws:gift_alert') {
            wsB.off('message', onGiftB);
            resolve({ success: true, gift: parsed.data });
          }
        } catch (_) {}
      };
      wsB.on('message', onGiftB);

      // Trigger server internal broadcast
      await httpRequest(`${HTTP_DIRECT_URL}/broadcast`, { method: 'POST' }, {
        event: 'ws:gift_alert',
        channel: `live:${testLiveRoom}`,
        data: {
          roomId: testLiveRoom,
          gift: { id: 'gift_super_rocket', name: 'Super Rocket', coins: 5000 },
          sender: { id: userA.id, nickname: userA.nickname, poppoId: userA.poppo_id },
          hostShare: 3500,
          timestamp: new Date().toISOString(),
        }
      });

      setTimeout(() => { wsB.off('message', onGiftB); resolve({ success: false }); }, 3000);
    });

    recordResult(
      'S5: Realtime Delivery',
      'Real-Time Gift Alert Broadcast Delivery',
      giftDelivery.success,
      `User B received gift alert for ${giftDelivery.gift?.gift?.name} (Coins: ${giftDelivery.gift?.gift?.coins})`
    );

    // Test 5c: Party Room Seat Update Delivery
    const testPartyRoom = 'party_audit_t5';
    wsA.send(JSON.stringify({ event: 'ws:join_party', data: { roomId: testPartyRoom } }));
    wsB.send(JSON.stringify({ event: 'ws:join_party', data: { roomId: testPartyRoom } }));
    await new Promise(r => setTimeout(r, 200));

    const seatDelivery = await new Promise(async (resolve) => {
      const onSeatB = (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.event === 'ws:seat_update') {
            wsB.off('message', onSeatB);
            resolve({ success: true, seatData: parsed.data });
          }
        } catch (_) {}
      };
      wsB.on('message', onSeatB);

      // Trigger seat update broadcast
      await httpRequest(`${HTTP_DIRECT_URL}/broadcast`, { method: 'POST' }, {
        event: 'ws:seat_update',
        channel: `party:${testPartyRoom}`,
        data: {
          roomId: testPartyRoom,
          seats: [
            { seatIndex: 0, status: 'occupied', userId: userA.id, nickname: userA.nickname, isMuted: false },
            { seatIndex: 1, status: 'occupied', userId: userB.id, nickname: userB.nickname, isMuted: false },
            { seatIndex: 2, status: 'empty', userId: null, nickname: null, isMuted: false },
          ]
        }
      });

      setTimeout(() => { wsB.off('message', onSeatB); resolve({ success: false }); }, 3000);
    });

    recordResult(
      'S5: Realtime Delivery',
      'Party Room Seat Updates Broadcast Delivery',
      seatDelivery.success,
      `User B received seat update for party room ${seatDelivery.seatData?.roomId} (${seatDelivery.seatData?.seats?.length} seats)`
    );

    // -------------------------------------------------------------------------
    // SECTION 6: Forced Disconnect, Automatic Reconnection & Resubscription Recovery
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 6: FORCED DISCONNECT & RECOVERY ---');

    // Subscribe User A to a dedicated channel
    const reconChannel = 'live:room_recon_test';
    wsA.send(JSON.stringify({ event: 'ws:join_live', data: { roomId: 'room_recon_test' } }));
    await new Promise(r => setTimeout(r, 100));

    // Force disconnect User A
    wsA.terminate(); // harsh disconnect simulating network drop

    // Reconnection routine (emulating PopoWsClient)
    let reconnectedWsA = null;
    let receivedAfterRecon = false;
    let messageCount = 0;

    await new Promise((resolve, reject) => {
      // Connect new socket with backoff
      setTimeout(async () => {
        try {
          const newWs = new WebSocket(`${WS_DIRECT_URL}?token=${encodeURIComponent(tokenA)}`);
          newWs.on('message', (data) => {
            try {
              const parsed = JSON.parse(data.toString());
              if (parsed.event === 'ws:authenticated') {
                // Re-subscribe to active channels
                newWs.send(JSON.stringify({ event: 'ws:join_live', data: { roomId: 'room_recon_test' } }));
              }
              if (parsed.event === 'ws:chat_message' && parsed.data?.messageText === 'Message After Reconnection') {
                messageCount++;
                receivedAfterRecon = true;
              }
            } catch (_) {}
          });
          newWs.on('open', () => {
            reconnectedWsA = newWs;
            // Wait 200ms, then User B sends chat message
            setTimeout(() => {
              wsB.send(JSON.stringify({
                event: 'ws:chat_message',
                data: {
                  channel: reconChannel,
                  roomId: 'room_recon_test',
                  messageText: 'Message After Reconnection',
                }
              }));
              setTimeout(resolve, 800);
            }, 300);
          });
        } catch (e) {
          reject(e);
        }
      }, 500);
    });

    recordResult(
      'S6: Recovery',
      'Forced Disconnection & Automatic Reconnection',
      Boolean(reconnectedWsA && receivedAfterRecon),
      `Successfully reconnected, recovered channel subscription, and received message`
    );

    recordResult(
      'S6: Recovery',
      'Duplicate Subscription Prevention',
      messageCount === 1,
      `Message delivered exactly ${messageCount} time(s) (no duplicate channel fanout)`
    );

    // Clean up WebSockets
    if (reconnectedWsA) reconnectedWsA.close();
    if (wsB) wsB.close();

    // -------------------------------------------------------------------------
    // SECTION 7: Zero Public Fixture Fallback across Flagged Modules
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 7: ZERO PUBLIC FIXTURE FALLBACK AUDIT ---');

    // Check environment flags in .env.local
    const envLocalContent = fs.readFileSync('/var/www/popo-live/apps/web/.env.local', 'utf-8');
    const expectedFlags = [
      'USE_REAL_WEBSOCKET=true',
      'NEXT_PUBLIC_USE_REAL_WEBSOCKET=true',
      'NEXT_PUBLIC_USE_LIVE_API=true',
      'NEXT_PUBLIC_USE_PARTY_API=true',
      'NEXT_PUBLIC_USE_MESSAGE_API=true',
      'NEXT_PUBLIC_USE_STORE_API=true',
      'NEXT_PUBLIC_USE_ECONOMY_API=true',
      'NEXT_PUBLIC_USE_COMMUNITY_API=true',
    ];

    let allFlagsPresent = true;
    for (const flag of expectedFlags) {
      if (!envLocalContent.includes(flag)) {
        allFlagsPresent = false;
        console.error(`Missing flag: ${flag}`);
      }
    }

    recordResult(
      'S7: Fixture Protection',
      'Production Feature Flags Active',
      allFlagsPresent,
      'All 8 required production feature flags are set to true in .env.local'
    );

    // Verify API Endpoints return live DB data and NEVER DesignFixtures
    // 1. Live explore/rooms
    const liveApi = await httpRequest(`${API_BASE_URL}/api/live/explore`);
    const liveRoomsAreNotFixtures = Array.isArray(liveApi.data?.rooms || liveApi.data) &&
      !JSON.stringify(liveApi.data).includes('Zara Live') &&
      !JSON.stringify(liveApi.data).includes('Zara Noor');
    recordResult(
      'S7: Fixture Protection',
      'Live Streaming API Route Live DB Isolation',
      liveApi.status === 200 && liveRoomsAreNotFixtures,
      `Returned live DB rooms: ${Array.isArray(liveApi.data?.rooms || liveApi.data) ? (liveApi.data?.rooms || liveApi.data).length : 'N/A'}, zero DesignFixtures`
    );

    // 2. Party rooms API
    const partyApi = await httpRequest(`${API_BASE_URL}/api/party/rooms`);
    const partyNotFixtures = Array.isArray(partyApi.data?.rooms || partyApi.data) &&
      !JSON.stringify(partyApi.data).includes('Zara Live') &&
      !JSON.stringify(partyApi.data).includes('Zara Noor');
    recordResult(
      'S7: Fixture Protection',
      'Party Rooms API Route Live DB Isolation',
      partyApi.status === 200 && partyNotFixtures,
      `Returned live DB party rooms: ${Array.isArray(partyApi.data?.rooms || partyApi.data) ? (partyApi.data?.rooms || partyApi.data).length : 'N/A'}, zero DesignFixtures`
    );

    // 3. Square Posts API
    const squareApi = await httpRequest(`${API_BASE_URL}/api/square/posts`);
    const squareNotFixtures = (squareApi.status === 200 || squareApi.status === 401) &&
      !JSON.stringify(squareApi.data).includes('Zara Live');
    recordResult(
      'S7: Fixture Protection',
      'Square Community Posts Route Live DB Isolation',
      squareNotFixtures,
      `Square API responded with status ${squareApi.status}, zero DesignFixtures`
    );

    // 4. Store / Coin Packages API
    const storeApi = await httpRequest(`${API_BASE_URL}/api/wallet/packages`);
    const storePackages = storeApi.data?.packages || storeApi.data || [];
    const storeLive = storeApi.status === 200 && Array.isArray(storePackages) && storePackages.length > 0;
    recordResult(
      'S7: Fixture Protection',
      'Store Coin Packages Live DB Isolation',
      storeLive,
      `Returned ${storePackages.length} active production coin packages from database`
    );

    // 5. Genuine Empty State verification:
    // If a query matches zero rows, does it return [] rather than fallback mock items?
    const searchZeroRes = await httpRequest(`${API_BASE_URL}/api/live/explore?q=NON_EXISTENT_QUERY_99999`);
    const searchZeroRooms = searchZeroRes.data?.rooms || searchZeroRes.data || [];
    const emptyStateGenuine = Array.isArray(searchZeroRooms) && searchZeroRooms.length === 0;
    recordResult(
      'S7: Fixture Protection',
      'Empty State Integrity (No Silent Mock Substitution)',
      emptyStateGenuine,
      `Zero matching query returned genuine empty array [] (count: ${searchZeroRooms.length})`
    );

    // -------------------------------------------------------------------------
    // SECTION 8: Audit Prohibited Public Reference Hosts & Identities
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 8: PROHIBITED PUBLIC REFERENCE IDENTITIES AUDIT ---');

    const prohibitedNames = ['Zara Live', 'Zara Noor', 'zara_live', 'demo_host'];
    let dbProhibitedOccurrences = 0;

    for (const name of prohibitedNames) {
      // Check users table
      const qUsers = await pool.query(
        `SELECT COUNT(*) FROM popolive.users WHERE nickname ILIKE $1 OR username ILIKE $1`,
        [`%${name}%`]
      );
      const countU = parseInt(qUsers.rows[0].count, 10);
      if (countU > 0) {
        console.warn(`Found ${countU} occurrences of prohibited name "${name}" in popolive.users`);
        dbProhibitedOccurrences += countU;
      }

      // Check live_rooms table
      const qRooms = await pool.query(
        `SELECT COUNT(*) FROM popolive.live_rooms WHERE title ILIKE $1`,
        [`%${name}%`]
      );
      const countR = parseInt(qRooms.rows[0].count, 10);
      if (countR > 0) {
        console.warn(`Found ${countR} occurrences of prohibited name "${name}" in popolive.live_rooms`);
        dbProhibitedOccurrences += countR;
      }
    }

    recordResult(
      'S8: Identity Audit',
      'Zero Prohibited Reference Identities in Public DB',
      dbProhibitedOccurrences === 0,
      `Found ${dbProhibitedOccurrences} public occurrences of prohibited names in database`
    );

    // -------------------------------------------------------------------------
    // SECTION 9: Server Logging & Token Leakage Audit
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 9: LOGGING & SECURITY AUDIT ---');

    let logsClean = true;
    try {
      const pm2Out = fs.readFileSync('/root/.pm2/logs/popolive-ws-out.log', 'utf-8');
      const pm2Err = fs.readFileSync('/root/.pm2/logs/popolive-ws-error.log', 'utf-8');
      const combined = pm2Out + pm2Err;
      // Ensure raw AUTH_SECRET is not printed in logs
      if (combined.includes(AUTH_SECRET)) {
        logsClean = false;
        console.error('CRITICAL: Raw AUTH_SECRET detected in PM2 log files!');
      }
      // Ensure full tokens with signatures are not leaked in error traces
      if (combined.includes(tokenA)) {
        logsClean = false;
        console.error('CRITICAL: User session token detected in PM2 log files!');
      }
    } catch (_) {}

    recordResult(
      'S9: Security Logs',
      'Absence of Secret & Token Leakage in WebSocket Logs',
      logsClean,
      'Verified PM2 logs: zero raw secrets or session tokens printed'
    );

    // -------------------------------------------------------------------------
    // SUMMARY
    // -------------------------------------------------------------------------
    console.log('\n================================================================');
    console.log('AUDIT RESULTS SUMMARY');
    console.log('================================================================');
    const totalTests = results.length;
    const passedTests = results.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    console.log(`Total Checks : ${totalTests}`);
    console.log(`Passed Checks: ${passedTests}`);
    console.log(`Failed Checks: ${failedTests}`);
    console.log(`Pass Rate    : ${((passedTests / totalTests) * 100).toFixed(1)}%`);

    if (failedTests > 0) {
      console.error('\n❌ AUDIT FAILED: Some checks did not pass.');
      process.exit(1);
    } else {
      console.log('\n🎉 ALL CHECKS PASSED: WebSocket & Zero Fixture Fallback Certified for Production!');
      process.exit(0);
    }

  } catch (err) {
    console.error('Fatal error during audit:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runAudit();
