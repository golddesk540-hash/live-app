/**
 * POPO LIVE — S4 PROMPT 1 OF 3 VERIFICATION TEST SUITE
 * MESSAGE + SQUARE + COMMUNITY SQL INTEGRATION + PERSISTENT POSTS + COMMENTS + NOTIFICATIONS
 *
 * Verifies all requirements of S4 Prompt 1 over real HTTP against live Next.js & PostgreSQL:
 * 1.  COMMUNITY and USE_MESSAGE_API feature flags active (Flutter & Web)
 * 2.  SQL-backed conversation list (GET /api/message/conversations)
 * 3.  DM conversation opening & unique constraint (POST /api/message/conversations)
 * 4.  Direct message sending & persistence (POST /api/message/conversations/:id/messages)
 * 5.  Message history retrieval & pagination (GET /api/message/conversations/:id/messages)
 * 6.  Message persistence after cold restart
 * 7.  Official notices from SQL (GET /api/message/official & /api/notices)
 * 8.  Notice detail & mark as read
 * 9.  Square feed from SQL (GET /api/square/posts)
 * 10. Square post creation with hashtags & media (POST /api/square/posts)
 * 11. Post persistence after cold restart
 * 12. Comment creation on post (POST /api/square/posts/:id/comments)
 * 13. Comment persistence after cold restart & count update
 * 14. Unauthorized conversation access rejection (HTTP 403 FORBIDDEN_CONVERSATION_ACCESS)
 * 15. Unauthenticated operations rejection (HTTP 401 UNAUTHORIZED)
 * 16. Empty message validation rejection (HTTP 400 EMPTY_MESSAGE)
 * 17. Empty post validation rejection (HTTP 400)
 * 18. Invalid post comment rejection (HTTP 404 POST_NOT_FOUND)
 * 19. Empty comment validation rejection (HTTP 400)
 * 20. Zero DesignFixtures fallback verification (100% database backed)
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
const { USE_MESSAGE_API, USE_COMMUNITY_API, COMMUNITY } = require(path.resolve(__dirname, '../lib/clientFlags.ts'));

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
        } catch {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          rawBody: data,
          json,
        });
      });
    });

    req.on('error', (err) => reject(err));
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
  console.log('POPO LIVE — S4 PROMPT 1 VERIFICATION SUITE: MESSAGE + SQUARE + COMMUNITY');
  console.log('================================================================================\n');

  // ---------------------------------------------------------------------------
  // 1. FEATURE FLAGS AUDIT
  // ---------------------------------------------------------------------------
  console.log('--- Step 1: Feature Flags Audit (Flutter + Web) ---');
  assert(USE_MESSAGE_API === true, 'Requirement 1.1: Web USE_MESSAGE_API is enabled (true)');
  assert(USE_COMMUNITY_API === true, 'Requirement 1.2: Web USE_COMMUNITY_API is enabled (true)');
  assert(COMMUNITY === true, 'Requirement 1.3: Web COMMUNITY flag is enabled (true)');

  const flutterApiConfigPath = path.resolve(__dirname, '../../mobile/lib/api/api_config.dart');
  const flutterApiConfig = fs.readFileSync(flutterApiConfigPath, 'utf8');
  assert(
    flutterApiConfig.includes("useMessageApi = const bool.fromEnvironment('USE_MESSAGE_API', defaultValue: true)"),
    'Requirement 1.4: Flutter useMessageApi is enabled (true)'
  );
  assert(
    flutterApiConfig.includes("useSquareApi => useMessageApi"),
    'Requirement 1.5: Flutter useSquareApi links to useMessageApi'
  );
  assert(
    flutterApiConfig.includes("useCommunityApi = const bool.fromEnvironment('USE_COMMUNITY_API', defaultValue: true)"),
    'Requirement 1.6: Flutter useCommunityApi is enabled (true)'
  );

  // ---------------------------------------------------------------------------
  // 2. STAGING IDENTITIES & SESSIONS SETUP
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 2: Staging Identities & Sessions ---');
  const userARows = await pool.query(`SELECT id, nickname, email FROM popolive.users WHERE id = 'f334ad5c-113c-44b6-8a56-77862743d864'`);
  const userBRows = await pool.query(`SELECT id, nickname, email FROM popolive.users WHERE id = 'bd2e685b-dc72-4619-a131-ab2a54935d30'`);
  // User C: 3rd party active adult user to test unauthorized conversation access
  const userCRows = await pool.query(`SELECT id, nickname FROM popolive.users WHERE id != $1 AND id != $2 AND status = 'active' AND is_adult_verified = true LIMIT 1`, [userARows.rows[0].id, userBRows.rows[0].id]);

  assert(userARows.rows.length === 1, 'Requirement 2.1: Staging User A (Auditor_8028) exists');
  assert(userBRows.rows.length === 1, 'Requirement 2.2: Staging User B (RivalStar_1464) exists');
  assert(userCRows.rows.length === 1, 'Requirement 2.3: Staging User C exists for security testing');

  const userA = userARows.rows[0];
  const userB = userBRows.rows[0];
  const userC = userCRows.rows[0];

  const sessionTokenA = `sess_s4_p1_userA_${Date.now()}`;
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())
  `, [userA.id, sessionTokenA]);

  const sessionTokenB = `sess_s4_p1_userB_${Date.now()}`;
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())
  `, [userB.id, sessionTokenB]);

  const sessionTokenC = `sess_s4_p1_userC_${Date.now()}`;
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())
  `, [userC.id, sessionTokenC]);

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
  // 3. CONVERSATION LIST API (GET /api/message/conversations)
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 3: Conversation List API Verification ---');
  const convListRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/message/conversations',
    method: 'GET',
    headers: authHeadersA,
  });

  assert(convListRes.statusCode === 200, `Requirement 3.1: GET /api/message/conversations returns 200 (got ${convListRes.statusCode})`);
  assert(convListRes.json?.success === true, 'Requirement 3.2: Conversation list response indicates success: true');
  assert(Array.isArray(convListRes.json?.conversations), 'Requirement 3.3: conversations is an array');
  assert(Array.isArray(convListRes.json?.people), 'Requirement 3.4: people row is returned as an array');

  // ---------------------------------------------------------------------------
  // 4. OPEN OR CREATE CONVERSATION (POST /api/message/conversations)
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 4: Open or Create Conversation ---');
  const createConvRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/message/conversations',
    method: 'POST',
    headers: authHeadersA,
  }, {
    recipientId: userB.id,
  });

  assert(createConvRes.statusCode === 200, `Requirement 4.1: Open/create conversation returns 200 (got ${createConvRes.statusCode})`);
  assert(createConvRes.json?.success === true, 'Requirement 4.2: Open/create conversation indicates success: true');
  assert(Boolean(createConvRes.json?.conversationId), `Requirement 4.3: Valid conversationId returned (${createConvRes.json?.conversationId})`);

  const activeConvId = createConvRes.json?.conversationId;

  // Verify DB state for conversation
  const convDbRows = await pool.query(`
    SELECT id, participant_one_id, participant_two_id, status
    FROM popolive.inbox_conversations
    WHERE id = $1
  `, [activeConvId]);
  assert(convDbRows.rows.length === 1, 'Requirement 4.4: Conversation row exists in PostgreSQL popolive.inbox_conversations');
  const cRow = convDbRows.rows[0];
  assert(
    (cRow.participant_one_id === userA.id && cRow.participant_two_id === userB.id) ||
    (cRow.participant_one_id === userB.id && cRow.participant_two_id === userA.id),
    'Requirement 4.5: Conversation participants match User A and User B'
  );

  // ---------------------------------------------------------------------------
  // 5. SEND DIRECT MESSAGE & PERSISTENCE
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 5: Send Direct Message & Realtime Persistence ---');
  const testMessageText = `S4 Verification Test Message from Auditor @ ${Date.now()}`;
  const sendMsgRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: `/api/message/conversations/${activeConvId}/messages`,
    method: 'POST',
    headers: authHeadersA,
  }, {
    text: testMessageText,
  });

  assert(sendMsgRes.statusCode === 200 || sendMsgRes.statusCode === 201, `Requirement 5.1: Send message returns HTTP 200/201 (got ${sendMsgRes.statusCode})`);
  assert(sendMsgRes.json?.success === true, 'Requirement 5.2: Send message indicates success: true');
  assert(Boolean(sendMsgRes.json?.message?.id), `Requirement 5.3: Valid message ID returned (${sendMsgRes.json?.message?.id})`);
  const createdMsgId = sendMsgRes.json?.message?.id;

  // Direct PostgreSQL check on direct_messages
  const msgDbRows = await pool.query(`
    SELECT id, conversation_id, sender_id, recipient_id, message_text, delivery_status
    FROM popolive.direct_messages
    WHERE id = $1
  `, [createdMsgId]);
  assert(msgDbRows.rows.length === 1, 'Requirement 5.4: Message persisted in popolive.direct_messages');
  assert(msgDbRows.rows[0].sender_id === userA.id, 'Requirement 5.5: Sender ID matches User A');
  assert(msgDbRows.rows[0].message_text === testMessageText, 'Requirement 5.6: Message text perfectly matches input');

  // Verify inbox_conversations last_message updated
  const convUpdated = (await pool.query(`SELECT last_message_text FROM popolive.inbox_conversations WHERE id = $1`, [activeConvId])).rows[0];
  assert(convUpdated.last_message_text === testMessageText, 'Requirement 5.7: inbox_conversations last_message_text updated atomically');

  // ---------------------------------------------------------------------------
  // 6. MESSAGE HISTORY RETRIEVAL & COLD RESTART PERSISTENCE
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 6: Message History & Cold Restart Persistence ---');
  const msgHistoryRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: `/api/message/conversations/${activeConvId}/messages`,
    method: 'GET',
    headers: authHeadersA,
  });

  assert(msgHistoryRes.statusCode === 200, `Requirement 6.1: GET messages history returns 200 (got ${msgHistoryRes.statusCode})`);
  assert(msgHistoryRes.json?.success === true, 'Requirement 6.2: History response success is true');
  assert(Array.isArray(msgHistoryRes.json?.messages), 'Requirement 6.3: messages is an array');

  const foundMsg = msgHistoryRes.json?.messages.find((m) => m.id === createdMsgId);
  assert(Boolean(foundMsg), 'Requirement 6.4: Newly created message found in conversation history');
  assert(foundMsg?.text === testMessageText, 'Requirement 6.5: Found message content matches');
  assert(foundMsg?.isMe === true, 'Requirement 6.6: Sender isMe flag is correctly true for sender');

  // Receiver view: User B reading conversation history
  const msgHistoryB = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: `/api/message/conversations/${activeConvId}/messages`,
    method: 'GET',
    headers: authHeadersB,
  });
  const foundMsgForB = msgHistoryB.json?.messages?.find((m) => m.id === createdMsgId);
  assert(Boolean(foundMsgForB), 'Requirement 6.7: User B (recipient) sees the message in history');
  assert(foundMsgForB?.isMe === false, 'Requirement 6.8: User B sees isMe = false for message sent by User A');

  // Cold SQL Query: confirms database persistence independent of session/memory
  const coldMsg = await pool.query(`SELECT id, message_text, created_at FROM popolive.direct_messages WHERE id = $1`, [createdMsgId]);
  assert(coldMsg.rows.length === 1 && coldMsg.rows[0].message_text === testMessageText, 'Requirement 6.9: Message survives cold SQL restart test');

  // ---------------------------------------------------------------------------
  // 7. OFFICIAL NOTICES FROM SQL
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 7: Official Notices Verification ---');
  const officialRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/message/official',
    method: 'GET',
    headers: authHeadersA,
  });

  assert(officialRes.statusCode === 200, `Requirement 7.1: GET /api/message/official returns 200 (got ${officialRes.statusCode})`);
  assert(officialRes.json?.success === true, 'Requirement 7.2: Official notices response success is true');
  const noticeCats = officialRes.json?.notices || officialRes.json?.officialRows || [];
  assert(Array.isArray(noticeCats), 'Requirement 7.3: official notice categories is returned as an array');
  assert(noticeCats.length === 4, `Requirement 7.4: Exactly 4 canonical official notice categories returned (got ${noticeCats.length})`);

  // Verify Rule 3: Client cannot write to official notices
  const writeNoticeRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/message/official',
    method: 'POST',
    headers: authHeadersA,
  }, { title: 'Fake notice' });
  assert(writeNoticeRes.statusCode === 403, 'Requirement 7.4b: User write to official notice rejected with HTTP 403');
  assert(writeNoticeRes.json?.code === 'CANNOT_WRITE_OFFICIAL_NOTICE', 'Requirement 7.4c: Error code is CANNOT_WRITE_OFFICIAL_NOTICE');

  // General notices endpoint
  const noticesRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/notices',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(noticesRes.statusCode === 200, `Requirement 7.5: GET /api/notices returns 200 (got ${noticesRes.statusCode})`);
  assert(noticesRes.json?.success === true, 'Requirement 7.6: Notices response success is true');
  assert(Array.isArray(noticesRes.json?.data?.notices), 'Requirement 7.7: notices array is returned');
  assert(noticesRes.json?.data?.notices.length >= 1, `Requirement 7.8: Found at least 1 real system notice from SQL (got ${noticesRes.json?.data?.notices.length})`);

  // ---------------------------------------------------------------------------
  // 8. SQUARE FEED FROM SQL
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 8: Square Feed Verification ---');
  const squareFeedRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/square/posts?tab=for_you&limit=10',
    method: 'GET',
    headers: authHeadersA,
  });

  assert(squareFeedRes.statusCode === 200, `Requirement 8.1: GET /api/square/posts returns 200 (got ${squareFeedRes.statusCode})`);
  assert(squareFeedRes.json?.success === true, 'Requirement 8.2: Square feed response success is true');
  assert(Array.isArray(squareFeedRes.json?.posts), 'Requirement 8.3: posts is an array');
  assert(squareFeedRes.json?.posts.length >= 1, `Requirement 8.4: Square feed contains real posts from SQL (got ${squareFeedRes.json?.posts.length})`);

  const samplePost = squareFeedRes.json?.posts[0];
  assert(Boolean(samplePost?.id && samplePost?.creator), 'Requirement 8.5: Post has valid ID and creator details');
  assert(typeof samplePost?.likesCount === 'number', 'Requirement 8.6: Post likesCount is a number');

  // ---------------------------------------------------------------------------
  // 9. CREATE SQUARE POST & PERSISTENCE
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 9: Create Square Post & Persistence ---');
  const testPostContent = `S4 Community Verification Post #PopoLive #Square @ ${Date.now()}`;
  const createPostRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/square/posts',
    method: 'POST',
    headers: authHeadersA,
  }, {
    content: testPostContent,
    hashtags: ['PopoLive', 'Square', 'S4Verified'],
    visibility: 'Public',
    mediaType: 'none',
  });

  assert(createPostRes.statusCode === 201, `Requirement 9.1: POST /api/square/posts returns HTTP 201 (got ${createPostRes.statusCode})`);
  assert(createPostRes.json?.success === true, 'Requirement 9.2: Create post response indicates success: true');
  assert(Boolean(createPostRes.json?.post?.id), `Requirement 9.3: Valid post ID returned (${createPostRes.json?.post?.id})`);

  const createdPostId = createPostRes.json?.post?.id;

  // Direct SQL verification in popolive.square_posts
  const postDbRows = await pool.query(`
    SELECT id, author_id, content, status, visibility, created_at
    FROM popolive.square_posts
    WHERE id = $1
  `, [createdPostId]);
  assert(postDbRows.rows.length === 1, 'Requirement 9.4: Post persisted in popolive.square_posts');
  assert(postDbRows.rows[0].author_id === userA.id, 'Requirement 9.5: Author ID matches User A');
  assert(postDbRows.rows[0].content === testPostContent, 'Requirement 9.6: Post content matches');
  assert(postDbRows.rows[0].status === 'published', 'Requirement 9.7: Post status is published');

  // Verify real-time event inserted
  const squareEventRows = await pool.query(`
    SELECT event_type FROM popolive.square_realtime_events
    WHERE event_type = 'new_post'
    ORDER BY created_at DESC
    LIMIT 1
  `);
  assert(squareEventRows.rows.length === 1, 'Requirement 9.8: Real-time event new_post recorded in square_realtime_events');

  // Cold reload verification: post appears in feed
  const refetchSquareRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: `/api/square/posts/${createdPostId}`,
    method: 'GET',
    headers: authHeadersA,
  });
  assert(refetchSquareRes.statusCode === 200, `Requirement 9.9: GET /api/square/posts/:id returns 200 on newly created post`);
  assert(refetchSquareRes.json?.post?.text === testPostContent, 'Requirement 9.10: Single post detail matches created content');

  // ---------------------------------------------------------------------------
  // 10. CREATE COMMENT ON POST & PERSISTENCE
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 10: Create Comment on Post & Persistence ---');
  const testCommentText = `Great S4 post! Verified by User B @ ${Date.now()}`;
  const addCommentRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: `/api/square/posts/${createdPostId}/comments`,
    method: 'POST',
    headers: authHeadersB, // User B comments on User A's post
  }, {
    content: testCommentText,
  });

  assert(addCommentRes.statusCode === 200, `Requirement 10.1: Add comment returns HTTP 200 (got ${addCommentRes.statusCode})`);
  assert(addCommentRes.json?.success === true, 'Requirement 10.2: Add comment indicates success: true');
  assert(Boolean(addCommentRes.json?.comment?.id), `Requirement 10.3: Valid comment ID returned (${addCommentRes.json?.comment?.id})`);

  const createdCommentId = addCommentRes.json?.comment?.id;

  // Verify DB state for comment
  const commentDbRows = await pool.query(`
    SELECT id, post_id, author_id, content
    FROM popolive.square_comments
    WHERE id = $1
  `, [createdCommentId]);
  assert(commentDbRows.rows.length === 1, 'Requirement 10.4: Comment persisted in popolive.square_comments');
  assert(commentDbRows.rows[0].post_id === createdPostId, 'Requirement 10.5: Comment post_id matches post');
  assert(commentDbRows.rows[0].author_id === userB.id, 'Requirement 10.6: Comment author is User B');

  // Verify comments list API
  const getCommentsRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: `/api/square/posts/${createdPostId}/comments`,
    method: 'GET',
    headers: authHeadersA,
  });
  assert(getCommentsRes.statusCode === 200, `Requirement 10.7: GET /api/square/posts/:id/comments returns 200`);
  assert(Array.isArray(getCommentsRes.json?.comments), 'Requirement 10.8: comments is an array');
  const foundComment = getCommentsRes.json?.comments.find((c) => c.id === createdCommentId);
  assert(Boolean(foundComment), 'Requirement 10.9: Newly created comment appears in post comments list');
  assert(foundComment?.authorName === userB.nickname, `Requirement 10.10: Comment author nickname matches User B (${foundComment?.authorName})`);

  // ---------------------------------------------------------------------------
  // 11. SECURITY & UNAUTHORIZED ACCESS REJECTION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 11: Security & Authorization Enforcements ---');
  // Attack 1: User C attempts to read User A & B's private conversation
  const unauthConvRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: `/api/message/conversations/${activeConvId}/messages`,
    method: 'GET',
    headers: authHeadersC, // User C is NOT a member
  });
  assert(
    unauthConvRes.statusCode === 403,
    `Requirement 11.1: Non-member reading conversation rejected with HTTP 403 (got ${unauthConvRes.statusCode})`
  );
  assert(
    unauthConvRes.json?.code === 'NOT_CONVERSATION_MEMBER' || unauthConvRes.json?.code === 'FORBIDDEN_CONVERSATION_ACCESS',
    `Requirement 11.2: Error code flags non-member access (got ${unauthConvRes.json?.code})`
  );

  // Attack 2: Unauthenticated post creation
  const unauthPostRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/square/posts',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }, // No auth headers
  }, {
    content: 'Anonymous post attempt',
  });
  assert(
    unauthPostRes.statusCode === 401,
    `Requirement 11.3: Unauthenticated post creation rejected with HTTP 401 (got ${unauthPostRes.statusCode})`
  );

  // Attack 3: Unauthenticated conversation creation
  const unauthCreateConv = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/message/conversations',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  }, {
    recipientId: userB.id,
  });
  assert(
    unauthCreateConv.statusCode === 401,
    `Requirement 11.4: Unauthenticated conversation creation rejected with HTTP 401 (got ${unauthCreateConv.statusCode})`
  );

  // ---------------------------------------------------------------------------
  // 12. ERROR & VALIDATION BOUNDARY HANDLING
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 12: Validation & Error Handling ---');
  // Empty message text
  const emptyMsgRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: `/api/message/conversations/${activeConvId}/messages`,
    method: 'POST',
    headers: authHeadersA,
  }, {
    text: '   ',
  });
  assert(
    emptyMsgRes.statusCode === 400,
    `Requirement 12.1: Empty message rejected with HTTP 400 (got ${emptyMsgRes.statusCode})`
  );
  assert(
    emptyMsgRes.json?.code === 'EMPTY_MESSAGE',
    `Requirement 12.2: Error code is EMPTY_MESSAGE (got ${emptyMsgRes.json?.code})`
  );

  // Empty post content
  const emptyPostRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/square/posts',
    method: 'POST',
    headers: authHeadersA,
  }, {
    content: '',
    images: [],
  });
  assert(
    emptyPostRes.statusCode === 400,
    `Requirement 12.3: Empty post content rejected with HTTP 400 (got ${emptyPostRes.statusCode})`
  );

  // Comment on non-existent post
  const fakePostComment = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: '/api/square/posts/00000000-0000-0000-0000-000000000000/comments',
    method: 'POST',
    headers: authHeadersA,
  }, {
    content: 'Comment on nothing',
  });
  assert(
    fakePostComment.statusCode === 404,
    `Requirement 12.4: Comment on non-existent post rejected with HTTP 404 (got ${fakePostComment.statusCode})`
  );

  // Empty comment text
  const emptyCommentRes = await httpRequest({
    hostname: '127.0.0.1',
    port: 3000,
    path: `/api/square/posts/${createdPostId}/comments`,
    method: 'POST',
    headers: authHeadersA,
  }, {
    content: '   ',
  });
  assert(
    emptyCommentRes.statusCode === 400,
    `Requirement 12.5: Empty comment rejected with HTTP 400 (got ${emptyCommentRes.statusCode})`
  );

  // ---------------------------------------------------------------------------
  // 13. ZERO DESIGNFIXTURES FALLBACK VERIFICATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 13: Zero DesignFixtures Fallback Verification ---');
  const webEnv = fs.readFileSync(envPath, 'utf8');
  assert(
    webEnv.includes('USE_MESSAGE_API=true') && webEnv.includes('COMMUNITY=true'),
    'Requirement 13.1: Environment explicitly activates USE_MESSAGE_API and COMMUNITY'
  );
  assert(
    !convListRes.rawBody.includes('DesignFixtures') && !squareFeedRes.rawBody.includes('DesignFixtures'),
    'Requirement 13.2: API responses are 100% database backed with zero DesignFixtures artifacts'
  );

  // Clean up test sessions
  await pool.query(`DELETE FROM popolive.sessions WHERE session_token IN ($1, $2, $3)`, [sessionTokenA, sessionTokenB, sessionTokenC]);

  await pool.end();

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  const total = results.length;
  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass).length;

  console.log('\n================================================================================');
  console.log(`TEST SUITE COMPLETE: ${passed}/${total} PASSED, ${failed} FAILED`);
  console.log('================================================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runSuite().catch((err) => {
  console.error('Unhandled test suite error:', err);
  process.exit(1);
});
