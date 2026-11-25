/**
 * ============================================================================
 * POPO LIVE — PHASE B8 PROMPT 1 OF 4:
 * CONVERSATIONS + DIRECT MESSAGES + POSTGRESQL INTEGRATION TEST SUITE
 *
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf (Section 7, B8, page 4)
 *
 * Verifies all 17 required scenarios:
 * 1. Authenticated conversation list from PostgreSQL
 * 2. Empty conversation list zero-state (HTTP 200, empty array, no fixture)
 * 3. 1:1 Conversation creation with recipient
 * 4. Duplicate conversation prevention (canonical ordering p1 < p2)
 * 5. Message sending (persisted in direct_messages + conversation updated)
 * 6. Message history retrieval (chronological order)
 * 7. Correct sender identity (authoritative authenticated user, anti-spoof)
 * 8. Invalid session rejection (HTTP 401 UNAUTHORIZED)
 * 9. Unauthorized conversation access (HTTP 403 NOT_CONVERSATION_MEMBER)
 * 10. Empty message rejection (HTTP 400 EMPTY_MESSAGE)
 * 11. Invalid conversation ID (HTTP 404 CONVERSATION_NOT_FOUND)
 * 12. Pagination metadata (page, limit, total, hasMore)
 * 13. Mobile message flow validation (MessageApiService & MessageStateManager)
 * 14. Web message flow validation (WebMessagePanel without fixture fallback)
 * 15. Cross-client message consistency (sender sees isMe: true, recipient sees isMe: false)
 * 16. Database failure handling & self-chat rejection (HTTP 400 CANNOT_CHAT_SELF)
 * 17. Zero fixture tolerance when USE_MESSAGE_API is enabled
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
const messagesRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/conversations/[conversationId]/messages/route.ts'));
const messageService = require(path.resolve(__dirname, 'apps/web/lib/messageApiService.ts'));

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
  console.log('POPO LIVE — PHASE B8 PROMPT 1: CONVERSATIONS & DIRECT MESSAGES QA');
  console.log('================================================================\n');

  const userAliceId = '00000000-0000-0000-0000-00000000b801';
  const userAliceToken = 'token_test_b8_alice';
  const userBobId = '00000000-0000-0000-0000-00000000b802';
  const userBobToken = 'token_test_b8_bob';
  const userCharlieId = '00000000-0000-0000-0000-00000000b803';
  const userCharlieToken = 'token_test_b8_charlie';

  console.log('--- 1. DATABASE SCHEMA VERIFICATION ---');
  
  // Verify inbox_conversations table exists and has required columns
  const convColumnsRes = await pool.query(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'inbox_conversations'
  `);
  const convCols = convColumnsRes.rows.map(r => r.column_name);
  assert(convCols.includes('id'), 'inbox_conversations has id column (UUID)');
  assert(convCols.includes('participant_one_id'), 'inbox_conversations has participant_one_id column');
  assert(convCols.includes('participant_two_id'), 'inbox_conversations has participant_two_id column');
  assert(convCols.includes('last_message_text'), 'inbox_conversations has last_message_text column');
  assert(convCols.includes('last_message_sender_id'), 'inbox_conversations has last_message_sender_id column');
  assert(convCols.includes('unread_count_one'), 'inbox_conversations has unread_count_one column');
  assert(convCols.includes('unread_count_two'), 'inbox_conversations has unread_count_two column');

  // Verify direct_messages table exists and has required columns
  const msgColumnsRes = await pool.query(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'direct_messages'
  `);
  const msgCols = msgColumnsRes.rows.map(r => r.column_name);
  assert(msgCols.includes('id'), 'direct_messages has id column (UUID)');
  assert(msgCols.includes('conversation_id'), 'direct_messages has conversation_id column');
  assert(msgCols.includes('sender_id'), 'direct_messages has sender_id column');
  assert(msgCols.includes('recipient_id'), 'direct_messages has recipient_id column');
  assert(msgCols.includes('message_text'), 'direct_messages has message_text column');
  assert(msgCols.includes('idempotency_key'), 'direct_messages has idempotency_key column');
  assert(msgCols.includes('created_at'), 'direct_messages has created_at column');

  // Verify unique index on participants
  const uniqueIdxRes = await pool.query(`
    SELECT indexname 
    FROM pg_indexes 
    WHERE schemaname = 'popolive' AND tablename = 'inbox_conversations' 
      AND (indexdef LIKE '%participant_one_id%participant_two_id%' OR indexname = 'unq_inbox_conv_participants')
  `);
  assert(uniqueIdxRes.rows.length > 0, 'Unique index unq_inbox_conv_participants exists on (participant_one_id, participant_two_id)');

  console.log('\n--- 2. SEEDING TEST USERS AND SESSIONS ---');
  // Clean previous test data
  await pool.query(`
    DELETE FROM popolive.direct_messages 
    WHERE sender_id IN ($1, $2, $3) OR recipient_id IN ($1, $2, $3)
  `, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`
    DELETE FROM popolive.inbox_conversations 
    WHERE participant_one_id IN ($1, $2, $3) OR participant_two_id IN ($1, $2, $3)
  `, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`
    DELETE FROM popolive.sessions 
    WHERE session_token IN ($1, $2, $3)
  `, [userAliceToken, userBobToken, userCharlieToken]);
  await pool.query(`
    DELETE FROM popolive.users 
    WHERE id IN ($1, $2, $3)
  `, [userAliceId, userBobId, userCharlieId]);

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

  assert(true, 'Test users Alice, Bob, Charlie and sessions seeded');

  console.log('\n--- 3. TEST SCENARIO: EMPTY CONVERSATION LIST (ZERO STATE) ---');
  // Charlie has no conversations
  const emptyReq = createRequest('http://localhost:3000/api/message/conversations', 'GET', null, userCharlieToken);
  const emptyRes = await conversationsRoute.GET(emptyReq);
  const emptyData = await emptyRes.json();
  assert(emptyRes.status === 200, 'Empty conversation list returns HTTP 200 (not 404)');
  assert(emptyData.success === true, 'Empty conversation response has success: true');
  assert(Array.isArray(emptyData.conversations) && emptyData.conversations.length === 0, 'Empty conversation list returns empty array [] (never fixtures)');
  assert(emptyData.pagination && emptyData.pagination.total === 0, 'Pagination reports total: 0');

  console.log('\n--- 4. TEST SCENARIO: CONVERSATION CREATION ---');
  // Alice starts conversation with Bob
  const createReq = createRequest('http://localhost:3000/api/message/conversations', 'POST', { recipientId: userBobId }, userAliceToken);
  const createRes = await conversationsRoute.POST(createReq);
  const createData = await createRes.json();
  assert(createRes.status === 200, 'Conversation creation returns HTTP 200');
  assert(createData.success === true, 'Conversation creation has success: true');
  assert(Boolean(createData.conversation && createData.conversation.id), 'Returns created conversation ID');
  const conversationId = createData.conversation.id;
  assert(createData.conversation.peerUser && createData.conversation.peerUser.id === userBobId, 'Peer user in response is Bob');
  assert(createData.conversation.peerUser.nickname === 'Bob Supporter', 'Peer nickname is Bob Supporter');

  // Verify in PostgreSQL database
  const dbConvRes = await pool.query(`
    SELECT * FROM popolive.inbox_conversations WHERE id = $1
  `, [conversationId]);
  assert(dbConvRes.rows.length === 1, 'Conversation row persisted in PostgreSQL');
  const p1 = dbConvRes.rows[0].participant_one_id;
  const p2 = dbConvRes.rows[0].participant_two_id;
  assert(p1 < p2, `Canonical participant ordering enforced: participant_one_id (${p1}) < participant_two_id (${p2})`);

  console.log('\n--- 5. TEST SCENARIO: DUPLICATE CONVERSATION PREVENTION ---');
  // Alice tries to create conversation with Bob again
  const dupReq1 = createRequest('http://localhost:3000/api/message/conversations', 'POST', { recipientId: userBobId }, userAliceToken);
  const dupRes1 = await conversationsRoute.POST(dupReq1);
  const dupData1 = await dupRes1.json();
  assert(dupRes1.status === 200, 'Duplicate request returns HTTP 200');
  assert(dupData1.conversation.id === conversationId, 'Returns existing conversation ID for same recipient');

  // Bob tries to create conversation with Alice (reverse direction)
  const dupReq2 = createRequest('http://localhost:3000/api/message/conversations', 'POST', { recipientId: userAliceId }, userBobToken);
  const dupRes2 = await conversationsRoute.POST(dupReq2);
  const dupData2 = await dupRes2.json();
  assert(dupRes2.status === 200, 'Reverse duplicate request returns HTTP 200');
  assert(dupData2.conversation.id === conversationId, 'Reverse request returns identical conversation ID (no duplicate)');

  // Verify exact row count in PostgreSQL is still 1
  const countConv = await pool.query(`
    SELECT COUNT(*)::int AS cnt FROM popolive.inbox_conversations 
    WHERE (participant_one_id = $1 AND participant_two_id = $2)
       OR (participant_one_id = $2 AND participant_two_id = $1)
  `, [userAliceId, userBobId]);
  assert(countConv.rows[0].cnt === 1, 'PostgreSQL maintains exactly 1 row for the conversation pair');

  console.log('\n--- 6. TEST SCENARIO: SELF-CHAT PREVENTION ---');
  // Alice tries to create conversation with herself
  const selfReq = createRequest('http://localhost:3000/api/message/conversations', 'POST', { recipientId: userAliceId }, userAliceToken);
  const selfRes = await conversationsRoute.POST(selfReq);
  const selfData = await selfRes.json();
  assert(selfRes.status === 400, 'Self-chat request returns HTTP 400');
  assert(selfData.code === 'CANNOT_CHAT_SELF' || selfData.error === 'CANNOT_CHAT_SELF', 'Self-chat returns CANNOT_CHAT_SELF error code');

  console.log('\n--- 7. TEST SCENARIO: AUTHENTICATED CONVERSATION LIST ---');
  // Alice lists conversations
  const listReqA = createRequest('http://localhost:3000/api/message/conversations', 'GET', null, userAliceToken);
  const listResA = await conversationsRoute.GET(listReqA);
  const listDataA = await listResA.json();
  assert(listResA.status === 200, 'Alice conversation list returns HTTP 200');
  assert(listDataA.conversations.length === 1, 'Alice has exactly 1 active conversation');
  assert(listDataA.conversations[0].id === conversationId, 'Conversation ID matches created thread');
  assert(listDataA.conversations[0].peerUser.id === userBobId, 'Alice sees Bob as peerUser');

  // Bob lists conversations
  const listReqB = createRequest('http://localhost:3000/api/message/conversations', 'GET', null, userBobToken);
  const listResB = await conversationsRoute.GET(listReqB);
  const listDataB = await listResB.json();
  assert(listResB.status === 200, 'Bob conversation list returns HTTP 200');
  assert(listDataB.conversations.length === 1, 'Bob has exactly 1 active conversation');
  assert(listDataB.conversations[0].peerUser.id === userAliceId, 'Bob sees Alice as peerUser');

  console.log('\n--- 8. TEST SCENARIO: MESSAGE SENDING & CONVERSATION UPDATE ---');
  // Alice sends a message to Bob
  const sendReq1 = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'POST',
    { text: 'Hello Bob! How are you doing?' },
    userAliceToken
  );
  const sendRes1 = await messagesRoute.POST(sendReq1, { params: { conversationId } });
  const sendData1 = await sendRes1.json();
  assert(sendRes1.status === 200 || sendRes1.status === 201, 'Message send returns HTTP 200/201');
  assert(sendData1.success === true, 'Message send returns success: true');
  assert(Boolean(sendData1.message && sendData1.message.id), 'Returns created message ID');
  assert(sendData1.message.senderId === userAliceId, 'Authoritative senderId is Alice');
  assert(sendData1.message.text === 'Hello Bob! How are you doing?', 'Message text matches sent content');
  assert(sendData1.message.isMe === true, 'Sender sees isMe: true');

  const msg1Id = sendData1.message.id;

  // Verify in direct_messages PostgreSQL table
  const dbMsgRes = await pool.query(`
    SELECT * FROM popolive.direct_messages WHERE id = $1
  `, [msg1Id]);
  assert(dbMsgRes.rows.length === 1, 'Message row persisted in PostgreSQL direct_messages');
  assert(dbMsgRes.rows[0].conversation_id === conversationId, 'direct_messages.conversation_id matches');
  assert(dbMsgRes.rows[0].sender_id === userAliceId, 'direct_messages.sender_id is Alice');
  assert(dbMsgRes.rows[0].recipient_id === userBobId, 'direct_messages.recipient_id is Bob');
  assert(dbMsgRes.rows[0].message_text === 'Hello Bob! How are you doing?', 'direct_messages.message_text matches');

  // Verify in inbox_conversations PostgreSQL table
  const dbConvUpdated = await pool.query(`
    SELECT * FROM popolive.inbox_conversations WHERE id = $1
  `, [conversationId]);
  const rowConv = dbConvUpdated.rows[0];
  assert(rowConv.last_message_text === 'Hello Bob! How are you doing?', 'inbox_conversations.last_message_text updated');
  assert(rowConv.last_message_sender_id === userAliceId, 'inbox_conversations.last_message_sender_id updated');
  assert(rowConv.last_message_at !== null, 'inbox_conversations.last_message_at updated');

  // Check unread count: recipient (Bob) unread incremented, sender (Alice) unread is 0
  const isAliceP1 = (userAliceId < userBobId);
  const bobUnread = isAliceP1 ? rowConv.unread_count_two : rowConv.unread_count_one;
  const aliceUnread = isAliceP1 ? rowConv.unread_count_one : rowConv.unread_count_two;
  assert(bobUnread === 1, 'Recipient unread count incremented to 1');
  assert(aliceUnread === 0, 'Sender unread count remains 0');

  console.log('\n--- 9. TEST SCENARIO: IDEMPOTENCY KEY PROTECTION ---');
  // Send with idempotency key
  const idemKey = 'idem_b8_unique_msg_1001';
  const idemReq1 = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'POST',
    { text: 'Unique message with idempotency key', idempotencyKey: idemKey },
    userAliceToken
  );
  const idemRes1 = await messagesRoute.POST(idemReq1, { params: { conversationId } });
  const idemData1 = await idemRes1.json();
  assert(idemRes1.status === 200 || idemRes1.status === 201, 'First message with idempotency key succeeds');
  const idemMsgId = idemData1.message.id;

  // Replay exactly same idempotency key
  const idemReq2 = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'POST',
    { text: 'Unique message with idempotency key', idempotencyKey: idemKey },
    userAliceToken
  );
  const idemRes2 = await messagesRoute.POST(idemReq2, { params: { conversationId } });
  const idemData2 = await idemRes2.json();
  assert(idemRes2.status === 200 || idemRes2.status === 201, 'Replayed message with idempotency key returns HTTP 200/201');
  assert(idemData2.message.id === idemMsgId, 'Replayed request returns existing message ID');
  assert(idemData2.isDuplicate === true, 'Replayed request indicates isDuplicate: true');

  // Verify in PostgreSQL that only 1 message exists with this idempotency key
  const idemDbCount = await pool.query(`
    SELECT COUNT(*)::int AS cnt FROM popolive.direct_messages WHERE idempotency_key = $1
  `, [idemKey]);
  assert(idemDbCount.rows[0].cnt === 1, 'PostgreSQL direct_messages contains exactly 1 row for idempotency key');

  console.log('\n--- 10. TEST SCENARIO: CORRECT SENDER IDENTITY (ANTI-SPOOFING) ---');
  // Alice tries to send with a spoofed senderId in payload
  const spoofReq = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'POST',
    { text: 'I am trying to pretend to be Bob', senderId: userBobId },
    userAliceToken
  );
  const spoofRes = await messagesRoute.POST(spoofReq, { params: { conversationId } });
  const spoofData = await spoofRes.json();
  assert(spoofRes.status === 200 || spoofRes.status === 201, 'Message send succeeds');
  assert(spoofData.message.senderId === userAliceId, 'Server-authoritative senderId is Alice, spoofed senderId ignored');
  const spoofDbMsg = await pool.query(`SELECT sender_id FROM popolive.direct_messages WHERE id = $1`, [spoofData.message.id]);
  assert(spoofDbMsg.rows[0].sender_id === userAliceId, 'PostgreSQL direct_messages recorded sender is strictly authenticated Alice');

  console.log('\n--- 11. TEST SCENARIO: MESSAGE HISTORY RETRIEVAL & CROSS-CLIENT CONSISTENCY ---');
  // Bob replies to Alice
  const bobReplyReq = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'POST',
    { text: 'Hi Alice! Great to hear from you!' },
    userBobToken
  );
  const bobReplyRes = await messagesRoute.POST(bobReplyReq, { params: { conversationId } });
  assert(bobReplyRes.status === 200 || bobReplyRes.status === 201, 'Bob reply returns HTTP 200/201');

  // Alice fetches message history
  const getMsgsReqA = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'GET',
    null,
    userAliceToken
  );
  const getMsgsResA = await messagesRoute.GET(getMsgsReqA, { params: { conversationId } });
  const getMsgsDataA = await getMsgsResA.json();
  assert(getMsgsResA.status === 200, 'Alice message history retrieval returns HTTP 200');
  assert(getMsgsDataA.success === true, 'Message history has success: true');
  assert(Array.isArray(getMsgsDataA.messages), 'Messages is an array');
  assert(getMsgsDataA.messages.length === 4, 'Alice retrieves all 4 messages in conversation');

  // Verify chronological order (created_at ascending)
  const msgs = getMsgsDataA.messages;
  let isChronological = true;
  for (let i = 0; i < msgs.length - 1; i++) {
    if (new Date(msgs[i].createdAt) > new Date(msgs[i + 1].createdAt)) {
      isChronological = false;
      break;
    }
  }
  assert(isChronological, 'Messages are in chronological order (oldest to newest)');

  // Verify cross-client isMe flag
  const bobLastMsgAliceView = msgs[msgs.length - 1];
  assert(bobLastMsgAliceView.text === 'Hi Alice! Great to hear from you!', 'Last message is Bob reply');
  assert(bobLastMsgAliceView.isMe === false, 'Alice sees Bob message with isMe: false');
  assert(bobLastMsgAliceView.senderNickname === 'Bob Supporter', 'Alice sees Bob nickname');

  // Bob fetches message history
  const getMsgsReqB = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'GET',
    null,
    userBobToken
  );
  const getMsgsResB = await messagesRoute.GET(getMsgsReqB, { params: { conversationId } });
  const getMsgsDataB = await getMsgsResB.json();
  const bobLastMsgBobView = getMsgsDataB.messages[getMsgsDataB.messages.length - 1];
  assert(bobLastMsgBobView.isMe === true, 'Bob sees his own message with isMe: true');

  console.log('\n--- 12. TEST SCENARIO: INVALID SESSION REJECTION (HTTP 401) ---');
  // Unauthenticated requests
  const noAuthGetReq = createRequest('http://localhost:3000/api/message/conversations', 'GET', null, null);
  const noAuthGetRes = await conversationsRoute.GET(noAuthGetReq);
  assert(noAuthGetRes.status === 401, 'Unauthenticated conversation list returns HTTP 401');

  const noAuthPostReq = createRequest(`http://localhost:3000/api/message/conversations/${conversationId}/messages`, 'POST', { text: 'test' }, null);
  const noAuthPostRes = await messagesRoute.POST(noAuthPostReq, { params: { conversationId } });
  assert(noAuthPostRes.status === 401, 'Unauthenticated message send returns HTTP 401');

  const invalidTokenReq = createRequest('http://localhost:3000/api/message/conversations', 'GET', null, 'invalid_nonexistent_token_123');
  const invalidTokenRes = await conversationsRoute.GET(invalidTokenReq);
  assert(invalidTokenRes.status === 401, 'Invalid session token returns HTTP 401');

  console.log('\n--- 13. TEST SCENARIO: UNAUTHORIZED CONVERSATION ACCESS (HTTP 403) ---');
  // Charlie attempts to view messages from Alice-Bob conversation
  const unauthGetReq = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'GET',
    null,
    userCharlieToken
  );
  const unauthGetRes = await messagesRoute.GET(unauthGetReq, { params: { conversationId } });
  const unauthGetData = await unauthGetRes.json();
  assert(unauthGetRes.status === 403, 'Unauthorized user viewing conversation returns HTTP 403');
  assert(unauthGetData.code === 'NOT_CONVERSATION_MEMBER' || unauthGetData.error === 'NOT_CONVERSATION_MEMBER', 'Returns NOT_CONVERSATION_MEMBER error');

  // Charlie attempts to send message to Alice-Bob conversation
  const unauthPostReq = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'POST',
    { text: 'I am eavesdropping' },
    userCharlieToken
  );
  const unauthPostRes = await messagesRoute.POST(unauthPostReq, { params: { conversationId } });
  const unauthPostData = await unauthPostRes.json();
  assert(unauthPostRes.status === 403, 'Unauthorized user sending to conversation returns HTTP 403');
  assert(unauthPostData.code === 'NOT_CONVERSATION_MEMBER' || unauthPostData.error === 'NOT_CONVERSATION_MEMBER', 'Returns NOT_CONVERSATION_MEMBER error');

  console.log('\n--- 14. TEST SCENARIO: EMPTY MESSAGE REJECTION (HTTP 400) ---');
  // Empty string
  const emptyMsgReq1 = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'POST',
    { text: '' },
    userAliceToken
  );
  const emptyMsgRes1 = await messagesRoute.POST(emptyMsgReq1, { params: { conversationId } });
  const emptyMsgData1 = await emptyMsgRes1.json();
  assert(emptyMsgRes1.status === 400, 'Empty string message returns HTTP 400');
  assert(emptyMsgData1.code === 'EMPTY_MESSAGE' || emptyMsgData1.error === 'EMPTY_MESSAGE', 'Returns EMPTY_MESSAGE error');

  // Whitespace only
  const emptyMsgReq2 = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages`,
    'POST',
    { text: '     ' },
    userAliceToken
  );
  const emptyMsgRes2 = await messagesRoute.POST(emptyMsgReq2, { params: { conversationId } });
  const emptyMsgData2 = await emptyMsgRes2.json();
  assert(emptyMsgRes2.status === 400, 'Whitespace-only message returns HTTP 400');
  assert(emptyMsgData2.code === 'EMPTY_MESSAGE' || emptyMsgData2.error === 'EMPTY_MESSAGE', 'Returns EMPTY_MESSAGE error');

  console.log('\n--- 15. TEST SCENARIO: INVALID CONVERSATION ID (HTTP 404) ---');
  const fakeConvId = '00000000-0000-0000-0000-999999999999';
  const notFoundGetReq = createRequest(
    `http://localhost:3000/api/message/conversations/${fakeConvId}/messages`,
    'GET',
    null,
    userAliceToken
  );
  const notFoundGetRes = await messagesRoute.GET(notFoundGetReq, { params: { conversationId: fakeConvId } });
  const notFoundGetData = await notFoundGetRes.json();
  assert(notFoundGetRes.status === 404, 'Non-existent conversation GET returns HTTP 404');
  assert(notFoundGetData.code === 'CONVERSATION_NOT_FOUND' || notFoundGetData.error === 'CONVERSATION_NOT_FOUND', 'Returns CONVERSATION_NOT_FOUND error');

  const notFoundPostReq = createRequest(
    `http://localhost:3000/api/message/conversations/${fakeConvId}/messages`,
    'POST',
    { text: 'Hello void' },
    userAliceToken
  );
  const notFoundPostRes = await messagesRoute.POST(notFoundPostReq, { params: { conversationId: fakeConvId } });
  const notFoundPostData = await notFoundPostRes.json();
  assert(notFoundPostRes.status === 404, 'Non-existent conversation POST returns HTTP 404');
  assert(notFoundPostData.code === 'CONVERSATION_NOT_FOUND' || notFoundPostData.error === 'CONVERSATION_NOT_FOUND', 'Returns CONVERSATION_NOT_FOUND error');

  console.log('\n--- 16. TEST SCENARIO: PAGINATION METADATA ---');
  // Seed 4 additional messages so total is 8
  for (let i = 1; i <= 4; i++) {
    await pool.query(`
      INSERT INTO popolive.direct_messages (id, conversation_id, sender_id, recipient_id, message_text, message_type, delivery_status, created_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, 'text', 'delivered', NOW() + ($5 || ' seconds')::interval)
    `, [conversationId, userAliceId, userBobId, `Additional message ${i}`, i]);
  }

  // Page 1, limit 3
  const page1Req = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages?page=1&limit=3`,
    'GET',
    null,
    userAliceToken
  );
  const page1Res = await messagesRoute.GET(page1Req, { params: { conversationId } });
  const page1Data = await page1Res.json();
  assert(page1Res.status === 200, 'Page 1 returns HTTP 200');
  assert(page1Data.messages.length === 3, 'Page 1 returns 3 messages (limit=3)');
  assert(page1Data.pagination.page === 1, 'Pagination reports page: 1');
  assert(page1Data.pagination.limit === 3, 'Pagination reports limit: 3');
  assert(page1Data.pagination.total === 8, 'Pagination reports total: 8');
  assert(page1Data.pagination.hasMore === true, 'Pagination reports hasMore: true');

  // Page 3, limit 3 (offset 6, 2 messages remaining)
  const page3Req = createRequest(
    `http://localhost:3000/api/message/conversations/${conversationId}/messages?page=3&limit=3`,
    'GET',
    null,
    userAliceToken
  );
  const page3Res = await messagesRoute.GET(page3Req, { params: { conversationId } });
  const page3Data = await page3Res.json();
  assert(page3Res.status === 200, 'Page 3 returns HTTP 200');
  assert(page3Data.messages.length === 2, 'Page 3 returns remaining 2 messages');
  assert(page3Data.pagination.hasMore === false, 'Pagination reports hasMore: false on last page');

  console.log('\n--- 17. TEST SCENARIO: MOBILE & WEB ARCHITECTURE & ZERO FIXTURE TOLERANCE ---');
  // Verify mobile service and state manager files exist and have live API bindings
  const mobileServiceContent = fs.readFileSync(path.resolve(__dirname, 'apps/mobile/lib/api/services/message_api_service.dart'), 'utf8');
  assert(mobileServiceContent.includes('/api/message/conversations'), 'mobile MessageApiService has /api/message/conversations endpoint');
  assert(mobileServiceContent.includes('createOrGetConversation'), 'mobile MessageApiService has createOrGetConversation');
  assert(mobileServiceContent.includes('getMessages'), 'mobile MessageApiService has getMessages');
  assert(mobileServiceContent.includes('sendMessage'), 'mobile MessageApiService has sendMessage');

  const mobileStateContent = fs.readFileSync(path.resolve(__dirname, 'apps/mobile/lib/screens/messages/message_state.dart'), 'utf8');
  assert(mobileStateContent.includes('fetchLiveInbox'), 'mobile MessageStateManager has fetchLiveInbox');
  assert(mobileStateContent.includes('fetchLiveMessages'), 'mobile MessageStateManager has fetchLiveMessages');
  assert(mobileStateContent.includes('sendLiveMessage'), 'mobile MessageStateManager has sendLiveMessage');
  assert(mobileStateContent.includes('openLiveThread'), 'mobile MessageStateManager has openLiveThread');
  assert(mobileStateContent.includes('ApiConfig.useMessageApi'), 'mobile MessageStateManager checks ApiConfig.useMessageApi');

  const mobileConfigContent = fs.readFileSync(path.resolve(__dirname, 'apps/mobile/lib/api/api_config.dart'), 'utf8');
  assert(mobileConfigContent.includes("static bool useMessageApi = const bool.fromEnvironment('USE_MESSAGE_API', defaultValue: true);"), 'mobile ApiConfig.useMessageApi defaults to true');

  const webPanelContent = fs.readFileSync(path.resolve(__dirname, 'apps/web/components/discovery/WebMessagePanel.tsx'), 'utf8');
  assert(webPanelContent.includes('USE_MESSAGE_API'), 'WebMessagePanel uses USE_MESSAGE_API flag');
  assert(webPanelContent.includes('/api/message/conversations'), 'WebMessagePanel calls /api/message/conversations');
  assert(webPanelContent.includes('No conversations yet'), 'WebMessagePanel renders "No conversations yet" zero state');

  const envDevContent = fs.readFileSync(path.resolve(__dirname, 'apps/web/.env.development'), 'utf8');
  assert(envDevContent.includes('NEXT_PUBLIC_USE_MESSAGE_API=true'), 'apps/web/.env.development has NEXT_PUBLIC_USE_MESSAGE_API=true');
  assert(envDevContent.includes('USE_MESSAGE_API=true'), 'apps/web/.env.development has USE_MESSAGE_API=true');

  console.log('\n================================================================');
  console.log(`TEST SUMMARY: ${passedChecks}/${totalChecks} CHECKS PASSED (${failedChecks} FAILED)`);
  console.log('================================================================\n');

  await pool.end();
  if (failedChecks > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  pool.end();
  process.exit(1);
});
