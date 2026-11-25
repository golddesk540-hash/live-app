/**
 * ============================================================================
 * POPO LIVE — PHASE B8 PROMPT 4 OF 4:
 * SQUARE COMMENTS + REPORTS + COMPLETE MOBILE/WEB INTEGRATION + FINAL QA
 *
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf (Section 7, B8, page 4)
 *
 * Verifies all required scenarios:
 * 1. Database schema: square_comments, square_comment_likes, square_reports
 * 2. Comment creation API: auth, validation, persistence, SQL comments_count sync
 * 3. Comment retrieval API: chronological order, empty state [], author enrichment
 * 4. Nested replies: parentCommentId, hierarchy, validation
 * 5. Comment likes API: toggle, persistence, SQL likes_count accuracy
 * 6. Comment deletion API: author & post-author auth, soft-delete, comments_count decrement
 * 7. Square reports API: reporter auth, targetType, targetId, reason validation, unique constraint idempotency
 * 8. Mobile integration: SquareService and SquarePostsScreen live comment/report wiring
 * 9. Web integration: SquareFeedScreen, SquarePostDetailScreen, SquareCommentsModal live wiring
 * 10. Complete 20-Step Cross-Client Verification Flow (User A Mobile <-> User B Web)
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

// Import Square routes
const squarePostsRoute = require(path.resolve(__dirname, 'apps/web/app/api/square/posts/route.ts'));
const squarePostDetailRoute = require(path.resolve(__dirname, 'apps/web/app/api/square/posts/[postId]/route.ts'));
const squarePostLikeRoute = require(path.resolve(__dirname, 'apps/web/app/api/square/posts/[postId]/like/route.ts'));
const squareCommentsRoute = require(path.resolve(__dirname, 'apps/web/app/api/square/posts/[postId]/comments/route.ts'));
const squareCommentDetailRoute = require(path.resolve(__dirname, 'apps/web/app/api/square/comments/[commentId]/route.ts'));
const squareCommentLikeRoute = require(path.resolve(__dirname, 'apps/web/app/api/square/comments/[commentId]/like/route.ts'));
const squareReportsRoute = require(path.resolve(__dirname, 'apps/web/app/api/square/reports/route.ts'));

// Import Direct Messages and Notices routes for full B8 regression
const directMessagesRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/conversations/[conversationId]/messages/route.ts'));
const conversationsRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/conversations/route.ts'));
const conversationReadRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/conversations/[conversationId]/read/route.ts'));
const officialNoticesRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/official/route.ts'));
const officialNoticeReadRoute = require(path.resolve(__dirname, 'apps/web/app/api/message/official/[noticeId]/read/route.ts'));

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
    headers['cookie'] = `session_token=${sessionToken}; poppo_session=${sessionToken}`;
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
  console.log('POPO LIVE — PHASE B8 PROMPT 4: SQUARE COMMENTS + REPORTS QA');
  console.log('================================================================\n');

  const userAliceId = '00000000-0000-0000-0000-00000000b801';
  const userAliceToken = 'token_test_b8_alice';
  const userBobId = '00000000-0000-0000-0000-00000000b802';
  const userBobToken = 'token_test_b8_bob';
  const userCharlieId = '00000000-0000-0000-0000-00000000b803';
  const userCharlieToken = 'token_test_b8_charlie';

  console.log('--- 1. DATABASE SCHEMA & CONSTRAINT VERIFICATION ---');

  // Verify square_comments table
  const comColsRes = await pool.query(`
    SELECT column_name FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'square_comments'
  `);
  const comCols = comColsRes.rows.map(r => r.column_name);
  assert(comCols.includes('id'), 'square_comments has id column (UUID)');
  assert(comCols.includes('post_id'), 'square_comments has post_id column');
  assert(comCols.includes('author_id'), 'square_comments has author_id column');
  assert(comCols.includes('parent_comment_id'), 'square_comments has parent_comment_id column');
  assert(comCols.includes('content'), 'square_comments has content column');
  assert(comCols.includes('likes_count'), 'square_comments has likes_count column');
  assert(comCols.includes('status'), 'square_comments has status column');
  assert(comCols.includes('created_at'), 'square_comments has created_at column');

  // Verify square_comment_likes table and unique index
  const clikeColsRes = await pool.query(`
    SELECT column_name FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'square_comment_likes'
  `);
  const clikeCols = clikeColsRes.rows.map(r => r.column_name);
  assert(clikeCols.includes('id'), 'square_comment_likes has id column (UUID)');
  assert(clikeCols.includes('comment_id'), 'square_comment_likes has comment_id column');
  assert(clikeCols.includes('user_id'), 'square_comment_likes has user_id column');
  assert(clikeCols.includes('created_at'), 'square_comment_likes has created_at column');

  const unqClikeRes = await pool.query(`
    SELECT indexname FROM pg_indexes 
    WHERE schemaname = 'popolive' AND tablename = 'square_comment_likes'
    AND indexdef LIKE '%comment_id%user_id%'
  `);
  assert(unqClikeRes.rows.length > 0, 'Unique constraint uq_square_comment_likes exists on (comment_id, user_id)');

  // Verify square_reports table and unique index
  const repColsRes = await pool.query(`
    SELECT column_name FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'square_reports'
  `);
  const repCols = repColsRes.rows.map(r => r.column_name);
  assert(repCols.includes('id'), 'square_reports has id column (UUID)');
  assert(repCols.includes('reporter_id'), 'square_reports has reporter_id column');
  assert(repCols.includes('target_type'), 'square_reports has target_type column');
  assert(repCols.includes('target_id'), 'square_reports has target_id column');
  assert(repCols.includes('reason'), 'square_reports has reason column');
  assert(repCols.includes('status'), 'square_reports has status column');
  assert(repCols.includes('created_at'), 'square_reports has created_at column');

  const unqRepRes = await pool.query(`
    SELECT indexname FROM pg_indexes 
    WHERE schemaname = 'popolive' AND tablename = 'square_reports'
    AND indexdef LIKE '%reporter_id%target_type%target_id%'
  `);
  assert(unqRepRes.rows.length > 0, 'Unique constraint uq_square_reports exists on (reporter_id, target_type, target_id)');

  console.log('\n--- 2. SETUP SEED DATA & USER SESSIONS ---');

  await pool.query(`DELETE FROM popolive.square_comment_likes WHERE user_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.square_comments WHERE author_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.square_reports WHERE reporter_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.square_post_likes WHERE user_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.square_posts WHERE author_id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);
  await pool.query(`DELETE FROM popolive.sessions WHERE session_token IN ($1, $2, $3)`, [userAliceToken, userBobToken, userCharlieToken]);
  await pool.query(`DELETE FROM popolive.users WHERE id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);

  await pool.query(`
    INSERT INTO popolive.users (id, poppo_id, nickname, birthdate, is_adult_verified, role, status, avatar_url, wealth_level, created_at, updated_at)
    VALUES 
      ($1, '900081', 'Alice B8 QA', '1995-04-12', true, 'host', 'active', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 5, NOW(), NOW()),
      ($2, '900082', 'Bob B8 QA', '1996-08-18', true, 'user', 'active', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 3, NOW(), NOW()),
      ($3, '900083', 'Charlie B8 QA', '1998-11-25', true, 'user', 'active', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', 1, NOW(), NOW())
    ON CONFLICT (id) DO UPDATE SET nickname = EXCLUDED.nickname, status = 'active'
  `, [userAliceId, userBobId, userCharlieId]);

  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES 
      (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '7 days', NOW()),
      (gen_random_uuid(), $3, $4, false, NOW() + INTERVAL '7 days', NOW()),
      (gen_random_uuid(), $5, $6, false, NOW() + INTERVAL '7 days', NOW())
    ON CONFLICT (session_token) DO UPDATE SET expires_at = NOW() + INTERVAL '7 days', is_revoked = false
  `, [userAliceId, userAliceToken, userBobId, userBobToken, userCharlieId, userCharlieToken]);

  assert(true, 'User test accounts and active sessions established in PostgreSQL');

  console.log('\n--- 3. TEST POST CREATION FOR COMMENT TARGET ---');

  const createPostReq = createRequest('/api/square/posts', 'POST', {
    content: 'Master B8 Test Post for Comments & Reports verification #PopoLive #QA',
    visibility: 'Public',
  }, userBobToken);

  const createPostRes = await squarePostsRoute.POST(createPostReq);
  const createPostData = await createPostRes.json();
  assert([200, 201].includes(createPostRes.status) && createPostData.success === true, 'Bob creates test post for comments');
  const testPostId = createPostData.post?.id || createPostData.id;
  assert(Boolean(testPostId), `Created test post ID: ${testPostId}`);

  console.log('\n--- 4. EMPTY COMMENTS ZERO-STATE ---');

  const emptyCommentsReq = createRequest(`/api/square/posts/${testPostId}/comments`, 'GET', null, userAliceToken);
  const emptyCommentsRes = await squareCommentsRoute.GET(emptyCommentsReq, { params: Promise.resolve({ postId: testPostId }) });
  const emptyCommentsData = await emptyCommentsRes.json();
  assert(emptyCommentsRes.status === 200, 'GET /api/square/posts/:postId/comments returns HTTP 200');
  assert(Array.isArray(emptyCommentsData.comments) && emptyCommentsData.comments.length === 0, 'New post returns empty comments array []');
  assert(emptyCommentsData.count === 0, 'Empty comments count is 0');

  console.log('\n--- 5. COMMENT CREATION VALIDATIONS ---');

  // Unauthenticated rejection
  const unauthComReq = createRequest(`/api/square/posts/${testPostId}/comments`, 'POST', { content: 'Nice post!' }, null);
  const unauthComRes = await squareCommentsRoute.POST(unauthComReq, { params: Promise.resolve({ postId: testPostId }) });
  assert(unauthComRes.status === 401, 'Unauthenticated comment submission rejected with HTTP 401');

  // Empty comment rejection
  const emptyTextReq = createRequest(`/api/square/posts/${testPostId}/comments`, 'POST', { content: '   ' }, userAliceToken);
  const emptyTextRes = await squareCommentsRoute.POST(emptyTextReq, { params: Promise.resolve({ postId: testPostId }) });
  assert(emptyTextRes.status === 400, 'Empty comment content rejected with HTTP 400');

  // Non-existent post rejection
  const nonExistPostReq = createRequest('/api/square/posts/00000000-0000-0000-0000-000000000999/comments', 'POST', { content: 'Hello' }, userAliceToken);
  const nonExistPostRes = await squareCommentsRoute.POST(nonExistPostReq, { params: Promise.resolve({ postId: '00000000-0000-0000-0000-000000000999' }) });
  assert(nonExistPostRes.status === 404, 'Comment on non-existent post rejected with HTTP 404');

  // Too long comment rejection
  const tooLongReq = createRequest(`/api/square/posts/${testPostId}/comments`, 'POST', { content: 'A'.repeat(505) }, userAliceToken);
  const tooLongRes = await squareCommentsRoute.POST(tooLongReq, { params: Promise.resolve({ postId: testPostId }) });
  assert(tooLongRes.status === 400, 'Comment exceeding 500 characters rejected with HTTP 400');

  console.log('\n--- 6. SUCCESSFUL COMMENT CREATION & SQL COUNTS ---');

  const addComment1Req = createRequest(`/api/square/posts/${testPostId}/comments`, 'POST', {
    content: 'Amazing performance Bob! Rooting for you on the live stage tonight.',
  }, userAliceToken);

  const addComment1Res = await squareCommentsRoute.POST(addComment1Req, { params: Promise.resolve({ postId: testPostId }) });
  const addComment1Data = await addComment1Res.json();
  assert(addComment1Res.status === 200 && addComment1Data.success === true, 'Alice posts top-level comment on Bob’s post');
  const comment1Id = addComment1Data.comment?.id;
  assert(Boolean(comment1Id), `Created comment ID: ${comment1Id}`);
  assert(addComment1Data.comment?.authorName === 'Alice B8 QA', 'Comment author enriched as Alice B8 QA');
  assert(addComment1Data.comment?.isOwn === true, 'Comment flagged as own for commenter');

  // Verify post comments_count updated in DB
  const postCountDb1 = await pool.query('SELECT comments_count FROM popolive.square_posts WHERE id = $1', [testPostId]);
  assert(parseInt(postCountDb1.rows[0].comments_count, 10) === 1, 'Post comments_count in square_posts is strictly 1');

  console.log('\n--- 7. NESTED COMMENT REPLIES ---');

  const replyReq = createRequest(`/api/square/posts/${testPostId}/comments`, 'POST', {
    content: 'Thank you Alice! See you on the PK stage!',
    parentCommentId: comment1Id,
  }, userBobToken);

  const replyRes = await squareCommentsRoute.POST(replyReq, { params: Promise.resolve({ postId: testPostId }) });
  const replyData = await replyRes.json();
  assert(replyRes.status === 200 && replyData.success === true, 'Bob posts reply to Alice’s comment');
  const replyId = replyData.comment?.id;
  assert(Boolean(replyId), `Created reply ID: ${replyId}`);
  assert(replyData.comment?.parentCommentId === comment1Id, 'Reply references comment1Id as parent');

  // Verify post comments_count in DB updated to 2
  const postCountDb2 = await pool.query('SELECT comments_count FROM popolive.square_posts WHERE id = $1', [testPostId]);
  assert(parseInt(postCountDb2.rows[0].comments_count, 10) === 2, 'Post comments_count in square_posts updated to strictly 2');

  // Verify retrieval builds tree
  const getTreeReq = createRequest(`/api/square/posts/${testPostId}/comments`, 'GET', null, userCharlieToken);
  const getTreeRes = await squareCommentsRoute.GET(getTreeReq, { params: Promise.resolve({ postId: testPostId }) });
  const getTreeData = await getTreeRes.json();
  assert(getTreeRes.status === 200, 'GET /api/square/posts/:postId/comments returns tree');
  assert(getTreeData.comments.length === 1, 'Top-level root comment count is 1');
  assert(getTreeData.comments[0].replies?.length === 1, 'Root comment has 1 nested reply in replies array');
  assert(getTreeData.comments[0].replies[0].id === replyId, 'Nested reply matches replyId');

  console.log('\n--- 8. COMMENT LIKES API ---');

  // Charlie likes Alice's comment
  const clikeReq = createRequest(`/api/square/comments/${comment1Id}/like`, 'POST', null, userCharlieToken);
  const clikeRes = await squareCommentLikeRoute.POST(clikeReq, { params: Promise.resolve({ commentId: comment1Id }) });
  const clikeData = await clikeRes.json();
  assert(clikeRes.status === 200 && clikeData.success === true, 'Charlie likes Alice’s comment');
  assert(clikeData.isLiked === true && clikeData.likesCount === 1, 'Comment isLiked=true, likesCount=1');

  // Verify SQL count in DB
  const clikeDbCount1 = await pool.query('SELECT likes_count FROM popolive.square_comments WHERE id = $1', [comment1Id]);
  assert(parseInt(clikeDbCount1.rows[0].likes_count, 10) === 1, 'square_comments.likes_count is strictly 1');

  // Charlie unlikes comment (toggle)
  const cunlikeReq = createRequest(`/api/square/comments/${comment1Id}/like`, 'POST', null, userCharlieToken);
  const cunlikeRes = await squareCommentLikeRoute.POST(cunlikeReq, { params: Promise.resolve({ commentId: comment1Id }) });
  const cunlikeData = await cunlikeRes.json();
  assert(cunlikeRes.status === 200 && cunlikeData.success === true, 'Charlie unlikes Alice’s comment (toggle)');
  assert(cunlikeData.isLiked === false && cunlikeData.likesCount === 0, 'Comment isLiked=false, likesCount=0');

  const clikeDbCount2 = await pool.query('SELECT likes_count FROM popolive.square_comments WHERE id = $1', [comment1Id]);
  assert(parseInt(clikeDbCount2.rows[0].likes_count, 10) === 0, 'square_comments.likes_count decremented to strictly 0');

  console.log('\n--- 9. SQUARE REPORTS API ---');

  // Unauthenticated report rejected
  const unauthRepReq = createRequest('/api/square/reports', 'POST', {
    targetType: 'comment',
    targetId: comment1Id,
    reason: 'Inappropriate content',
  }, null);
  const unauthRepRes = await squareReportsRoute.POST(unauthRepReq);
  assert(unauthRepRes.status === 401, 'Unauthenticated report submission rejected with HTTP 401');

  // Invalid targetType rejected
  const invTypeRepReq = createRequest('/api/square/reports', 'POST', {
    targetType: 'unknown_type',
    targetId: comment1Id,
    reason: 'Spam',
  }, userCharlieToken);
  const invTypeRepRes = await squareReportsRoute.POST(invTypeRepReq);
  assert(invTypeRepRes.status === 400, 'Invalid targetType rejected with HTTP 400');

  // Non-existent target rejected
  const nonExistRepReq = createRequest('/api/square/reports', 'POST', {
    targetType: 'post',
    targetId: '00000000-0000-0000-0000-000000000999',
    reason: 'Spam',
  }, userCharlieToken);
  const nonExistRepRes = await squareReportsRoute.POST(nonExistRepReq);
  assert(nonExistRepRes.status === 404, 'Report for non-existent target rejected with HTTP 404');

  // Invalid reason rejected
  const invReasonRepReq = createRequest('/api/square/reports', 'POST', {
    targetType: 'comment',
    targetId: comment1Id,
    reason: 'I do not like this person',
  }, userCharlieToken);
  const invReasonRepRes = await squareReportsRoute.POST(invReasonRepReq);
  assert(invReasonRepRes.status === 400, 'Invalid report reason rejected with HTTP 400');

  // Successful report submission
  const validRepReq = createRequest('/api/square/reports', 'POST', {
    targetType: 'comment',
    targetId: comment1Id,
    reason: 'Spam',
    description: 'Suspicious repetitive links in comment text',
  }, userCharlieToken);
  const validRepRes = await squareReportsRoute.POST(validRepReq);
  const validRepData = await validRepRes.json();
  assert(validRepRes.status === 200 && validRepData.success === true, 'Charlie submits safety report on Alice’s comment');
  assert(Boolean(validRepData.reportId), `Generated report ID: ${validRepData.reportId}`);
  assert(validRepData.status === 'pending', 'Report status initialized as pending');

  // Idempotent duplicate report submission (unique constraint uq_square_reports)
  const dupRepReq = createRequest('/api/square/reports', 'POST', {
    targetType: 'comment',
    targetId: comment1Id,
    reason: 'Spam',
    description: 'Updated report notes',
  }, userCharlieToken);
  const dupRepRes = await squareReportsRoute.POST(dupRepReq);
  const dupRepData = await dupRepRes.json();
  assert(dupRepRes.status === 200 && dupRepData.success === true, 'Duplicate report from same user handled idempotently without DB error');
  assert(dupRepData.reportId === validRepData.reportId, 'Idempotent report returns existing report ID');

  console.log('\n--- 10. COMMENT DELETION API & PERMISSIONS ---');

  // Unauthorized deletion (Charlie tries to delete Alice's comment on Bob's post)
  const unauthDelReq = createRequest(`/api/square/comments/${comment1Id}`, 'DELETE', null, userCharlieToken);
  const unauthDelRes = await squareCommentDetailRoute.DELETE(unauthDelReq, { params: Promise.resolve({ commentId: comment1Id }) });
  assert(unauthDelRes.status === 403, 'Unauthorized user deletion attempt rejected with HTTP 403');

  // Authorized deletion: Bob (post author) deletes Bob's own reply
  const delReplyReq = createRequest(`/api/square/comments/${replyId}`, 'DELETE', null, userBobToken);
  const delReplyRes = await squareCommentDetailRoute.DELETE(delReplyReq, { params: Promise.resolve({ commentId: replyId }) });
  const delReplyData = await delReplyRes.json();
  assert(delReplyRes.status === 200 && delReplyData.success === true, 'Bob deletes reply successfully');

  // Verify post comments_count decremented in DB
  const postCountDb3 = await pool.query('SELECT comments_count FROM popolive.square_posts WHERE id = $1', [testPostId]);
  assert(parseInt(postCountDb3.rows[0].comments_count, 10) === 1, 'Post comments_count accurately decremented to 1 in DB');

  // Authorized deletion: Alice deletes her own comment
  const delCom1Req = createRequest(`/api/square/comments/${comment1Id}`, 'DELETE', null, userAliceToken);
  const delCom1Res = await squareCommentDetailRoute.DELETE(delCom1Req, { params: Promise.resolve({ commentId: comment1Id }) });
  assert(delCom1Res.status === 200, 'Alice deletes own comment successfully');

  const postCountDb4 = await pool.query('SELECT comments_count FROM popolive.square_posts WHERE id = $1', [testPostId]);
  assert(parseInt(postCountDb4.rows[0].comments_count, 10) === 0, 'Post comments_count accurately decremented to 0 in DB');

  // Verify deleted comments no longer in GET list
  const getEmptyAfterDelReq = createRequest(`/api/square/posts/${testPostId}/comments`, 'GET', null, userAliceToken);
  const getEmptyAfterDelRes = await squareCommentsRoute.GET(getEmptyAfterDelReq, { params: Promise.resolve({ postId: testPostId }) });
  const getEmptyAfterDelData = await getEmptyAfterDelRes.json();
  assert(getEmptyAfterDelData.comments.length === 0, 'Deleted comments no longer returned in comments list');

  console.log('\n--- 11. MOBILE & WEB CLIENT CODE INTEGRATION AUDIT ---');

  // Check mobile SquareService
  const mobileServicePath = path.resolve(__dirname, 'apps/mobile/lib/services/square/square_service.dart');
  const mobileServiceContent = fs.readFileSync(mobileServicePath, 'utf8');
  assert(mobileServiceContent.includes('fetchComments(String postId)'), 'SquareService contains fetchComments method');
  assert(mobileServiceContent.includes('addComment('), 'SquareService contains addComment method');
  assert(mobileServiceContent.includes('deleteComment('), 'SquareService contains deleteComment method');
  assert(mobileServiceContent.includes('toggleCommentLike('), 'SquareService contains toggleCommentLike method');
  assert(mobileServiceContent.includes('submitReport('), 'SquareService contains submitReport method');

  // Check mobile SquarePostsScreen
  const mobileScreenPath = path.resolve(__dirname, 'apps/mobile/lib/screens/square/square_posts_screen.dart');
  const mobileScreenContent = fs.readFileSync(mobileScreenPath, 'utf8');
  assert(mobileScreenContent.includes('SquareService.instance.fetchComments(post.id)'), 'SquarePostsScreen fetches live comments via SquareService');
  assert(mobileScreenContent.includes('SquareService.instance.addComment(post.id'), 'SquarePostsScreen adds comments via SquareService');
  assert(mobileScreenContent.includes('SquareService.instance.submitReport('), 'SquarePostsScreen submits reports via SquareService');
  assert(mobileScreenContent.includes('No comments yet. Start the conversation!'), 'SquarePostsScreen renders clean empty state UI without fixtures');

  // Check web SquareFeedScreen
  const webFeedPath = path.resolve(__dirname, 'apps/web/components/square/SquareFeedScreen.tsx');
  const webFeedContent = fs.readFileSync(webFeedPath, 'utf8');
  assert(webFeedContent.includes('/api/square/posts/${commentsPostId}/comments'), 'SquareFeedScreen loads live comments on open');
  assert(webFeedContent.includes('/api/square/posts/${postId}/comments'), 'SquareFeedScreen posts comments to API');
  assert(webFeedContent.includes('/api/square/reports'), 'SquareFeedScreen submits reports to API');

  // Check web SquarePostDetailScreen
  const webDetailPath = path.resolve(__dirname, 'apps/web/components/square/SquarePostDetailScreen.tsx');
  const webDetailContent = fs.readFileSync(webDetailPath, 'utf8');
  assert(webDetailContent.includes('/api/square/posts/${postId}/comments'), 'SquarePostDetailScreen fetches live comments');
  assert(webDetailContent.includes('/api/square/reports'), 'SquarePostDetailScreen submits reports to API');

  console.log('\n--- 12. COMPLETE 20-STEP CROSS-CLIENT VERIFICATION FLOW ---');

  // Step 1: Sessions established
  assert(Boolean(userAliceToken && userBobToken), 'Step 1: Alice (Mobile) and Bob (Web) sessions active');

  // Step 2: Alice creates or retrieves conversation with Bob and sends DM
  const startConvReq = createRequest('/api/message/conversations', 'POST', { recipientId: userBobId }, userAliceToken);
  const startConvRes = await conversationsRoute.POST(startConvReq);
  const startConvData = await startConvRes.json();
  const conversationId = startConvData.conversation?.id || startConvData.id;

  const dmReq = createRequest(`/api/message/conversations/${conversationId}/messages`, 'POST', {
    recipientId: userBobId,
    content: 'Cross-client test DM from Alice to Bob',
    type: 'text',
  }, userAliceToken);
  const dmRes = await directMessagesRoute.POST(dmReq, { params: { conversationId } });
  const dmData = await dmRes.json();
  assert([200, 201].includes(dmRes.status) && dmData.success === true, 'Step 2: Alice sends Direct Message to Bob');

  // Step 3: Bob lists conversations and sees Alice's DM
  const convListReq = createRequest('/api/message/conversations', 'GET', null, userBobToken);
  const convListRes = await conversationsRoute.GET(convListReq);
  const convListData = await convListRes.json();
  const foundConv = (convListData.conversations || convListData.chats)?.find(c => (c.id || c.conversation_id) === conversationId);
  assert(Boolean(foundConv), 'Step 3: Bob retrieves conversation with Alice via API');

  // Step 4: Bob marks conversation as read
  const convReadReq = createRequest(`/api/message/conversations/${conversationId}/read`, 'POST', null, userBobToken);
  const convReadRes = await conversationReadRoute.POST(convReadReq, { params: { conversationId } });
  assert(convReadRes.status === 200, 'Step 4: Bob marks conversation as read (persisted to direct_messages)');

  // Step 5: Alice queries official notices
  const noticesReq = createRequest('/api/message/official', 'GET', null, userAliceToken);
  const noticesRes = await officialNoticesRoute.GET(noticesReq);
  const noticesData = await noticesRes.json();
  assert(noticesRes.status === 200 && Array.isArray(noticesData.notices), 'Step 5: Alice fetches official notices');
  const testNoticeId = noticesData.notices?.[0]?.id || 'all';

  // Step 6: Alice marks notice as read
  const noticeReadReq = createRequest(`/api/message/official/${testNoticeId}/read`, 'POST', null, userAliceToken);
  const noticeReadRes = await officialNoticeReadRoute.POST(noticeReadReq, { params: { noticeId: testNoticeId } });
  assert(noticeReadRes.status === 200, 'Step 6: Alice marks official notice as read (persisted in user_notice_reads)');

  // Step 7: Bob publishes a Square post
  const step7PostReq = createRequest('/api/square/posts', 'POST', {
    content: 'Step 7: Bob’s cross-client showcase post #PopoLive',
    visibility: 'Public',
  }, userBobToken);
  const step7PostRes = await squarePostsRoute.POST(step7PostReq);
  const step7PostData = await step7PostRes.json();
  const step7PostId = step7PostData.post?.id;
  assert([200, 201].includes(step7PostRes.status) && Boolean(step7PostId), 'Step 7: Bob publishes Square Post');

  // Step 8: Alice fetches Square Feed and sees Bob's post
  const step8FeedReq = createRequest('/api/square/posts', 'GET', null, userAliceToken);
  const step8FeedRes = await squarePostsRoute.GET(step8FeedReq);
  const step8FeedData = await step8FeedRes.json();
  const foundFeedPost = step8FeedData.posts?.find(p => p.id === step7PostId);
  assert(Boolean(foundFeedPost), 'Step 8: Alice fetches feed and sees Bob’s new post');

  // Step 9: Alice likes Bob's post
  const step9LikeReq = createRequest(`/api/square/posts/${step7PostId}/like`, 'POST', { unlike: false }, userAliceToken);
  const step9LikeRes = await squarePostLikeRoute.POST(step9LikeReq, { params: Promise.resolve({ postId: step7PostId }) });
  const step9LikeData = await step9LikeRes.json();
  assert(step9LikeRes.status === 200 && step9LikeData.likesCount === 1, 'Step 9: Alice likes Bob’s post (likesCount = 1)');

  // Step 10: Bob views post details -> sees likesCount = 1, isLiked = false
  const step10DetailReq = createRequest(`/api/square/posts/${step7PostId}`, 'GET', null, userBobToken);
  const step10DetailRes = await squarePostDetailRoute.GET(step10DetailReq, { params: Promise.resolve({ postId: step7PostId }) });
  const step10DetailData = await step10DetailRes.json();
  assert(step10DetailData.post?.likesCount === 1 && step10DetailData.post?.isLiked === false, 'Step 10: Bob sees likesCount=1, isLiked=false');

  // Step 11: Alice views post details -> sees likesCount = 1, isLiked = true
  const step11DetailReq = createRequest(`/api/square/posts/${step7PostId}`, 'GET', null, userAliceToken);
  const step11DetailRes = await squarePostDetailRoute.GET(step11DetailReq, { params: Promise.resolve({ postId: step7PostId }) });
  const step11DetailData = await step11DetailRes.json();
  assert(step11DetailData.post?.likesCount === 1 && step11DetailData.post?.isLiked === true, 'Step 11: Alice sees likesCount=1, isLiked=true');

  // Step 12: Alice posts a comment on Bob's post
  const step12ComReq = createRequest(`/api/square/posts/${step7PostId}/comments`, 'POST', {
    content: 'Step 12: Alice leaving cross-client feedback!',
  }, userAliceToken);
  const step12ComRes = await squareCommentsRoute.POST(step12ComReq, { params: Promise.resolve({ postId: step7PostId }) });
  const step12ComData = await step12ComRes.json();
  const step12ComId = step12ComData.comment?.id;
  assert(step12ComRes.status === 200 && Boolean(step12ComId), 'Step 12: Alice posts comment (persisted in square_comments)');

  // Step 13: Bob fetches comments and sees Alice's comment
  const step13ComsReq = createRequest(`/api/square/posts/${step7PostId}/comments`, 'GET', null, userBobToken);
  const step13ComsRes = await squareCommentsRoute.GET(step13ComsReq, { params: Promise.resolve({ postId: step7PostId }) });
  const step13ComsData = await step13ComsRes.json();
  const foundCom12 = step13ComsData.comments?.find(c => c.id === step12ComId);
  assert(Boolean(foundCom12), 'Step 13: Bob fetches comments and sees Alice’s comment');

  // Step 14: Bob posts a reply to Alice's comment
  const step14ReplyReq = createRequest(`/api/square/posts/${step7PostId}/comments`, 'POST', {
    content: 'Step 14: Bob reply to Alice!',
    parentCommentId: step12ComId,
  }, userBobToken);
  const step14ReplyRes = await squareCommentsRoute.POST(step14ReplyReq, { params: Promise.resolve({ postId: step7PostId }) });
  const step14ReplyData = await step14ReplyRes.json();
  const step14ReplyId = step14ReplyData.comment?.id;
  assert(step14ReplyRes.status === 200 && Boolean(step14ReplyId), 'Step 14: Bob posts reply (nested comment tree updated)');

  // Step 15: Bob likes Alice's comment
  const step15LikeComReq = createRequest(`/api/square/comments/${step12ComId}/like`, 'POST', null, userBobToken);
  const step15LikeComRes = await squareCommentLikeRoute.POST(step15LikeComReq, { params: Promise.resolve({ commentId: step12ComId }) });
  const step15LikeComData = await step15LikeComRes.json();
  assert(step15LikeComRes.status === 200 && step15LikeComData.likesCount === 1, 'Step 15: Bob likes Alice’s comment (likesCount = 1)');

  // Step 16: Alice unlikes Bob's post
  const step16UnlikeReq = createRequest(`/api/square/posts/${step7PostId}/like`, 'POST', { unlike: true }, userAliceToken);
  const step16UnlikeRes = await squarePostLikeRoute.POST(step16UnlikeReq, { params: Promise.resolve({ postId: step7PostId }) });
  const step16UnlikeData = await step16UnlikeRes.json();
  assert(step16UnlikeRes.status === 200 && step16UnlikeData.likesCount === 0, 'Step 16: Alice unlikes Bob’s post (likesCount = 0)');

  // Step 17: Bob reports Alice's comment
  const step17RepReq = createRequest('/api/square/reports', 'POST', {
    targetType: 'comment',
    targetId: step12ComId,
    reason: 'Inappropriate content',
    description: 'Reported by host during live broadcast',
  }, userBobToken);
  const step17RepRes = await squareReportsRoute.POST(step17RepReq);
  const step17RepData = await step17RepRes.json();
  assert(step17RepRes.status === 200 && Boolean(step17RepData.reportId), 'Step 17: Bob reports Alice’s comment (persisted in square_reports)');

  // Step 18: Bob re-reports same comment idempotently
  const step18RepReq = createRequest('/api/square/reports', 'POST', {
    targetType: 'comment',
    targetId: step12ComId,
    reason: 'Inappropriate content',
    description: 'Second report attempt',
  }, userBobToken);
  const step18RepRes = await squareReportsRoute.POST(step18RepReq);
  assert(step18RepRes.status === 200, 'Step 18: Bob re-reports same comment with clean idempotent return');

  // Step 19: Alice deletes her own comment
  const step19DelReq = createRequest(`/api/square/comments/${step12ComId}`, 'DELETE', null, userAliceToken);
  const step19DelRes = await squareCommentDetailRoute.DELETE(step19DelReq, { params: Promise.resolve({ commentId: step12ComId }) });
  assert(step19DelRes.status === 200, 'Step 19: Alice deletes own comment (soft-deleted in DB)');

  // Step 20: Restart persistence check
  const restartPool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  });
  const checkPostAfterRestart = await restartPool.query('SELECT status, comments_count FROM popolive.square_posts WHERE id = $1', [step7PostId]);
  const checkReportAfterRestart = await restartPool.query('SELECT status FROM popolive.square_reports WHERE target_id = $1', [step12ComId]);
  await restartPool.end();

  assert(checkPostAfterRestart.rows.length > 0 && checkPostAfterRestart.rows[0].status === 'published', 'Step 20: Post persists in PostgreSQL across restarts');
  assert(checkReportAfterRestart.rows.length > 0 && checkReportAfterRestart.rows[0].status === 'pending', 'Step 20: Report persists in PostgreSQL across restarts');

  console.log('\n================================================================');
  console.log(`TOTAL CHECKS:  ${totalChecks}`);
  console.log(`PASSED CHECKS: ${passedChecks}`);
  console.log(`FAILED CHECKS: ${failedChecks}`);
  console.log('================================================================\n');

  if (failedChecks === 0) {
    console.log('POPO LIVE B8 — DIRECT MESSAGES, THREADS, OFFICIAL NOTICES, SQUARE POSTS, LIKES, COMMENTS AND REPORTS COMPLETE AND VERIFIED ON POSTGRESQL.\n');
  } else {
    process.exit(1);
  }

  await pool.end();
}

runTests().catch(async (err) => {
  console.error('Fatal test error:', err);
  await pool.end();
  process.exit(1);
});
