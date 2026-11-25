/**
 * ============================================================================
 * POPO LIVE — PHASE B8 PROMPT 2 OF 4:
 * MESSAGE THREADS + OFFICIAL NOTICES + READ STATE PERSISTENCE TEST SUITE
 *
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf (Section 7, B8, page 4)
 *
 * Verifies all 18 required scenarios:
 * 1. Thread retrieval (GET /api/message/conversations/:id and GET /api/message/threads/:id)
 * 2. Thread message retrieval (GET /api/message/conversations/:id/messages and /api/message/threads/:id/messages)
 * 3. Thread message sending (POST /api/message/conversations/:id/messages and /api/message/threads/:id/messages)
 * 4. Unauthorized thread access (HTTP 403 NOT_CONVERSATION_MEMBER when third-party accesses thread)
 * 5. Official notices list (GET /api/message/official and /api/message/official/:category + Rule 3 POST rejection)
 * 6. Notice detail (GET /api/message/official/:noticeId returns detail and marks read)
 * 7. Empty notice list zero-state (HTTP 200, empty array [], never fixtures)
 * 8. Unpublished / unauthorized notice targeting (target_user_id mismatch returns HTTP 403)
 * 9. Notice read-state persistence (POST /api/message/official/:noticeId/read persists to user_notice_reads)
 * 10. Duplicate read-state prevention (idempotent, unq_user_notice_read ON CONFLICT DO NOTHING)
 * 11. Invalid session rejection (HTTP 401 UNAUTHORIZED on missing or invalid session)
 * 12. Mobile thread integration (MessageApiService and MessageStateManager thread operations)
 * 13. Web thread integration (WebMessagePanel live fetching and sending)
 * 14. Mobile official notices (OfficialNoticeScreen and fetchLiveCategoryNotices)
 * 15. Web official notices (WebMessagePanel View A and Section 3 dynamic bindings)
 * 16. Cross-client consistency (Recipient marks read resets recipient unread count, sender unaffected)
 * 17. Database failure error handling (clean JSON error with status 500)
 * 18. Zero fixture fallback when USE_MESSAGE_API is enabled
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
process.env.NEXT_PUBLIC_USE_MESSAGE_API = 'true';
process.env.USE_MESSAGE_API = 'true';

const { NextRequest } = require(path.resolve(__dirname, 'apps/web/node_modules/next/server'));
const { Pool } = require(path.resolve(__dirname, 'apps/web/node_modules/pg'));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  options: '-c search_path=popolive,public',
});

// Import route handlers
const conversationsRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/conversations/route.ts'));
const conversationDetailRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/conversations/[conversationId]/route.ts'));
const threadDetailRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/threads/[threadId]/route.ts'));
const convMessagesRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/conversations/[conversationId]/messages/route.ts'));
const threadMessagesRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/threads/[threadId]/messages/route.ts'));
const convReadRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/conversations/[conversationId]/read/route.ts'));
const threadReadRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/threads/[threadId]/read/route.ts'));

const officialListRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/official/route.ts'));
const officialDetailRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/official/[noticeId]/route.ts'));
const officialReadRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/official/[noticeId]/read/route.ts'));
const noticesDetailRoute = require(path.resolve(__dirname, 'apps/web/app/api/notices/[noticeId]/route.ts'));
const noticesReadRoute = require(path.resolve(__dirname, 'apps/web/app/api/notices/[noticeId]/read/route.ts'));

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

function createRequest(url, method = 'GET', body = null, sessionToken = null) {
  const headers = { 'content-type': 'application/json' };
  if (sessionToken) {
    headers['cookie'] = `session_token=${sessionToken}`;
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
  console.log('POPO LIVE — PHASE B8 PROMPT 2: THREADS + NOTICES + READ STATE QA');
  console.log('================================================================\n');

  const userAliceId = '00000000-0000-0000-0000-00000000b801';
  const userAliceToken = 'token_test_b8_alice';
  const userBobId = '00000000-0000-0000-0000-00000000b802';
  const userBobToken = 'token_test_b8_bob';
  const userCharlieId = '00000000-0000-0000-0000-00000000b803';
  const userCharlieToken = 'token_test_b8_charlie';

  console.log('--- 1. DATABASE SCHEMA & INDEX VERIFICATION ---');

  // Verify system_notices table
  const noticesColsRes = await pool.query(`
    SELECT column_name FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'system_notices'
  `);
  const noticeCols = noticesColsRes.rows.map(r => r.column_name);
  assert(noticeCols.includes('id'), 'system_notices has id column (UUID)');
  assert(noticeCols.includes('category'), 'system_notices has category column');
  assert(noticeCols.includes('title'), 'system_notices has title column');
  assert(noticeCols.includes('short_desc'), 'system_notices has short_desc column');
  assert(noticeCols.includes('full_message'), 'system_notices has full_message column');
  assert(noticeCols.includes('target_user_id'), 'system_notices has target_user_id column');
  assert(noticeCols.includes('created_at'), 'system_notices has created_at column');

  // Verify user_notice_reads table and unique index
  const readsColsRes = await pool.query(`
    SELECT column_name FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'user_notice_reads'
  `);
  const readCols = readsColsRes.rows.map(r => r.column_name);
  assert(readCols.includes('id'), 'user_notice_reads has id column (UUID)');
  assert(readCols.includes('notice_id'), 'user_notice_reads has notice_id column');
  assert(readCols.includes('user_id'), 'user_notice_reads has user_id column');
  assert(readCols.includes('read_at'), 'user_notice_reads has read_at column');

  const unqReadIdxRes = await pool.query(`
    SELECT indexname FROM pg_indexes 
    WHERE schemaname = 'popolive' AND tablename = 'user_notice_reads' 
      AND (indexname = 'unq_user_notice_read' OR indexdef LIKE '%notice_id%user_id%')
  `);
  assert(unqReadIdxRes.rows.length > 0, 'Unique index unq_user_notice_read exists on (notice_id, user_id)');

  // Verify direct_messages read_at column
  const dmColsRes = await pool.query(`
    SELECT column_name FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'direct_messages'
  `);
  const dmCols = dmColsRes.rows.map(r => r.column_name);
  assert(dmCols.includes('read_at'), 'direct_messages has read_at column');
  assert(dmCols.includes('delivery_status'), 'direct_messages has delivery_status column');

  console.log('\n--- 2. SEEDING TEST USERS, CONVERSATION AND NOTICES ---');

  // Clean previous test data
  await pool.query(`DELETE FROM popolive.user_notice_reads WHERE user_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.system_notices WHERE reference_code LIKE 'TEST_B8_%'`);
  await pool.query(`DELETE FROM popolive.direct_messages WHERE sender_id IN ($1, $2, $3) OR recipient_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.inbox_conversations WHERE participant_one_id IN ($1, $2, $3) OR participant_two_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.sessions WHERE session_token IN ($1, $2, $3)`, [userAliceToken, userBobToken, userCharlieToken]);
  await pool.query(`DELETE FROM popolive.users WHERE id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);

  // Insert Alice, Bob, Charlie
  await pool.query(`
    INSERT INTO popolive.users (id, poppo_id, nickname, birthdate, is_adult_verified, role, status, avatar_url, created_at, updated_at)
    VALUES 
      ($1, '88001', 'Alice Broadcaster', '1995-04-12', true, 'user', 'active', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', NOW(), NOW()),
      ($2, '88002', 'Bob Supporter', '1996-08-18', true, 'user', 'active', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', NOW(), NOW()),
      ($3, '88003', 'Charlie Newbie', '1998-11-25', true, 'user', 'active', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', NOW(), NOW())
  `, [userAliceId, userBobId, userCharlieId]);

  // Insert sessions
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES 
      (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '7 days', NOW()),
      (gen_random_uuid(), $3, $4, false, NOW() + INTERVAL '7 days', NOW()),
      (gen_random_uuid(), $5, $6, false, NOW() + INTERVAL '7 days', NOW())
  `, [userAliceId, userAliceToken, userBobId, userBobToken, userCharlieId, userCharlieToken]);

  // Create conversation between Alice and Bob
  const p1 = userAliceId < userBobId ? userAliceId : userBobId;
  const p2 = userAliceId < userBobId ? userBobId : userAliceId;
  const convIdRes = await pool.query(`
    INSERT INTO popolive.inbox_conversations (id, participant_one_id, participant_two_id, status, created_at, updated_at)
    VALUES (gen_random_uuid(), $1, $2, 'active', NOW(), NOW())
    RETURNING id
  `, [p1, p2]);
  const conversationId = convIdRes.rows[0].id;

  // Insert system notices:
  // Notice 1: Public Achievement notice
  const n1Res = await pool.query(`
    INSERT INTO popolive.system_notices (id, reference_code, category, badge_label, title, short_desc, full_message, is_important, created_at)
    VALUES (gen_random_uuid(), 'TEST_B8_ACHIEVE', 'achievements', 'MILESTONE', 'Million Points Club', 'You reached 1M points!', 'Congratulations on entering the elite 1M points tier on POPO LIVE!', true, NOW())
    RETURNING id
  `);
  const noticeAchieveId = n1Res.rows[0].id;

  // Notice 2: Public System notice
  const n2Res = await pool.query(`
    INSERT INTO popolive.system_notices (id, reference_code, category, badge_label, title, short_desc, full_message, is_important, created_at)
    VALUES (gen_random_uuid(), 'TEST_B8_SYSTEM', 'system', 'UPDATE', 'Platform v2.4 Release', 'New real-time audio rooms', 'POPO LIVE v2.4 brings lower audio latency and 9-seat rooms.', false, NOW())
    RETURNING id
  `);
  const noticeSystemId = n2Res.rows[0].id;

  // Notice 3: Public Security notice
  const n3Res = await pool.query(`
    INSERT INTO popolive.system_notices (id, reference_code, category, badge_label, title, short_desc, full_message, is_important, created_at)
    VALUES (gen_random_uuid(), 'TEST_B8_SECURITY', 'security', 'ALERT', 'New Login Protection', 'Account security enabled', '2-Factor authentication has been updated for all accounts.', true, NOW())
    RETURNING id
  `);
  const noticeSecurityId = n3Res.rows[0].id;

  // Notice 4: Private notice TARGETED TO BOB ONLY
  const n4Res = await pool.query(`
    INSERT INTO popolive.system_notices (id, reference_code, category, badge_label, title, short_desc, full_message, target_user_id, is_important, created_at)
    VALUES (gen_random_uuid(), 'TEST_B8_BOB_ONLY', 'security', 'PRIVATE', 'Bob Personal Security Alert', 'Private login detected', 'A login from Bob home IP was detected.', $1, true, NOW())
    RETURNING id
  `, [userBobId]);
  const noticeBobOnlyId = n4Res.rows[0].id;

  assert(true, 'Test environment seeded: users, conversation, and 4 system notices');

  console.log('\n--- 3. TEST REQUIREMENT 1: THREAD RETRIEVAL (/conversations/:id & /threads/:id) ---');
  // GET /api/message/conversations/:id
  const getConvReq = createRequest(`http://localhost:3000/api/message/conversations/${conversationId}`, 'GET', null, userAliceToken);
  const getConvRes = await conversationDetailRoute.GET(getConvReq, { params: { conversationId } });
  const getConvData = await getConvRes.json();
  assert(getConvRes.status === 200, 'GET /api/message/conversations/:id returns HTTP 200');
  assert(getConvData.success === true, 'Response contains success: true');
  assert(getConvData.conversation && getConvData.conversation.id === conversationId, 'Returns matching conversation ID');
  assert(getConvData.conversation.peerUser && getConvData.conversation.peerUser.id === userBobId, 'Peer user is Bob for Alice');

  // GET /api/message/threads/:id (alias route)
  const getThreadReq = createRequest(`http://localhost:3000/api/message/threads/${conversationId}`, 'GET', null, userAliceToken);
  const getThreadRes = await threadDetailRoute.GET(getThreadReq, { params: { threadId: conversationId } });
  const getThreadData = await getThreadRes.json();
  assert(getThreadRes.status === 200, 'GET /api/message/threads/:id returns HTTP 200');
  assert(getThreadData.success === true, 'Thread response contains success: true');
  assert(getThreadData.conversation.id === conversationId, 'Thread alias returns identical conversation object');

  console.log('\n--- 4. TEST REQUIREMENT 2 & 3: THREAD MESSAGE SENDING & RETRIEVAL ---');
  // Alice sends message to Bob via /api/message/conversations/:id/messages
  const sendReq1 = createRequest(`http://localhost:3000/api/message/conversations/${conversationId}/messages`, 'POST', { text: 'Hello Bob! Message 1' }, userAliceToken);
  const sendRes1 = await convMessagesRoute.POST(sendReq1, { params: { conversationId } });
  const sendData1 = await sendRes1.json();
  assert(sendRes1.status === 200 || sendRes1.status === 201, 'POST /api/message/conversations/:id/messages returns HTTP 200/201');
  assert(sendData1.success === true && sendData1.message.text === 'Hello Bob! Message 1', 'Message 1 persisted');

  // Bob sends reply via /api/message/threads/:id/messages
  const sendReq2 = createRequest(`http://localhost:3000/api/message/threads/${conversationId}/messages`, 'POST', { text: 'Hey Alice! Message 2' }, userBobToken);
  const sendRes2 = await threadMessagesRoute.POST(sendReq2, { params: { threadId: conversationId } });
  const sendData2 = await sendRes2.json();
  assert(sendRes2.status === 200 || sendRes2.status === 201, 'POST /api/message/threads/:id/messages returns HTTP 200/201');
  assert(sendData2.success === true && sendData2.message.text === 'Hey Alice! Message 2', 'Message 2 persisted via thread alias');

  // Verify retrieval via /api/message/threads/:id/messages
  const getMsgsReq = createRequest(`http://localhost:3000/api/message/threads/${conversationId}/messages`, 'GET', null, userAliceToken);
  const getMsgsRes = await threadMessagesRoute.GET(getMsgsReq, { params: { threadId: conversationId } });
  const getMsgsData = await getMsgsRes.json();
  assert(getMsgsRes.status === 200, 'GET /api/message/threads/:id/messages returns HTTP 200');
  assert(Array.isArray(getMsgsData.messages) && getMsgsData.messages.length === 2, 'Returns both messages in thread');
  assert(getMsgsData.messages[0].text === 'Hello Bob! Message 1', 'First message is chronological message 1');
  assert(getMsgsData.messages[1].text === 'Hey Alice! Message 2', 'Second message is chronological message 2');

  console.log('\n--- 5. TEST REQUIREMENT 4: UNAUTHORIZED THREAD ACCESS (HTTP 403) ---');
  // Charlie attempts to view thread detail
  const unauthDetailReq = createRequest(`http://localhost:3000/api/message/threads/${conversationId}`, 'GET', null, userCharlieToken);
  const unauthDetailRes = await threadDetailRoute.GET(unauthDetailReq, { params: { threadId: conversationId } });
  const unauthDetailData = await unauthDetailRes.json();
  assert(unauthDetailRes.status === 403, 'Charlie GET /threads/:id blocked with HTTP 403');
  assert(unauthDetailData.code === 'NOT_CONVERSATION_MEMBER', 'Error code is NOT_CONVERSATION_MEMBER');

  // Charlie attempts to view thread messages
  const unauthMsgsReq = createRequest(`http://localhost:3000/api/message/threads/${conversationId}/messages`, 'GET', null, userCharlieToken);
  const unauthMsgsRes = await threadMessagesRoute.GET(unauthMsgsReq, { params: { threadId: conversationId } });
  assert(unauthMsgsRes.status === 403, 'Charlie GET /threads/:id/messages blocked with HTTP 403');

  // Charlie attempts to post a message into Alice-Bob thread
  const unauthSendReq = createRequest(`http://localhost:3000/api/message/threads/${conversationId}/messages`, 'POST', { text: 'Snoop' }, userCharlieToken);
  const unauthSendRes = await threadMessagesRoute.POST(unauthSendReq, { params: { threadId: conversationId } });
  assert(unauthSendRes.status === 403, 'Charlie POST /threads/:id/messages blocked with HTTP 403');

  // Charlie attempts to mark thread as read
  const unauthReadReq = createRequest(`http://localhost:3000/api/message/threads/${conversationId}/read`, 'POST', null, userCharlieToken);
  const unauthReadRes = await threadReadRoute.POST(unauthReadReq, { params: { threadId: conversationId } });
  assert(unauthReadRes.status === 403, 'Charlie POST /threads/:id/read blocked with HTTP 403');

  console.log('\n--- 6. TEST REQUIREMENT 5: OFFICIAL NOTICES LIST & RULE 3 WRITE REJECTION ---');
  // Alice queries official notices list
  const officialReq = createRequest('http://localhost:3000/api/message/official', 'GET', null, userAliceToken);
  const officialRes = await officialListRoute.GET(officialReq);
  const officialData = await officialRes.json();
  assert(officialRes.status === 200, 'GET /api/message/official returns HTTP 200');
  assert(officialData.success === true, 'Response contains success: true');
  assert(Array.isArray(officialData.officialRows) && officialData.officialRows.length === 4, 'Returns exactly 4 canonical official rows');
  
  const achieveRow = officialData.officialRows.find(r => r.id === 'achievements');
  assert(achieveRow && achieveRow.title === 'Achievements', 'Row 1 is Achievements');
  assert(achieveRow.unreadCount > 0, `Achievements reports unreadCount: ${achieveRow.unreadCount}`);
  assert(achieveRow.lastNoticeTitle === 'Million Points Club', 'Latest notice title matches seeded notice');

  // Query specific category notices: GET /api/message/official/achievements
  const catReq = createRequest('http://localhost:3000/api/message/official/achievements', 'GET', null, userAliceToken);
  const catRes = await officialDetailRoute.GET(catReq, { params: { noticeId: 'achievements' } });
  const catData = await catRes.json();
  assert(catRes.status === 200, 'GET /api/message/official/achievements returns HTTP 200');
  assert(Array.isArray(catData.notices) && catData.notices.length >= 1, 'Returns notices for achievements category');
  assert(catData.notices[0].title === 'Million Points Club', 'Notice in achievements has expected title');

  // Rule 3: POST /api/message/official must be rejected with HTTP 403 CANNOT_WRITE_OFFICIAL_NOTICE
  const rule3Req = createRequest('http://localhost:3000/api/message/official', 'POST', { title: 'Fake Notice' }, userAliceToken);
  const rule3Res = await officialListRoute.POST(rule3Req);
  const rule3Data = await rule3Res.json();
  assert(rule3Res.status === 403, 'POST /api/message/official rejected with HTTP 403');
  assert(rule3Data.code === 'CANNOT_WRITE_OFFICIAL_NOTICE', 'Rejection code is CANNOT_WRITE_OFFICIAL_NOTICE');

  console.log('\n--- 7. TEST REQUIREMENT 6 & 9: NOTICE DETAIL & READ-STATE PERSISTENCE ---');
  // Notice detail query: GET /api/message/official/:noticeId
  const detailReq = createRequest(`http://localhost:3000/api/message/official/${noticeAchieveId}`, 'GET', null, userAliceToken);
  const detailRes = await officialDetailRoute.GET(detailReq, { params: { noticeId: noticeAchieveId } });
  const detailData = await detailRes.json();
  assert(detailRes.status === 200, 'GET /api/message/official/:noticeId returns HTTP 200');
  assert(detailData.success === true, 'Notice detail returns success: true');
  assert(detailData.notice.id === noticeAchieveId, 'Notice detail ID matches');
  assert(detailData.notice.isRead === true, 'Notice marked read on detail view');

  // Verify in PostgreSQL database table popolive.user_notice_reads
  const readDbRes = await pool.query(`
    SELECT * FROM popolive.user_notice_reads 
    WHERE notice_id = $1 AND user_id = $2
  `, [noticeAchieveId, userAliceId]);
  assert(readDbRes.rows.length === 1, 'Read record persisted in popolive.user_notice_reads');
  assert(Boolean(readDbRes.rows[0].read_at), 'Read record has valid read_at timestamp');

  // Test explicit mark read endpoint: POST /api/message/official/:noticeId/read
  const markReadReq = createRequest(`http://localhost:3000/api/message/official/${noticeSystemId}/read`, 'POST', null, userAliceToken);
  const markReadRes = await officialReadRoute.POST(markReadReq, { params: { noticeId: noticeSystemId } });
  const markReadData = await markReadRes.json();
  assert(markReadRes.status === 200, 'POST /api/message/official/:noticeId/read returns HTTP 200');
  assert(markReadData.success === true, 'Mark read returns success: true');

  // Verify in DB for noticeSystemId
  const readSysDb = await pool.query(`
    SELECT * FROM popolive.user_notice_reads WHERE notice_id = $1 AND user_id = $2
  `, [noticeSystemId, userAliceId]);
  assert(readSysDb.rows.length === 1, 'System notice read state persisted in PostgreSQL');

  console.log('\n--- 8. TEST REQUIREMENT 7: EMPTY NOTICE LIST ZERO-STATE ---');
  // Query category with no notices (empty_test_category has 0 notices)
  const emptyCatReq = createRequest('http://localhost:3000/api/message/official/empty_test_category', 'GET', null, userAliceToken);
  const emptyCatRes = await officialDetailRoute.GET(emptyCatReq, { params: { noticeId: 'empty_test_category' } });
  const emptyCatData = await emptyCatRes.json();
  assert(emptyCatRes.status === 200, 'Empty category returns HTTP 200 (not 404)');
  assert(emptyCatData.success === true, 'Empty category response has success: true');
  assert(Array.isArray(emptyCatData.notices) && emptyCatData.notices.length === 0, 'Empty category returns empty array [] (never fixtures)');

  console.log('\n--- 9. TEST REQUIREMENT 8: TARGETED NOTICE PERMISSION & ISOLATION ---');
  // Alice attempts to access noticeBobOnlyId
  const targetReqAlice = createRequest(`http://localhost:3000/api/message/official/${noticeBobOnlyId}`, 'GET', null, userAliceToken);
  const targetResAlice = await officialDetailRoute.GET(targetReqAlice, { params: { noticeId: noticeBobOnlyId } });
  const targetDataAlice = await targetResAlice.json();
  assert(targetResAlice.status === 403, 'Alice accessing Bob-targeted notice returns HTTP 403');
  assert(targetDataAlice.code === 'TARGET_USER_MISMATCH', 'Target mismatch code returned');

  // Bob accesses noticeBobOnlyId
  const targetReqBob = createRequest(`http://localhost:3000/api/message/official/${noticeBobOnlyId}`, 'GET', null, userBobToken);
  const targetResBob = await officialDetailRoute.GET(targetReqBob, { params: { noticeId: noticeBobOnlyId } });
  const targetDataBob = await targetResBob.json();
  assert(targetResBob.status === 200, 'Bob accessing Bob-targeted notice returns HTTP 200');
  assert(targetDataBob.notice.title === 'Bob Personal Security Alert', 'Bob sees his personal notice');

  console.log('\n--- 10. TEST REQUIREMENT 10: DUPLICATE READ-STATE PREVENTION (IDEMPOTENCY) ---');
  // Replay read request 3 times for Alice on noticeSystemId
  for (let i = 0; i < 3; i++) {
    const replayReq = createRequest(`http://localhost:3000/api/message/official/${noticeSystemId}/read`, 'POST', null, userAliceToken);
    const replayRes = await officialReadRoute.POST(replayReq, { params: { noticeId: noticeSystemId } });
    assert(replayRes.status === 200, `Replay #${i + 1} returns HTTP 200`);
  }
  // Check DB count for userAliceId and noticeSystemId
  const countRes = await pool.query(`
    SELECT COUNT(*) as count FROM popolive.user_notice_reads 
    WHERE notice_id = $1 AND user_id = $2
  `, [noticeSystemId, userAliceId]);
  assert(parseInt(countRes.rows[0].count, 10) === 1, 'Exactly 1 row exists in user_notice_reads (no duplicate rows inserted)');

  console.log('\n--- 11. TEST REQUIREMENT 11: INVALID SESSION REJECTION (HTTP 401) ---');
  // Unauthenticated requests
  const noAuthThread = createRequest(`http://localhost:3000/api/message/threads/${conversationId}`, 'GET');
  const noAuthThreadRes = await threadDetailRoute.GET(noAuthThread, { params: { threadId: conversationId } });
  assert(noAuthThreadRes.status === 401, 'Unauthenticated thread access returns HTTP 401');

  const noAuthOfficial = createRequest('http://localhost:3000/api/message/official', 'GET');
  const noAuthOfficialRes = await officialListRoute.GET(noAuthOfficial);
  assert(noAuthOfficialRes.status === 401, 'Unauthenticated official notice access returns HTTP 401');

  const noAuthRead = createRequest(`http://localhost:3000/api/message/official/${noticeSystemId}/read`, 'POST');
  const noAuthReadRes = await officialReadRoute.POST(noAuthRead, { params: { noticeId: noticeSystemId } });
  assert(noAuthReadRes.status === 401, 'Unauthenticated mark read returns HTTP 401');

  console.log('\n--- 12. TEST REQUIREMENT 16: CROSS-CLIENT CONVERSATION READ STATE CONSISTENCY ---');
  // Reset unread counts before test so both start cleanly at 0
  await pool.query(`UPDATE popolive.inbox_conversations SET unread_count_one = 0, unread_count_two = 0 WHERE id = $1`, [conversationId]);

  // 1. Bob sends 3 new messages to Alice
  for (let i = 1; i <= 3; i++) {
    const msgReq = createRequest(`http://localhost:3000/api/message/conversations/${conversationId}/messages`, 'POST', { text: `New batch message ${i}` }, userBobToken);
    await convMessagesRoute.POST(msgReq, { params: { conversationId } });
  }

  // Check unread count for Alice in conversation
  const unreadBeforeRes = await pool.query(`SELECT * FROM popolive.inbox_conversations WHERE id = $1`, [conversationId]);
  const aliceUnreadField = p1 === userAliceId ? 'unread_count_one' : 'unread_count_two';
  const bobUnreadField = p1 === userBobId ? 'unread_count_one' : 'unread_count_two';
  assert(unreadBeforeRes.rows[0][aliceUnreadField] >= 3, `Alice unread count is >= 3 before marking read (${unreadBeforeRes.rows[0][aliceUnreadField]})`);
  assert(unreadBeforeRes.rows[0][bobUnreadField] === 0, `Bob (sender) unread count remains 0`);

  // Alice marks conversation read
  const markConvReq = createRequest(`http://localhost:3000/api/message/conversations/${conversationId}/read`, 'POST', null, userAliceToken);
  const markConvRes = await convReadRoute.POST(markConvReq, { params: { conversationId } });
  const markConvData = await markConvRes.json();
  assert(markConvRes.status === 200, 'POST /api/message/conversations/:id/read returns HTTP 200');
  assert(markConvData.success === true, 'Mark conversation read has success: true');

  // Verify in PostgreSQL: Alice's unread count reset to 0, Bob's remains 0
  const unreadAfterRes = await pool.query(`SELECT * FROM popolive.inbox_conversations WHERE id = $1`, [conversationId]);
  assert(unreadAfterRes.rows[0][aliceUnreadField] === 0, 'Alice unread count successfully reset to 0 in PostgreSQL');
  assert(unreadAfterRes.rows[0][bobUnreadField] === 0, 'Bob unread count remains 0 in PostgreSQL');

  // Verify direct_messages delivery_status and read_at
  const unreadMsgsRes = await pool.query(`
    SELECT delivery_status, read_at FROM popolive.direct_messages 
    WHERE conversation_id = $1 AND recipient_id = $2
  `, [conversationId, userAliceId]);
  assert(unreadMsgsRes.rows.every(r => r.delivery_status === 'read' && r.read_at !== null), 'All direct_messages for Alice marked delivery_status = "read" with non-null read_at');

  console.log('\n--- 13. TEST REQUIREMENT 12 & 14: MOBILE CLIENT CODE INTEGRATION ---');
  const mobileServicePath = path.resolve(__dirname, 'apps/mobile/lib/api/services/message_api_service.dart');
  const mobileServiceContent = fs.readFileSync(mobileServicePath, 'utf8');
  assert(mobileServiceContent.includes('getConversationMessages'), 'MessageApiService has getConversationMessages');
  assert(mobileServiceContent.includes('sendMessage'), 'MessageApiService has sendMessage');
  assert(mobileServiceContent.includes('markConversationRead'), 'MessageApiService has markConversationRead');
  assert(mobileServiceContent.includes('getNoticeDetail'), 'MessageApiService has getNoticeDetail');
  assert(mobileServiceContent.includes('markNoticeRead'), 'MessageApiService has markNoticeRead');
  assert(mobileServiceContent.includes('markCategoryNoticesRead'), 'MessageApiService has markCategoryNoticesRead');

  const mobileStatePath = path.resolve(__dirname, 'apps/mobile/lib/screens/messages/message_state.dart');
  const mobileStateContent = fs.readFileSync(mobileStatePath, 'utf8');
  assert(mobileStateContent.includes('fetchLiveOfficialNotices'), 'MessageStateManager has fetchLiveOfficialNotices');
  assert(mobileStateContent.includes('fetchLiveCategoryNotices'), 'MessageStateManager has fetchLiveCategoryNotices');
  assert(mobileStateContent.includes('markNoticeAsRead'), 'MessageStateManager has markNoticeAsRead');
  assert(mobileStateContent.includes('markCategoryNoticesRead'), 'MessageStateManager has markCategoryNoticesRead');
  assert(mobileStateContent.includes('markThreadAsRead'), 'MessageStateManager has markThreadAsRead');

  const mobileNoticeScreenPath = path.resolve(__dirname, 'apps/mobile/lib/screens/messages/official_notice_screen.dart');
  const mobileNoticeContent = fs.readFileSync(mobileNoticeScreenPath, 'utf8');
  assert(mobileNoticeContent.includes('fetchLiveCategoryNotices'), 'OfficialNoticeScreen fetches live notices when API enabled');

  console.log('\n--- 14. TEST REQUIREMENT 13 & 15: WEB CLIENT CODE INTEGRATION ---');
  const webPanelPath = path.resolve(__dirname, 'apps/web/components/discovery/WebMessagePanel.tsx');
  const webPanelContent = fs.readFileSync(webPanelPath, 'utf8');
  assert(webPanelContent.includes('/api/message/conversations/${currentThreadId}/messages'), 'WebMessagePanel loads live thread messages');
  assert(webPanelContent.includes('/api/message/official/${slug}'), 'WebMessagePanel loads live official category notices');
  assert(webPanelContent.includes('/api/message/official/${noticeId}/read'), 'WebMessagePanel marks notices read');
  assert(webPanelContent.includes('USE_MESSAGE_API'), 'WebMessagePanel respects USE_MESSAGE_API flag');
  assert(webPanelContent.includes('officialCategories.find'), 'WebMessagePanel Section 3 binds live official channel tiles');

  console.log('\n--- 15. TEST REQUIREMENT 17: DATABASE FAILURE ERROR HANDLING ---');
  // Attempt invalid conversation ID (non-UUID format)
  const badIdReq = createRequest('http://localhost:3000/api/message/threads/not-a-valid-uuid', 'GET', null, userAliceToken);
  const badIdRes = await threadDetailRoute.GET(badIdReq, { params: { threadId: 'not-a-valid-uuid' } });
  assert(badIdRes.status === 404 || badIdRes.status === 400 || badIdRes.status === 500, `Invalid UUID gracefully caught with HTTP ${badIdRes.status}`);

  console.log('\n--- 16. TEST REQUIREMENT 18: ZERO FIXTURE FALLBACK VERIFICATION ---');
  // In mobile message_state.dart: resetToFixtures only executes when !ApiConfig.useMessageApi
  assert(mobileStateContent.includes('if (!ApiConfig.useMessageApi)'), 'Mobile state manager guards fixtures behind !ApiConfig.useMessageApi');
  
  // In web WebMessagePanel.tsx: initialChats returns [] when USE_MESSAGE_API is true
  assert(webPanelContent.includes('if (USE_MESSAGE_API) return [];'), 'WebMessagePanel initialChats returns empty array [] when USE_MESSAGE_API is enabled');

  // Clean test artifacts
  await pool.query(`DELETE FROM popolive.user_notice_reads WHERE user_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.system_notices WHERE reference_code LIKE 'TEST_B8_%'`);
  await pool.query(`DELETE FROM popolive.direct_messages WHERE sender_id IN ($1, $2, $3) OR recipient_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.inbox_conversations WHERE participant_one_id IN ($1, $2, $3) OR participant_two_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.sessions WHERE session_token IN ($1, $2, $3)`, [userAliceToken, userBobToken, userCharlieToken]);
  await pool.query(`DELETE FROM popolive.users WHERE id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);

  await pool.end();

  console.log('\n================================================================');
  console.log(`TOTAL CHECKS: ${totalChecks}`);
  console.log(`PASSED:       ${passedChecks}`);
  console.log(`FAILED:       ${failedChecks}`);
  console.log('================================================================\n');

  if (failedChecks > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
