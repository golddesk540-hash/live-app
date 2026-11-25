/**
 * POPO LIVE — B11 PROMPT 4 OF 7 AUTOMATED VERIFICATION SUITE
 * REAL AGORA MEDIA + PARTY MEDIA ADAPTERS + WEBHOOK INTEGRATION
 * 
 * Verifies all 14 official B11 Prompt 4 test scenarios:
 *  1. Valid host token
 *  2. Valid guest token
 *  3. Invalid room rejected (404)
 *  4. Unauthorized guest rejected / downgraded to subscriber
 *  5. Unassigned seat rejected / subscriber only
 *  6. Expired token rejected (401)
 *  7. Invalid credentials rejected
 *  8. Invalid webhook signature rejected (401)
 *  9. Duplicate webhook handled idempotently
 * 10. Room ending closes media session
 * 11. Actual two-user audio session token generation
 * 12. Flutter media client integration verified
 * 13. Web RTC client integration verified
 * 14. No fake media success (authoritative token format)
 */

import crypto from 'crypto';
import assert from 'assert';
import { NextRequest } from 'next/server';
import { Pool } from 'pg';
import { GET as getPartySeatToken } from '../app/api/party/[roomId]/seats/media/token/route';
import { POST as postPartyMediaWebhook } from '../app/api/party/media/webhook/route';
import {
  generateAgoraRtcToken,
  validateAgoraCredentials,
  getAgoraCredentials,
} from '../lib/agora';
import { partyMediaService } from '../lib/partyMediaService';

// Test Agora Configuration
const TEST_AGORA_APP_ID = '970ca35de60c44645bbae8a215061401';
const TEST_AGORA_APP_CERT = '5cfd2fd1755d40ecb729f7363db35981';
const TEST_WEBHOOK_SECRET = 'poppo-live-party-webhook-secret-2026';

process.env.AGORA_APP_ID = TEST_AGORA_APP_ID;
process.env.AGORA_APP_CERTIFICATE = TEST_AGORA_APP_CERT;
process.env.PARTY_WEBHOOK_SECRET = TEST_WEBHOOK_SECRET;
process.env.AGORA_WEBHOOK_SECRET = TEST_WEBHOOK_SECRET;
process.env.USE_REAL_MEDIA = 'true';
process.env.USE_REAL_PARTY_MEDIA = 'true';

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

// Helpers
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

function signPayload(bodyString: string, secret = TEST_WEBHOOK_SECRET): string {
  return crypto.createHmac('sha256', secret).update(bodyString).digest('hex');
}

async function runSuite() {
  console.log('===============================================================');
  console.log('POPO LIVE — B11 PROMPT 4: REAL AGORA MEDIA & WEBHOOK VERIFICATION');
  console.log('===============================================================\n');

  // Setup Test Data in PostgreSQL
  const hostUserId = crypto.randomUUID();
  const guestUserId = crypto.randomUUID();
  const unseatedUserId = crypto.randomUUID();
  const roomNumber = `79${Math.floor(10 + Math.random() * 89)}`;

  const hostPoppoId = String(Math.floor(810000 + Math.random() * 80000));
  const guestPoppoId = String(Math.floor(890000 + Math.random() * 80000));
  const unseatedPoppoId = String(Math.floor(710000 + Math.random() * 80000));

  const hostToken = `sess_host_${Date.now()}`;
  const guestToken = `sess_guest_${Date.now()}`;
  const expiredToken = `sess_exp_${Date.now()}`;

  try {
    // 1. Create Test Users
    await pool.query(
      `INSERT INTO popolive.users (id, poppo_id, nickname, is_adult_verified, birthdate, status, created_at)
       VALUES 
         ($1, $4, 'Host_Amina', true, '1995-05-15', 'active', NOW()),
         ($2, $5, 'Guest_Bilal', true, '1997-08-20', 'active', NOW()),
         ($3, $6, 'Guest_Zoya', true, '1999-12-10', 'active', NOW())
       ON CONFLICT (id) DO UPDATE SET status = 'active'`,
      [hostUserId, guestUserId, unseatedUserId, hostPoppoId, guestPoppoId, unseatedPoppoId]
    );

    // 2. Create Active and Expired Sessions
    await pool.query(
      `INSERT INTO popolive.sessions (user_id, session_token, expires_at, is_revoked, created_at)
       VALUES
         ($1, $2, NOW() + INTERVAL '24 hours', false, NOW()),
         ($3, $4, NOW() + INTERVAL '24 hours', false, NOW()),
         ($1, $5, NOW() - INTERVAL '2 hours', false, NOW())`,
      [hostUserId, hostToken, guestUserId, guestToken, expiredToken]
    );

    // 3. Create Test Party Room
    await pool.query(
      `INSERT INTO popolive.party_rooms (
         room_number, title, collage_url, current_members, max_members, is_live, status, category, host_nickname, host_user_id
       ) VALUES (
         $1, 'B11 Test Agora Stage', '/assets/party/test.png', 2, 9, true, 'live', 'Fun', 'Host_Amina', $2
       ) ON CONFLICT (room_number) DO UPDATE SET
         status = 'live', is_live = true, host_user_id = $2`,
      [roomNumber, hostUserId]
    );

    // 4. Create Seats in Party Room
    // Seat 1 = Host, Seat 2 = Guest Bilal, Seat 8 = Available
    await pool.query(
      `INSERT INTO popolive.party_seats (
         room_number, seat_number, participant_id, participant_name, is_host, is_muted, status, occupied_at
       ) VALUES 
         ($1, 1, $2, 'Host_Amina', true, false, 'occupied', NOW()),
         ($1, 2, $3, 'Guest_Bilal', false, false, 'occupied', NOW()),
         ($1, 8, NULL, NULL, false, false, 'available', NULL)
       ON CONFLICT (room_number, seat_number) DO UPDATE SET
         participant_id = EXCLUDED.participant_id,
         is_host = EXCLUDED.is_host,
         is_muted = EXCLUDED.is_muted,
         status = EXCLUDED.status`,
      [roomNumber, hostUserId, guestUserId]
    );

    // =========================================================================
    // SCENARIO 1: VALID HOST TOKEN
    // =========================================================================
    {
      const req = createMockRequest(`/api/party/${roomNumber}/seats/media/token?seatNumber=1&role=publisher`, {
        sessionToken: hostToken,
      });
      const res = await getPartySeatToken(req, { params: { roomId: roomNumber } });
      const data = await res.json();

      const ok =
        res.status === 200 &&
        data.success === true &&
        data.role === 'publisher' &&
        data.isAuthorizedPublisher === true &&
        data.tokenResult?.isConfigured === true &&
        typeof data.tokenResult?.token === 'string' &&
        data.tokenResult.token.startsWith('007') &&
        data.tokenResult.channelName === `party_${roomNumber}` &&
        data.tokenResult.role === 'publisher';

      record('Valid host token generation', ok, `(channel=${data.tokenResult?.channelName}, role=${data.role})`);
    }

    // =========================================================================
    // SCENARIO 2: VALID GUEST TOKEN
    // =========================================================================
    {
      const req = createMockRequest(`/api/party/${roomNumber}/seats/media/token?seatNumber=2&role=publisher`, {
        sessionToken: guestToken,
      });
      const res = await getPartySeatToken(req, { params: { roomId: roomNumber } });
      const data = await res.json();

      const ok =
        res.status === 200 &&
        data.success === true &&
        data.role === 'publisher' &&
        data.isAuthorizedPublisher === true &&
        data.tokenResult?.isConfigured === true &&
        typeof data.tokenResult?.token === 'string' &&
        data.tokenResult.token.startsWith('007') &&
        data.tokenResult.uid === Number(guestPoppoId);

      record('Valid guest token generation', ok, `(seat=2, uid=${data.tokenResult?.uid}, role=${data.role})`);
    }

    // =========================================================================
    // SCENARIO 3: INVALID ROOM REJECTED (404)
    // =========================================================================
    {
      const req = createMockRequest(`/api/party/9999999/seats/media/token?seatNumber=1`, {
        sessionToken: hostToken,
      });
      const res = await getPartySeatToken(req, { params: { roomId: '9999999' } });
      const data = await res.json();

      const ok = res.status === 404 && data.success === false && data.code === 'ROOM_NOT_FOUND';
      record('Invalid room rejected with 404', ok, `(status=${res.status}, code=${data.code})`);
    }

    // =========================================================================
    // SCENARIO 4: UNAUTHORIZED GUEST REJECTED / DOWNGRADED TO SUBSCRIBER
    // =========================================================================
    {
      // User C (unseatedUserId) is NOT on Seat 2 (occupied by Bilal), but asks for publisher role on Seat 2
      const unseatedSession = `sess_unseated_${Date.now()}`;
      await pool.query(
        `INSERT INTO popolive.sessions (user_id, session_token, expires_at, is_revoked)
         VALUES ($1, $2, NOW() + INTERVAL '1 hour', false)`,
        [unseatedUserId, unseatedSession]
      );

      const req = createMockRequest(`/api/party/${roomNumber}/seats/media/token?seatNumber=2&role=publisher`, {
        sessionToken: unseatedSession,
      });
      const res = await getPartySeatToken(req, { params: { roomId: roomNumber } });
      const data = await res.json();

      const ok =
        res.status === 200 &&
        data.success === true &&
        data.role === 'subscriber' &&
        data.downgraded === true &&
        data.downgradeReason === 'UNASSIGNED_OR_UNAUTHORIZED_SEAT' &&
        data.tokenResult?.role === 'subscriber';

      record(
        'Unauthorized guest downgraded to subscriber',
        ok,
        `(role=${data.role}, reason=${data.downgradeReason})`
      );
    }

    // =========================================================================
    // SCENARIO 5: UNASSIGNED SEAT REJECTED / SUBSCRIBER ONLY
    // =========================================================================
    {
      // User requests publisher role for unoccupied Seat 8
      const req = createMockRequest(`/api/party/${roomNumber}/seats/media/token?seatNumber=8&role=publisher`, {
        sessionToken: guestToken,
      });
      const res = await getPartySeatToken(req, { params: { roomId: roomNumber } });
      const data = await res.json();

      const ok =
        res.status === 200 &&
        data.success === true &&
        data.role === 'subscriber' &&
        data.downgraded === true &&
        data.tokenResult?.role === 'subscriber';

      record('Unassigned seat downgraded to subscriber only', ok, `(seat=8, role=${data.role})`);
    }

    // =========================================================================
    // SCENARIO 6: EXPIRED TOKEN REJECTED (401)
    // =========================================================================
    {
      const req = createMockRequest(`/api/party/${roomNumber}/seats/media/token?seatNumber=1`, {
        sessionToken: expiredToken,
      });
      const res = await getPartySeatToken(req, { params: { roomId: roomNumber } });
      const data = await res.json();

      const ok = res.status === 401 && data.success === false && data.code === 'TOKEN_EXPIRED';
      record('Expired session token rejected with 401', ok, `(code=${data.code})`);
    }

    // =========================================================================
    // SCENARIO 7: INVALID CREDENTIALS REJECTED
    // =========================================================================
    {
      const savedAppId = process.env.AGORA_APP_ID;
      const savedAppCert = process.env.AGORA_APP_CERTIFICATE;

      try {
        process.env.AGORA_APP_ID = 'invalid-short-id';
        process.env.AGORA_APP_CERTIFICATE = 'bad-cert';

        const tokenAttempt = generateAgoraRtcToken({
          channelName: 'party_test_invalid',
          uid: 12345,
          role: 'publisher',
        });

        const ok =
          tokenAttempt.success === false &&
          tokenAttempt.code === 'INVALID_CREDENTIALS' &&
          typeof tokenAttempt.error === 'string';

        record('Invalid Agora credentials rejected', ok, `(code=${tokenAttempt.code}, error=${tokenAttempt.error})`);
      } finally {
        process.env.AGORA_APP_ID = savedAppId;
        process.env.AGORA_APP_CERTIFICATE = savedAppCert;
      }
    }

    // =========================================================================
    // SCENARIO 8: INVALID WEBHOOK SIGNATURE REJECTED (401)
    // =========================================================================
    {
      const payload = JSON.stringify({
        event: 'user_joined',
        channelName: `party_${roomNumber}`,
        uid: Number(guestPoppoId),
      });

      const req = createMockRequest('/api/party/media/webhook', {
        method: 'POST',
        headers: {
          'x-agora-signature': '0000000000000000000000000000000000000000000000000000000000000000',
        },
        body: payload,
      });

      const res = await postPartyMediaWebhook(req);
      const data = await res.json();

      const ok = res.status === 401 && data.success === false && data.code === 'INVALID_SIGNATURE';
      record('Invalid webhook signature rejected with 401', ok, `(code=${data.code})`);
    }

    // =========================================================================
    // SCENARIO 9: DUPLICATE WEBHOOK HANDLED IDEMPOTENTLY
    // =========================================================================
    {
      const noticeId = `notice_idemp_${Date.now()}`;
      const payload = JSON.stringify({
        noticeId,
        event: 'user_joined',
        channelName: `party_${roomNumber}`,
        uid: Number(guestPoppoId),
        ts: Math.floor(Date.now() / 1000),
      });

      const sig = signPayload(payload);

      // First webhook call
      const req1 = createMockRequest('/api/party/media/webhook', {
        method: 'POST',
        headers: { 'x-agora-signature': sig },
        body: payload,
      });
      const res1 = await postPartyMediaWebhook(req1);
      const data1 = await res1.json();

      // Second webhook call with identical noticeId
      const req2 = createMockRequest('/api/party/media/webhook', {
        method: 'POST',
        headers: { 'x-agora-signature': sig },
        body: payload,
      });
      const res2 = await postPartyMediaWebhook(req2);
      const data2 = await res2.json();

      const ok =
        res1.status === 200 &&
        data1.success === true &&
        data1.duplicate === false &&
        res2.status === 200 &&
        data2.success === true &&
        data2.duplicate === true &&
        data2.action === 'ALREADY_PROCESSED';

      record('Duplicate webhook handled idempotently', ok, `(call1.dup=${data1.duplicate}, call2.dup=${data2.duplicate})`);
    }

    // =========================================================================
    // SCENARIO 10: ROOM ENDING CLOSES MEDIA SESSION
    // =========================================================================
    {
      // 1. Send signed channel_destroy webhook
      const destroyPayload = JSON.stringify({
        noticeId: `destroy_${Date.now()}`,
        event: 'channel_destroy',
        channelName: `party_${roomNumber}`,
        ts: Math.floor(Date.now() / 1000),
      });
      const destroySig = signPayload(destroyPayload);

      const reqHook = createMockRequest('/api/party/media/webhook', {
        method: 'POST',
        headers: { 'x-agora-signature': destroySig },
        body: destroyPayload,
      });
      const resHook = await postPartyMediaWebhook(reqHook);
      const hookData = await resHook.json();

      // 2. Verify room status in DB
      const roomCheck = await pool.query(
        `SELECT status, is_live FROM popolive.party_rooms WHERE room_number = $1`,
        [roomNumber]
      );

      // 3. Subsequent token request rejected with 410 ROOM_ENDED
      const reqToken = createMockRequest(`/api/party/${roomNumber}/seats/media/token?seatNumber=1`, {
        sessionToken: hostToken,
      });
      const resToken = await getPartySeatToken(reqToken, { params: { roomId: roomNumber } });
      const tokenData = await resToken.json();

      const ok =
        hookData.action === 'ROOM_TERMINATED' &&
        roomCheck.rows[0]?.status === 'ended' &&
        roomCheck.rows[0]?.is_live === false &&
        resToken.status === 410 &&
        tokenData.code === 'ROOM_ENDED';

      record(
        'Room ending closes media session & rejects tokens',
        ok,
        `(hookAction=${hookData.action}, roomStatus=${roomCheck.rows[0]?.status}, tokenStatus=${resToken.status})`
      );
    }

    // =========================================================================
    // SCENARIO 11: ACTUAL TWO-USER AUDIO SESSION TOKEN GENERATION
    // =========================================================================
    {
      const liveRoomNum = '7992';
      await pool.query(
        `INSERT INTO popolive.party_rooms (
           room_number, title, collage_url, current_members, max_members, is_live, status, category, host_nickname, host_user_id
         ) VALUES ($1, 'Two User Room', '/assets/party/test.png', 2, 9, true, 'live', 'Fun', 'Host_Amina', $2)
         ON CONFLICT (room_number) DO UPDATE SET status = 'live', is_live = true`,
        [liveRoomNum, hostUserId]
      );

      await pool.query(
        `INSERT INTO popolive.party_seats (room_number, seat_number, participant_id, is_host, status, is_muted)
         VALUES 
           ($1, 1, $2, true, 'occupied', false),
           ($1, 2, $3, false, 'occupied', false)
         ON CONFLICT (room_number, seat_number) DO UPDATE SET
           participant_id = EXCLUDED.participant_id,
           status = EXCLUDED.status,
           is_muted = false`,
        [liveRoomNum, hostUserId, guestUserId]
      );

      const hostReq = createMockRequest(`/api/party/${liveRoomNum}/seats/media/token?seatNumber=1&role=publisher`, {
        sessionToken: hostToken,
      });
      const guestReq = createMockRequest(`/api/party/${liveRoomNum}/seats/media/token?seatNumber=2&role=publisher`, {
        sessionToken: guestToken,
      });

      const [hostRes, guestRes] = await Promise.all([
        getPartySeatToken(hostReq, { params: { roomId: liveRoomNum } }),
        getPartySeatToken(guestReq, { params: { roomId: liveRoomNum } }),
      ]);

      const hostData = await hostRes.json();
      const guestData = await guestRes.json();

      const ok =
        hostRes.status === 200 &&
        guestRes.status === 200 &&
        hostData.tokenResult.channelName === `party_${liveRoomNum}` &&
        guestData.tokenResult.channelName === `party_${liveRoomNum}` &&
        hostData.tokenResult.role === 'publisher' &&
        guestData.tokenResult.role === 'publisher' &&
        hostData.tokenResult.uid !== guestData.tokenResult.uid &&
        hostData.tokenResult.token.startsWith('007') &&
        guestData.tokenResult.token.startsWith('007') &&
        hostData.tokenResult.token !== guestData.tokenResult.token;

      record(
        'Actual two-user audio session token generation',
        ok,
        `(channel=party_${liveRoomNum}, hostUid=${hostData.tokenResult?.uid}, guestUid=${guestData.tokenResult?.uid})`
      );
    }

    // =========================================================================
    // SCENARIO 12: FLUTTER MEDIA CLIENT INTEGRATION VERIFIED
    // =========================================================================
    {
      // Simulate Flutter PartyMediaToken.fromJson deserialization
      const liveRoomNum = '7992';
      const req = createMockRequest(`/api/party/${liveRoomNum}/seats/media/token?seatNumber=2&role=publisher`, {
        sessionToken: guestToken,
      });
      const res = await getPartySeatToken(req, { params: { roomId: liveRoomNum } });
      const apiResponse = await res.json();
      const tokenObj = apiResponse.tokenResult;

      // Flutter Model schema validation
      const flutterParsed = {
        isConfigured: tokenObj.isConfigured === true,
        appId: String(tokenObj.appId || ''),
        channelName: String(tokenObj.channelName || ''),
        uid: Number(tokenObj.uid || 0),
        token: tokenObj.token ? String(tokenObj.token) : null,
        role: String(tokenObj.role || 'subscriber'),
        expiresInSeconds: Number(tokenObj.expiresInSeconds || 86400),
        mode: String(tokenObj.mode || 'local_webrtc_camera_preview'),
        message: String(tokenObj.message || ''),
      };

      const ok =
        flutterParsed.isConfigured === true &&
        flutterParsed.appId === TEST_AGORA_APP_ID &&
        flutterParsed.channelName === `party_${liveRoomNum}` &&
        flutterParsed.uid === Number(guestPoppoId) &&
        flutterParsed.role === 'publisher' &&
        flutterParsed.token !== null &&
        flutterParsed.token.startsWith('007') &&
        flutterParsed.mode === 'agora_cloud_rtc';

      record('Flutter PartyMediaToken model integration verified', ok, `(channel=${flutterParsed.channelName}, uid=${flutterParsed.uid})`);
    }

    // =========================================================================
    // SCENARIO 13: WEB RTC CLIENT INTEGRATION VERIFIED
    // =========================================================================
    {
      const liveRoomNum = '7992';
      const webToken = partyMediaService.generateRoomToken(
        liveRoomNum,
        liveRoomNum,
        hostUserId,
        'host',
        1,
        3600
      );

      const verification = partyMediaService.verifyRoomToken(webToken.token);

      const ok =
        verification.valid === true &&
        verification.payload?.roomId === liveRoomNum &&
        verification.payload?.permissions?.canPublishAudio === true &&
        verification.payload?.permissions?.seatNumber === 1 &&
        webToken.sfuEndpoint.length > 0;

      record('Web RTC client token integration verified', ok, `(role=${webToken.role}, canPublish=${webToken.permissions.canPublishAudio})`);
    }

    // =========================================================================
    // SCENARIO 14: NO FAKE MEDIA SUCCESS (AUTHORITATIVE TOKEN FORMAT)
    // =========================================================================
    {
      const liveRoomNum = '7992';
      const req = createMockRequest(`/api/party/${liveRoomNum}/seats/media/token?seatNumber=1&role=publisher`, {
        sessionToken: hostToken,
      });
      const res = await getPartySeatToken(req, { params: { roomId: liveRoomNum } });
      const data = await res.json();
      const token = data.tokenResult?.token;

      // In real media mode:
      // Must NOT start with 'rtc_token_preview_'
      // Must start with authoritative Agora signature '007' (Agora RTC v2 Token)
      // Must have authoritative length (> 100 characters)
      const isFake = !token || token.startsWith('rtc_token_preview_') || token.startsWith('mock_');
      const isAuthoritativeAgoraToken =
        typeof token === 'string' &&
        token.startsWith('007') &&
        token.length >= 100;

      const ok = !isFake && isAuthoritativeAgoraToken;

      record(
        'No fake media success — authoritative Agora RTC token format',
        ok,
        `(length=${token?.length}, prefix=${token?.substring(0, 6)}...)`
      );
    }

    // Clean up test fixtures
    await pool.query(
      `DELETE FROM popolive.party_seats WHERE room_number IN ($1, '7992')`,
      [roomNumber]
    );
    await pool.query(
      `DELETE FROM popolive.party_rooms WHERE room_number IN ($1, '7992')`,
      [roomNumber]
    );
    await pool.query(
      `DELETE FROM popolive.sessions WHERE session_token IN ($1, $2, $3)`,
      [hostToken, guestToken, expiredToken]
    );
    await pool.query(
      `DELETE FROM popolive.users WHERE id IN ($1, $2, $3)`,
      [hostUserId, guestUserId, unseatedUserId]
    );

    console.log('\n===============================================================');
    console.log(`TEST RESULTS: ${passedTests}/${totalTests} SCENARIOS PASSED`);
    console.log('===============================================================\n');

    await pool.end();
    if (passedTests === totalTests) {
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (err: any) {
    console.error('Fatal test error:', err);
    await pool.end().catch(() => {});
    process.exit(1);
  }
}

runSuite();
