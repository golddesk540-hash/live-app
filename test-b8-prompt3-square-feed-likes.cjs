/**
 * ============================================================================
 * POPO LIVE — PHASE B8 PROMPT 3 OF 4:
 * SQUARE FEED + POST CREATION + LIKES + POSTGRESQL INTEGRATION TEST SUITE
 *
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf (Section 7, B8, page 4)
 *
 * Verifies all 17 required scenarios:
 * 1. Square feed retrieval (GET /api/square/posts and GET /api/square/feed)
 * 2. Empty feed zero-state (HTTP 200, empty array [], never fixtures)
 * 3. Post creation (POST /api/square/posts, persisted to square_posts, correct author/media)
 * 4. Invalid post content (empty content + no media rejected with HTTP 400)
 * 5. Invalid attachment reference (invalid media rejected with HTTP 400)
 * 6. Post detail retrieval (GET /api/square/posts/:id returns matching post)
 * 7. Like creation (POST /api/square/posts/:id/like persists to square_post_likes, count = 1)
 * 8. Duplicate like prevention (idempotent, unique constraint uq_square_post_likes, count = 1)
 * 9. Unlike behavior (unlike via { unlike: true } or DELETE removes row, decrements count)
 * 10. Like count accuracy (count strictly matches COUNT(*) in square_post_likes)
 * 11. Unauthorized access & non-existent target (HTTP 401 unauthenticated, HTTP 404 nonexistent post)
 * 12. Mobile feed code integration (SquareService and SquarePostsScreen live API integration)
 * 13. Web feed code integration (SquareFeedScreen, CreatePostScreen, SquarePostDetailScreen)
 * 14. Cross-client post consistency (identical post ID, author, and content across clients)
 * 15. Cross-client like consistency (like toggled reflects accurately in post engagement)
 * 16. Database failure handling (invalid UUID caught with clean HTTP 404, no crash)
 * 17. No fixture fallback when enabled (zero tolerance for fixtures when USE_MESSAGE_API = true)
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
const squareFeedRoute = require(path.resolve(__dirname, 'apps/web/app/api/square/feed/route.ts'));
const squarePostDetailRoute = require(path.resolve(__dirname, 'apps/web/app/api/square/posts/[postId]/route.ts'));
const squarePostLikeRoute = require(path.resolve(__dirname, 'apps/web/app/api/square/posts/[postId]/like/route.ts'));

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
  console.log('POPO LIVE — PHASE B8 PROMPT 3: SQUARE FEED + POSTS + LIKES QA');
  console.log('================================================================\n');

  const userAliceId = '00000000-0000-0000-0000-00000000b801';
  const userAliceToken = 'token_test_b8_alice';
  const userBobId = '00000000-0000-0000-0000-00000000b802';
  const userBobToken = 'token_test_b8_bob';
  const userCharlieId = '00000000-0000-0000-0000-00000000b803';
  const userCharlieToken = 'token_test_b8_charlie';

  console.log('--- 1. DATABASE SCHEMA & CONSTRAINT VERIFICATION ---');

  // Verify square_posts table
  const postColsRes = await pool.query(`
    SELECT column_name FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'square_posts'
  `);
  const postCols = postColsRes.rows.map(r => r.column_name);
  assert(postCols.includes('id'), 'square_posts has id column (UUID)');
  assert(postCols.includes('author_id'), 'square_posts has author_id column');
  assert(postCols.includes('content'), 'square_posts has content column');
  assert(postCols.includes('media_type'), 'square_posts has media_type column');
  assert(postCols.includes('images'), 'square_posts has images column (JSONB)');
  assert(postCols.includes('hashtags'), 'square_posts has hashtags column');
  assert(postCols.includes('visibility'), 'square_posts has visibility column');
  assert(postCols.includes('likes_count'), 'square_posts has likes_count column');
  assert(postCols.includes('status'), 'square_posts has status column');
  assert(postCols.includes('created_at'), 'square_posts has created_at column');

  // Verify square_post_likes table and unique index
  const likeColsRes = await pool.query(`
    SELECT column_name FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'square_post_likes'
  `);
  const likeCols = likeColsRes.rows.map(r => r.column_name);
  assert(likeCols.includes('id'), 'square_post_likes has id column (UUID)');
  assert(likeCols.includes('post_id'), 'square_post_likes has post_id column');
  assert(likeCols.includes('user_id'), 'square_post_likes has user_id column');
  assert(likeCols.includes('created_at'), 'square_post_likes has created_at column');

  const unqLikeIdxRes = await pool.query(`
    SELECT indexname FROM pg_indexes 
    WHERE schemaname = 'popolive' AND tablename = 'square_post_likes' 
      AND (indexname = 'uq_square_post_likes' OR indexdef LIKE '%post_id%user_id%')
  `);
  assert(unqLikeIdxRes.rows.length > 0, 'Unique constraint uq_square_post_likes exists on (post_id, user_id)');

  console.log('\n--- 2. SEEDING TEST USERS AND CLEANING TEST POSTS ---');

  // Clean any previous test posts
  await pool.query(`
    DELETE FROM popolive.square_post_likes 
    WHERE user_id IN ($1, $2, $3)
       OR post_id IN (SELECT id FROM popolive.square_posts WHERE author_id IN ($1, $2, $3))
  `, [userAliceId, userBobId, userCharlieId]);

  await pool.query(`
    DELETE FROM popolive.square_posts 
    WHERE author_id IN ($1, $2, $3)
  `, [userAliceId, userBobId, userCharlieId]);

  await pool.query(`DELETE FROM popolive.sessions WHERE session_token IN ($1, $2, $3)`, [userAliceToken, userBobToken, userCharlieToken]);
  await pool.query(`DELETE FROM popolive.users WHERE id IN ($1, $2, $3)`, [userAliceId, userBobId, userCharlieId]);

  // Insert test users
  await pool.query(`
    INSERT INTO popolive.users (id, poppo_id, nickname, birthdate, is_adult_verified, role, status, avatar_url, wealth_level, created_at, updated_at)
    VALUES 
      ($1, '88001', 'Alice Broadcaster', '1995-04-12', true, 'host', 'active', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 5, NOW(), NOW()),
      ($2, '88002', 'Bob Supporter', '1996-08-18', true, 'user', 'active', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 3, NOW(), NOW()),
      ($3, '88003', 'Charlie Newbie', '1998-11-25', true, 'user', 'active', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', 1, NOW(), NOW())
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

  console.log('\n--- 3. TEST REQUIREMENT 1 & 2: SQUARE FEED RETRIEVAL & EMPTY FILTER ---');
  // Query feed with search that matches 0 posts
  const emptyFeedReq = createRequest('http://localhost:3000/api/square/posts?search=NONEXISTENT_QUERY_TERM_999', 'GET', null, userAliceToken);
  const emptyFeedRes = await squarePostsRoute.GET(emptyFeedReq);
  const emptyFeedData = await emptyFeedRes.json();
  assert(emptyFeedRes.status === 200, 'Empty feed returns HTTP 200');
  assert(emptyFeedData.success === true, 'Response contains success: true');
  assert(Array.isArray(emptyFeedData.posts) && emptyFeedData.posts.length === 0, 'Returns empty array [] (never fixtures)');
  assert(emptyFeedData.pagination && emptyFeedData.pagination.total === 0, 'Pagination reports total: 0');

  // Verify /api/square/feed alias route
  const feedAliasReq = createRequest('http://localhost:3000/api/square/feed?search=NONEXISTENT_QUERY_TERM_999', 'GET', null, userAliceToken);
  const feedAliasRes = await squareFeedRoute.GET(feedAliasReq);
  const feedAliasData = await feedAliasRes.json();
  assert(feedAliasRes.status === 200, 'GET /api/square/feed alias returns HTTP 200');
  assert(Array.isArray(feedAliasData.posts) && feedAliasData.posts.length === 0, 'Alias returns empty array []');

  console.log('\n--- 4. TEST REQUIREMENT 3: POST CREATION (POST /api/square/posts) ---');
  // Alice publishes a real Square post
  const postPayload = {
    content: 'Excited for tonight acoustic live concert on Popo Live! #AcousticConcert #PopoSquare',
    images: ['https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900'],
    hashtags: ['#AcousticConcert', '#PopoSquare'],
    visibility: 'Public',
  };
  const createPostReq = createRequest('http://localhost:3000/api/square/posts', 'POST', postPayload, userAliceToken);
  const createPostRes = await squarePostsRoute.POST(createPostReq);
  const createPostData = await createPostRes.json();
  assert(createPostRes.status === 201, 'POST /api/square/posts returns HTTP 201 Created');
  assert(createPostData.success === true, 'Response contains success: true');
  assert(Boolean(createPostData.post && createPostData.post.id), 'Returns created post with ID');
  const createdPostId = createPostData.post.id;
  assert(createPostData.post.creator && createPostData.post.creator.id === userAliceId, 'Author ID is Alice (derived from session)');
  assert(createPostData.post.creator.name === 'Alice Broadcaster', 'Author name is Alice Broadcaster');
  assert(createPostData.post.text === postPayload.content, 'Post text matches input');
  assert(createPostData.post.likesCount === 0, 'Initial likes count is 0');
  assert(createPostData.post.isLiked === false, 'Initial isLiked is false');

  // Verify persisted record in PostgreSQL
  const dbPostRes = await pool.query('SELECT * FROM popolive.square_posts WHERE id = $1', [createdPostId]);
  assert(dbPostRes.rows.length === 1, 'Post persisted in popolive.square_posts');
  assert(dbPostRes.rows[0].author_id === userAliceId, 'Persisted author_id matches Alice in PostgreSQL');
  assert(dbPostRes.rows[0].status === 'published', 'Persisted status is "published"');

  console.log('\n--- 5. TEST REQUIREMENT 4 & 5: INVALID POST CONTENT & ATTACHMENTS (HTTP 400) ---');
  // Empty content without media
  const emptyContentReq = createRequest('http://localhost:3000/api/square/posts', 'POST', { content: '   ' }, userAliceToken);
  const emptyContentRes = await squarePostsRoute.POST(emptyContentReq);
  assert(emptyContentRes.status === 400, 'Empty post content rejected with HTTP 400');

  // Content exceeding 500 characters
  const longText = 'A'.repeat(505);
  const longContentReq = createRequest('http://localhost:3000/api/square/posts', 'POST', { content: longText }, userAliceToken);
  const longContentRes = await squarePostsRoute.POST(longContentReq);
  assert(longContentRes.status === 400, 'Content > 500 chars rejected with HTTP 400');

  // Invalid attachment reference (> 9 images)
  const tooManyImages = Array.from({ length: 12 }, (_, i) => `https://example.com/img${i}.jpg`);
  const badImagesReq = createRequest('http://localhost:3000/api/square/posts', 'POST', { content: 'Valid text', images: tooManyImages }, userAliceToken);
  const badImagesRes = await squarePostsRoute.POST(badImagesReq);
  assert(badImagesRes.status === 400, 'Attachment > 9 images rejected with HTTP 400');

  // Malformed media reference (non-string in array)
  const malformedImagesReq = createRequest('http://localhost:3000/api/square/posts', 'POST', { content: 'Valid text', images: [123, null] }, userAliceToken);
  const malformedImagesRes = await squarePostsRoute.POST(malformedImagesReq);
  assert(malformedImagesRes.status === 400, 'Malformed image attachment rejected with HTTP 400');

  console.log('\n--- 6. TEST REQUIREMENT 6: POST DETAIL RETRIEVAL (GET /api/square/posts/:id) ---');
  const getDetailReq = createRequest(`http://localhost:3000/api/square/posts/${createdPostId}`, 'GET', null, userBobToken);
  const getDetailRes = await squarePostDetailRoute.GET(getDetailReq, { params: { postId: createdPostId } });
  const getDetailData = await getDetailRes.json();
  assert(getDetailRes.status === 200, 'GET /api/square/posts/:id returns HTTP 200');
  assert(getDetailData.success === true, 'Response contains success: true');
  assert(getDetailData.post && getDetailData.post.id === createdPostId, 'Returns matching post ID');
  assert(getDetailData.post.creator.name === 'Alice Broadcaster', 'Post creator is Alice');
  assert(getDetailData.post.isLiked === false, 'Bob has not liked the post yet (isLiked: false)');

  console.log('\n--- 7. TEST REQUIREMENT 7: LIKE CREATION (POST /api/square/posts/:id/like) ---');
  // Bob likes Alice's post
  const likeReq1 = createRequest(`http://localhost:3000/api/square/posts/${createdPostId}/like`, 'POST', {}, userBobToken);
  const likeRes1 = await squarePostLikeRoute.POST(likeReq1, { params: { postId: createdPostId } });
  const likeData1 = await likeRes1.json();
  assert(likeRes1.status === 200, 'POST /api/square/posts/:id/like returns HTTP 200');
  assert(likeData1.success === true, 'Like response has success: true');
  assert(likeData1.isLiked === true, 'isLiked is true');
  assert(likeData1.likesCount === 1, 'likesCount is 1');

  // Verify in PostgreSQL table square_post_likes
  const dbLikeRes = await pool.query(
    'SELECT * FROM popolive.square_post_likes WHERE post_id = $1 AND user_id = $2',
    [createdPostId, userBobId]
  );
  assert(dbLikeRes.rows.length === 1, 'Like record persisted in popolive.square_post_likes');

  // Verify post row has likes_count = 1
  const postLikeCheck = await pool.query('SELECT likes_count FROM popolive.square_posts WHERE id = $1', [createdPostId]);
  assert(postLikeCheck.rows[0].likes_count === 1, 'square_posts.likes_count is 1 in PostgreSQL');

  console.log('\n--- 8. TEST REQUIREMENT 8: DUPLICATE LIKE PREVENTION (IDEMPOTENCY) ---');
  // Replay Bob liking the post 3 times
  for (let i = 1; i <= 3; i++) {
    const replayLikeReq = createRequest(`http://localhost:3000/api/square/posts/${createdPostId}/like`, 'POST', {}, userBobToken);
    const replayLikeRes = await squarePostLikeRoute.POST(replayLikeReq, { params: { postId: createdPostId } });
    const replayData = await replayLikeRes.json();
    assert(replayLikeRes.status === 200, `Replay like #${i} returns HTTP 200`);
    assert(replayData.likesCount === 1, `Replay like #${i} likesCount remains 1`);
  }

  // Verify strictly 1 row in square_post_likes
  const countLikesRes = await pool.query(
    'SELECT COUNT(*)::int as count FROM popolive.square_post_likes WHERE post_id = $1 AND user_id = $2',
    [createdPostId, userBobId]
  );
  assert(countLikesRes.rows[0].count === 1, 'Exactly 1 row exists in square_post_likes (no duplicate records)');

  console.log('\n--- 9. TEST REQUIREMENT 9: UNLIKE BEHAVIOR ---');
  // Bob unlikes via { unlike: true }
  const unlikeReq = createRequest(`http://localhost:3000/api/square/posts/${createdPostId}/like`, 'POST', { unlike: true }, userBobToken);
  const unlikeRes = await squarePostLikeRoute.POST(unlikeReq, { params: { postId: createdPostId } });
  const unlikeData = await unlikeRes.json();
  assert(unlikeRes.status === 200, 'POST /api/square/posts/:id/like (unlike: true) returns HTTP 200');
  assert(unlikeData.isLiked === false, 'isLiked is false');
  assert(unlikeData.likesCount === 0, 'likesCount decremented to 0');

  // Verify in PostgreSQL table square_post_likes
  const dbUnlikeRes = await pool.query(
    'SELECT * FROM popolive.square_post_likes WHERE post_id = $1 AND user_id = $2',
    [createdPostId, userBobId]
  );
  assert(dbUnlikeRes.rows.length === 0, 'Like record removed from square_post_likes');

  // Test unlike via DELETE route
  // Bob likes again first
  await squarePostLikeRoute.POST(createRequest(`http://localhost:3000/api/square/posts/${createdPostId}/like`, 'POST', {}, userBobToken), { params: { postId: createdPostId } });
  // Bob unlikes via DELETE
  const deleteUnlikeReq = createRequest(`http://localhost:3000/api/square/posts/${createdPostId}/like`, 'DELETE', null, userBobToken);
  const deleteUnlikeRes = await squarePostLikeRoute.DELETE(deleteUnlikeReq, { params: { postId: createdPostId } });
  const deleteUnlikeData = await deleteUnlikeRes.json();
  assert(deleteUnlikeRes.status === 200, 'DELETE /api/square/posts/:id/like returns HTTP 200');
  assert(deleteUnlikeData.isLiked === false && deleteUnlikeData.likesCount === 0, 'DELETE returns isLiked: false, likesCount: 0');

  console.log('\n--- 10. TEST REQUIREMENT 10: LIKE COUNT ACCURACY & MULTIPLE LIKERS ---');
  // Bob and Charlie both like Alice's post
  await squarePostLikeRoute.POST(createRequest(`http://localhost:3000/api/square/posts/${createdPostId}/like`, 'POST', {}, userBobToken), { params: { postId: createdPostId } });
  await squarePostLikeRoute.POST(createRequest(`http://localhost:3000/api/square/posts/${createdPostId}/like`, 'POST', {}, userCharlieToken), { params: { postId: createdPostId } });

  // Check count in square_posts vs actual COUNT(*) in square_post_likes
  const totalLikesRes = await pool.query('SELECT COUNT(*)::int as count FROM popolive.square_post_likes WHERE post_id = $1', [createdPostId]);
  const postTotalRes = await pool.query('SELECT likes_count FROM popolive.square_posts WHERE id = $1', [createdPostId]);
  assert(totalLikesRes.rows[0].count === 2, 'Total rows in square_post_likes is 2');
  assert(postTotalRes.rows[0].likes_count === 2, 'square_posts.likes_count strictly equals 2');
  assert(totalLikesRes.rows[0].count === postTotalRes.rows[0].likes_count, 'Likes count strictly matches actual SQL records');

  console.log('\n--- 11. TEST REQUIREMENT 11: UNAUTHORIZED ACCESS & NON-EXISTENT TARGET ---');
  // Unauthenticated post creation
  const unauthCreate = createRequest('http://localhost:3000/api/square/posts', 'POST', { content: 'Snoop' });
  const unauthCreateRes = await squarePostsRoute.POST(unauthCreate);
  assert(unauthCreateRes.status === 401, 'Unauthenticated post creation returns HTTP 401');

  // Unauthenticated like
  const unauthLike = createRequest(`http://localhost:3000/api/square/posts/${createdPostId}/like`, 'POST', {});
  const unauthLikeRes = await squarePostLikeRoute.POST(unauthLike, { params: { postId: createdPostId } });
  assert(unauthLikeRes.status === 401, 'Unauthenticated like returns HTTP 401');

  // Liking a non-existent post (random UUID)
  const fakePostId = '00000000-0000-0000-0000-999999999999';
  const fakeLikeReq = createRequest(`http://localhost:3000/api/square/posts/${fakePostId}/like`, 'POST', {}, userBobToken);
  const fakeLikeRes = await squarePostLikeRoute.POST(fakeLikeReq, { params: { postId: fakePostId } });
  assert(fakeLikeRes.status === 404, 'Liking nonexistent post returns HTTP 404');

  // Fetching a non-existent post
  const fakeGetReq = createRequest(`http://localhost:3000/api/square/posts/${fakePostId}`, 'GET', null, userBobToken);
  const fakeGetRes = await squarePostDetailRoute.GET(fakeGetReq, { params: { postId: fakePostId } });
  assert(fakeGetRes.status === 404, 'Fetching nonexistent post returns HTTP 404');

  console.log('\n--- 12. TEST REQUIREMENT 12: MOBILE SQUARE CODE INTEGRATION ---');
  const squareServicePath = path.resolve(__dirname, 'apps/mobile/lib/services/square/square_service.dart');
  const squareServiceContent = fs.readFileSync(squareServicePath, 'utf8');
  assert(squareServiceContent.includes('fetchSquareFeed'), 'SquareService has fetchSquareFeed');
  assert(squareServiceContent.includes('createPost'), 'SquareService has createPost');
  assert(squareServiceContent.includes('togglePostLike'), 'SquareService has togglePostLike');
  assert(squareServiceContent.includes('fetchPostDetails'), 'SquareService has fetchPostDetails');

  const squarePostsScreenPath = path.resolve(__dirname, 'apps/mobile/lib/screens/square/square_posts_screen.dart');
  const squarePostsScreenContent = fs.readFileSync(squarePostsScreenPath, 'utf8');
  assert(squarePostsScreenContent.includes('SquareService.instance.fetchSquareFeed'), 'SquarePostsScreen loads live feed via SquareService');
  assert(squarePostsScreenContent.includes('SquareService.instance.createPost'), 'SquarePostsScreen publishes posts via SquareService');
  assert(squarePostsScreenContent.includes('SquareService.instance.togglePostLike'), 'SquarePostsScreen likes/unlikes via SquareService');
  assert(squarePostsScreenContent.includes('ApiConfig.useMessageApi'), 'SquarePostsScreen respects ApiConfig.useMessageApi');

  console.log('\n--- 13. TEST REQUIREMENT 13: WEB SQUARE CODE INTEGRATION ---');
  const webFeedPath = path.resolve(__dirname, 'apps/web/components/square/SquareFeedScreen.tsx');
  const webFeedContent = fs.readFileSync(webFeedPath, 'utf8');
  assert(webFeedContent.includes('/api/square/posts'), 'SquareFeedScreen fetches live feed from /api/square/posts');
  assert(webFeedContent.includes('/api/square/posts/${postId}/like'), 'SquareFeedScreen toggles likes via /api/square/posts/:id/like');
  assert(webFeedContent.includes('USE_MESSAGE_API'), 'SquareFeedScreen respects USE_MESSAGE_API flag');

  const webCreatePath = path.resolve(__dirname, 'apps/web/components/create/CreatePostScreen.tsx');
  const webCreateContent = fs.readFileSync(webCreatePath, 'utf8');
  assert(webCreateContent.includes("fetch('/api/square/posts'"), 'CreatePostScreen publishes to /api/square/posts');

  const webDetailPath = path.resolve(__dirname, 'apps/web/components/square/SquarePostDetailScreen.tsx');
  const webDetailContent = fs.readFileSync(webDetailPath, 'utf8');
  assert(webDetailContent.includes('/api/square/posts/${postId}'), 'SquarePostDetailScreen fetches post detail via API');

  console.log('\n--- 14. TEST REQUIREMENT 14 & 15: CROSS-CLIENT CONSISTENCY ---');
  // Feed fetched by Bob reflects Alice's post with identical ID, author, and Bob's like state
  const bobFeedReq = createRequest('http://localhost:3000/api/square/posts?search=AcousticConcert', 'GET', null, userBobToken);
  const bobFeedRes = await squarePostsRoute.GET(bobFeedReq);
  const bobFeedData = await bobFeedRes.json();
  const bobPost = bobFeedData.posts.find(p => p.id === createdPostId);
  assert(Boolean(bobPost), 'Bob sees Alice post in feed');
  assert(bobPost.creator.id === userAliceId, 'Author ID is Alice across clients');
  assert(bobPost.creator.name === 'Alice Broadcaster', 'Author name is Alice Broadcaster across clients');
  assert(bobPost.isLiked === true, 'Bob sees isLiked: true for his own like');
  assert(bobPost.likesCount === 2, 'Total likesCount is 2 (Bob + Charlie)');

  // Feed fetched by Alice reflects isLiked: false (Alice has not liked her own post yet)
  const aliceFeedReq = createRequest('http://localhost:3000/api/square/posts?search=AcousticConcert', 'GET', null, userAliceToken);
  const aliceFeedRes = await squarePostsRoute.GET(aliceFeedReq);
  const aliceFeedData = await aliceFeedRes.json();
  const alicePost = aliceFeedData.posts.find(p => p.id === createdPostId);
  assert(alicePost.isLiked === false, 'Alice sees isLiked: false for herself');
  assert(alicePost.likesCount === 2, 'Alice sees same likesCount: 2');

  console.log('\n--- 15. TEST REQUIREMENT 16: DATABASE FAILURE HANDLING ---');
  // Non-UUID string passed to detail endpoint
  const badUuidReq = createRequest('http://localhost:3000/api/square/posts/not-a-valid-uuid', 'GET', null, userBobToken);
  const badUuidRes = await squarePostDetailRoute.GET(badUuidReq, { params: { postId: 'not-a-valid-uuid' } });
  assert(badUuidRes.status === 404, 'Non-UUID postId safely caught with HTTP 404');

  // Non-UUID string passed to like endpoint
  const badLikeReq = createRequest('http://localhost:3000/api/square/posts/not-a-valid-uuid/like', 'POST', {}, userBobToken);
  const badLikeRes = await squarePostLikeRoute.POST(badLikeReq, { params: { postId: 'not-a-valid-uuid' } });
  assert(badLikeRes.status === 404, 'Non-UUID like target safely caught with HTTP 404');

  console.log('\n--- 16. TEST REQUIREMENT 17: ZERO FIXTURE FALLBACK VERIFICATION ---');
  const mobileStatePath = path.resolve(__dirname, 'apps/mobile/lib/screens/square/square_state.dart');
  const mobileStateContent = fs.readFileSync(mobileStatePath, 'utf8');
  assert(mobileStateContent.includes('ApiConfig.useMessageApi'), 'Mobile square_state guards fixtures behind ApiConfig.useMessageApi');
  assert(squarePostsScreenContent.includes('_posts = [];'), 'Mobile SquarePostsScreen initializes empty array when API enabled');
  assert(webFeedContent.includes('USE_MESSAGE_API ? [] : INITIAL_SQUARE_POSTS'), 'Web SquareFeedScreen initializes empty array when API enabled');

  // Clean test artifacts
  await pool.query(`
    DELETE FROM popolive.square_post_likes 
    WHERE user_id IN ($1, $2, $3)
       OR post_id IN (SELECT id FROM popolive.square_posts WHERE author_id IN ($1, $2, $3))
  `, [userAliceId, userBobId, userCharlieId]);

  await pool.query(`
    DELETE FROM popolive.square_posts 
    WHERE author_id IN ($1, $2, $3)
  `, [userAliceId, userBobId, userCharlieId]);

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
