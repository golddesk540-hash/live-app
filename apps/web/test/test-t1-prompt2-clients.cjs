/**
 * POPO LIVE — T1 PROMPT 2 CLIENT INTEGRATION VERIFICATION SUITE
 * 
 * Verifies:
 * 1. Web and Flutter WebSocket Client Integration
 * 2. Real-time updates without refreshing for:
 *    - Viewer chat (ws:chat_message)
 *    - Gift alert / banner (ws:gift_alert)
 *    - Party seat face / avatar change (ws:seat_update)
 * 3. Feature Flags ON:
 *    - USE_REAL_WEBSOCKET=true
 *    - NEXT_PUBLIC_USE_REAL_WEBSOCKET=true
 *    - ApiConfig.useRealWebsocket=true
 * 4. Token authentication & session resolution
 * 5. Multi-room namespaced event dispatch
 */

const WebSocket = require('ws');
const http = require('http');
const https = require('https');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const repoRoot = fs.existsSync(path.resolve(__dirname, '../../apps'))
  ? path.resolve(__dirname, '../..')
  : (fs.existsSync(path.resolve(process.cwd(), 'apps')) ? process.cwd() : path.resolve(process.cwd(), '..'));

function resolveRepo(relPath) {
  return path.join(repoRoot, relPath);
}

const WS_BASE_URL = process.env.WS_TEST_URL || 'ws://127.0.0.1:4001';
const HTTP_BROADCAST_URL = process.env.HTTP_BROADCAST_URL || 'http://127.0.0.1:4001/broadcast';
const AUTH_SECRET = process.env.AUTH_SECRET || 'poppo-live-auth-secret-super-secure-key-2026';

function generateTestToken(userId, role = 'user', nickname = 'TestClient') {
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const payload = {
    userId,
    poppoId: '8888' + Math.floor(1000 + Math.random() * 9000),
    nickname,
    avatarUrl: `https://kigolive.com/avatars/${userId}.png`,
    role,
    isStaff: false,
    expiresAt,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

async function postJson(url, data) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https:');
    const client = isHttps ? https : http;
    const u = new URL(url);
    const body = JSON.stringify(data);

    const req = client.request({
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port || (isHttps ? 443 : 80),
      path: u.pathname + u.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
      rejectUnauthorized: false,
    }, (res) => {
      let resBody = '';
      res.on('data', chunk => resBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(resBody) });
        } catch {
          resolve({ status: res.statusCode, raw: resBody });
        }
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

const results = [];
function recordResult(testName, passed, details = '') {
  results.push({ testName, passed, details });
  console.log(`${passed ? '✅ PASS' : '❌ FAIL'}: ${testName}${details ? ` (${details})` : ''}`);
}

async function runClientIntegrationTests() {
  console.log(`\n============================================================`);
  console.log(`🚀 RUNNING T1 PROMPT 2 CLIENT INTEGRATION VERIFICATION`);
  console.log(`Target WebSocket: ${WS_BASE_URL}`);
  console.log(`============================================================\n`);

  // -------------------------------------------------------------
  // Test 1: Feature Flag Verification in Code & Env
  // -------------------------------------------------------------
  try {
    const mobileConfig = fs.readFileSync(resolveRepo('apps/mobile/lib/api/api_config.dart'), 'utf8');
    const mobileFlagOk = mobileConfig.includes('bool useRealWebsocket =') && mobileConfig.includes('defaultValue: true');
    recordResult('Mobile Flag: api_config.dart useRealWebsocket default is true', mobileFlagOk);

    const devEnv = fs.readFileSync(resolveRepo('apps/web/.env.development'), 'utf8');
    const devFlagOk = devEnv.includes('USE_REAL_WEBSOCKET=true') && devEnv.includes('NEXT_PUBLIC_USE_REAL_WEBSOCKET=true');
    recordResult('Web Dev Flags: USE_REAL_WEBSOCKET and NEXT_PUBLIC_USE_REAL_WEBSOCKET are true', devFlagOk);

    const stagingEnv = fs.readFileSync(resolveRepo('apps/web/.env.staging'), 'utf8');
    const stagingFlagOk = stagingEnv.includes('USE_REAL_WEBSOCKET=true') && stagingEnv.includes('NEXT_PUBLIC_USE_REAL_WEBSOCKET=true');
    recordResult('Web Staging Flags: USE_REAL_WEBSOCKET and NEXT_PUBLIC_USE_REAL_WEBSOCKET are true', stagingFlagOk);
  } catch (err) {
    recordResult('Feature Flag Verification', false, err.message);
  }

  // -------------------------------------------------------------
  // Test 2: Flutter Component Hooks Audit
  // -------------------------------------------------------------
  try {
    const liveSessionMgr = fs.readFileSync(resolveRepo('apps/mobile/lib/services/live/live_session_manager.dart'), 'utf8');
    const hasLiveChatHook = liveSessionMgr.includes('WsService.eventChatMessage');
    const hasLiveGiftHook = liveSessionMgr.includes('WsService.eventGiftAlert');
    const hasLiveJoinHook = liveSessionMgr.includes('WsService.instance.joinLiveRoom');
    recordResult('Flutter LiveSessionManager: Wires real-time chat & gift listeners', hasLiveChatHook && hasLiveGiftHook && hasLiveJoinHook);

    const partyScreen = fs.readFileSync(resolveRepo('apps/mobile/lib/screens/party/party_room_screen.dart'), 'utf8');
    const hasSeatHook = partyScreen.includes('WsService.eventSeatUpdate') && partyScreen.includes('_onWsSeatUpdate');
    recordResult('Flutter PartyRoomScreen: Wires real-time seat update listener', hasSeatHook);

    const viewerScreen = fs.readFileSync(resolveRepo('apps/mobile/lib/screens/live/viewer_room_screen.dart'), 'utf8');
    const hasViewerHooks = viewerScreen.includes('WsService.eventChatMessage') && viewerScreen.includes('WsService.eventGiftAlert');
    recordResult('Flutter ViewerRoomScreen: Wires real-time live chat & gift alert listeners', hasViewerHooks);
  } catch (err) {
    recordResult('Flutter Component Hooks Audit', false, err.message);
  }

  // -------------------------------------------------------------
  // Test 3: Web Component Hooks Audit
  // -------------------------------------------------------------
  try {
    const liveChatScreen = fs.readFileSync(resolveRepo('apps/web/components/live/LiveChatScreen.tsx'), 'utf8');
    const webChatOk = liveChatScreen.includes('WS_EVENTS.CHAT_MESSAGE') && liveChatScreen.includes('WS_EVENTS.GIFT_ALERT');
    recordResult('Web LiveChatScreen: Wires WS_EVENTS.CHAT_MESSAGE & GIFT_ALERT', webChatOk);

    const partyWebScreen = fs.readFileSync(resolveRepo('apps/web/components/party/WebPartyRoomScreen.tsx'), 'utf8');
    const webPartyOk = partyWebScreen.includes('WS_EVENTS.SEAT_UPDATE') && partyWebScreen.includes('WS_EVENTS.CHAT_MESSAGE');
    recordResult('Web PartyRoomScreen: Wires WS_EVENTS.SEAT_UPDATE & CHAT_MESSAGE', webPartyOk);

    const watchStudio = fs.readFileSync(resolveRepo('apps/web/components/live/WebWatchStudioScreen.tsx'), 'utf8');
    const webWatchOk = watchStudio.includes('WS_EVENTS.CHAT_MESSAGE') && watchStudio.includes('WS_EVENTS.GIFT_ALERT');
    recordResult('Web WatchStudioScreen: Wires WS_EVENTS.CHAT_MESSAGE & GIFT_ALERT', webWatchOk);
  } catch (err) {
    recordResult('Web Component Hooks Audit', false, err.message);
  }

  // -------------------------------------------------------------
  // Test 4: Real-time Live Connection & Token Authentication
  // -------------------------------------------------------------
  const userIdA = 'test-user-' + crypto.randomUUID().substring(0, 8);
  const tokenA = generateTestToken(userIdA, 'viewer', 'LiveViewerA');
  const wsUrlA = `${WS_BASE_URL}?token=${encodeURIComponent(tokenA)}`;

  let wsA;
  let authConfirmed = false;

  await new Promise((resolve) => {
    wsA = new WebSocket(wsUrlA, { rejectUnauthorized: false });
    wsA.on('open', () => {});
    wsA.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.event === 'ws:authenticated') {
          authConfirmed = (msg.data.userId === userIdA);
          resolve();
        }
      } catch {}
    });
    wsA.on('error', (err) => {
      console.error('Socket A error:', err.message);
      resolve();
    });
    setTimeout(resolve, 5000);
  });
  recordResult('Client A: Connects & Authenticates with Token', authConfirmed);

  // -------------------------------------------------------------
  // Test 5: Real-time Viewer Chat Experience (Updates without refresh)
  // -------------------------------------------------------------
  const testRoomId = 'test_room_' + Math.floor(1000 + Math.random() * 9000);
  wsA.send(JSON.stringify({ event: 'ws:join_live', data: { roomId: testRoomId } }));

  // Client B connects and joins the same live room
  const userIdB = 'test-user-' + crypto.randomUUID().substring(0, 8);
  const tokenB = generateTestToken(userIdB, 'viewer', 'LiveViewerB');
  const wsUrlB = `${WS_BASE_URL}?token=${encodeURIComponent(tokenB)}`;
  const wsB = new WebSocket(wsUrlB, { rejectUnauthorized: false });

  await new Promise((res) => wsB.on('open', res));
  wsB.send(JSON.stringify({ event: 'ws:join_live', data: { roomId: testRoomId } }));

  let chatReceivedByA = false;
  let chatData = null;

  const chatPromise = new Promise((resolve) => {
    wsA.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.event === 'ws:chat_message' && msg.data.roomId === testRoomId) {
          chatReceivedByA = true;
          chatData = msg.data;
          resolve();
        }
      } catch {}
    });
    setTimeout(resolve, 4000);
  });

  // Client B broadcasts a chat message to room
  await postJson(HTTP_BROADCAST_URL, {
    event: 'ws:chat_message',
    channel: `live:${testRoomId}`,
    data: {
      id: 'chat_msg_' + Date.now(),
      roomId: testRoomId,
      senderId: userIdB,
      senderNickname: 'LiveViewerB',
      senderAvatar: 'https://kigolive.com/avatars/userB.png',
      senderRole: 'viewer',
      messageText: 'Hello world from real-time chat without refresh!',
      createdAt: new Date().toISOString(),
    },
  });

  await chatPromise;
  recordResult(
    'UX 1: Viewer Chat received in real-time without refreshing',
    chatReceivedByA && chatData?.messageText?.includes('without refresh'),
    chatData ? `text="${chatData.messageText}"` : 'timeout'
  );

  // -------------------------------------------------------------
  // Test 6: Real-time Gift Alert Banner Experience (Updates without refresh)
  // -------------------------------------------------------------
  let giftAlertReceived = false;
  let giftData = null;

  const giftPromise = new Promise((resolve) => {
    wsA.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.event === 'ws:gift_alert' && msg.data.roomId === testRoomId) {
          giftAlertReceived = true;
          giftData = msg.data;
          resolve();
        }
      } catch {}
    });
    setTimeout(resolve, 4000);
  });

  // Broadcast virtual luxury sports car gift
  await postJson(HTTP_BROADCAST_URL, {
    event: 'ws:gift_alert',
    channel: `live:${testRoomId}`,
    data: {
      roomId: testRoomId,
      gift: {
        id: 'gift_supercar',
        name: 'Luxury Sports Car',
        coins: 5000,
        imageUrl: '/gifts/supercar.png',
        quantity: 1,
      },
      sender: {
        id: userIdB,
        nickname: 'SuperFanVIP',
        avatar: '/avatars/vip.png',
      },
      hostShare: 3500,
      timestamp: new Date().toISOString(),
    },
  });

  await giftPromise;
  recordResult(
    'UX 2: Gift Alert banner received in real-time without refreshing',
    giftAlertReceived && giftData?.gift?.name === 'Luxury Sports Car',
    giftData ? `gift="${giftData.gift?.name}", coins=${giftData.gift?.coins}` : 'timeout'
  );

  // -------------------------------------------------------------
  // Test 7: Real-time Party Seat Avatar Change Experience (Updates without refresh)
  // -------------------------------------------------------------
  const testPartyId = 'test_party_' + Math.floor(1000 + Math.random() * 9000);
  wsA.send(JSON.stringify({ event: 'ws:join_party', data: { roomId: testPartyId } }));

  let seatUpdateReceived = false;
  let seatData = null;

  const seatPromise = new Promise((resolve) => {
    wsA.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.event === 'ws:seat_update' && msg.data.roomId === testPartyId) {
          seatUpdateReceived = true;
          seatData = msg.data;
          resolve();
        }
      } catch {}
    });
    setTimeout(resolve, 4000);
  });

  // Broadcast dynamic party seat change (Seat 3 occupied by speaker)
  const updatedSeats = [
    { seatNumber: 1, status: 'occupied', participantId: 'host_1', participantName: 'PartyHost', participantAvatar: '/avatars/host.png', isMuted: false },
    { seatNumber: 2, status: 'empty', participantId: null, participantName: null, participantAvatar: null, isMuted: false },
    { seatNumber: 3, status: 'occupied', participantId: userIdB, participantName: 'NewSpeaker', participantAvatar: '/avatars/speaker3.png', isMuted: false },
  ];

  await postJson(HTTP_BROADCAST_URL, {
    event: 'ws:seat_update',
    channel: `party:${testPartyId}`,
    data: {
      roomId: testPartyId,
      seats: updatedSeats,
    },
  });

  await seatPromise;
  const seat3 = seatData?.seats?.find(s => s.seatNumber === 3);
  recordResult(
    'UX 3: Party Seat Face/Avatar Change received in real-time without refreshing',
    seatUpdateReceived && seat3?.participantAvatar === '/avatars/speaker3.png',
    seat3 ? `seat=3, avatar="${seat3.participantAvatar}", name="${seat3.participantName}"` : 'timeout'
  );

  // Clean up sockets
  try { wsA.close(); } catch {}
  try { wsB.close(); } catch {}

  // -------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------
  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;
  console.log(`\n============================================================`);
  console.log(`TEST SUMMARY: ${passedCount}/${totalCount} CHECKS PASSED (${passedCount === totalCount ? '100% SUCCESS' : 'FAILURES DETECTED'})`);
  console.log(`============================================================\n`);

  if (passedCount !== totalCount) {
    process.exit(1);
  }
}

runClientIntegrationTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
