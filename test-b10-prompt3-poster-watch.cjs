/**
 * POPO LIVE — B10 PROMPT 3 COMPREHENSIVE TEST SUITE
 * Poster Generation (Local & Authorized Provider Policy) + Live Room Watch History
 */

const path = require('path');
const fs = require('fs');
const { query } = require('./apps/web/lib/db');
const { createSession } = require('./apps/web/lib/auth');
const { PosterGenerator } = require('./apps/web/lib/posterGenerator');
const { storageService } = require('./apps/web/lib/storageService');
const { getAchievementPosterPayload, getWatchHistory, recordWatchHistory } = require('./apps/web/lib/communityApiService');
const { recordViewerJoin } = require('./apps/web/lib/viewerPresence');
const { NextRequest } = require(path.resolve(__dirname, 'apps/web/node_modules/next/server'));

// Route handlers
const posterGenerateRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/poster/generate/route.ts'));
const posterMeRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/poster/me/route.ts'));
const watchHistoryRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/watch-history/route.ts'));

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    testsPassed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    testsFailed++;
  }
}

async function runTests() {
  console.log('\n===============================================================');
  console.log('--- STARTING B10 PROMPT 3 TEST SUITE: POSTER + WATCH HISTORY ---');
  console.log('===============================================================\n');

  const testUserAId = 'b0000000-0000-4000-8000-000000000001';
  const testUserBId = 'b0000000-0000-4000-8000-000000000002';
  const testRoomId = 'a0000000-0000-4000-8000-000000000001';
  let tokenA = '';
  let tokenB = '';

  try {
    // -----------------------------------------------------------------
    // SETUP: Create test users, wallets, sessions and test room
    // -----------------------------------------------------------------
    console.log('>>> Setup: Cleaning and seeding test users and room...');
    await query(`DELETE FROM popolive.live_room_history WHERE user_id IN ($1, $2) OR room_id = $3`, [testUserAId, testUserBId, testRoomId]);
    await query(`DELETE FROM popolive.live_room_viewers WHERE room_id = $1`, [testRoomId]);
    await query(`DELETE FROM popolive.live_rooms WHERE id = $1`, [testRoomId]);
    await query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2)`, [testUserAId, testUserBId]);
    await query(`DELETE FROM popolive.users WHERE id IN ($1, $2)`, [testUserAId, testUserBId]);

    await query(
      `INSERT INTO popolive.users (id, poppo_id, nickname, country, role, status, wealth_level, host_level, created_at, updated_at)
       VALUES ($1, '888001', 'PosterTesterA', 'Pakistan', 'user', 'active', 5, 8, NOW(), NOW()),
              ($2, '888002', 'PosterTesterB', 'United Arab Emirates', 'user', 'active', 1, 1, NOW(), NOW())`,
      [testUserAId, testUserBId]
    );

    await query(
      `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, created_at, updated_at)
       VALUES ($1, 20000, 3500, NOW(), NOW()), ($2, 500, 0, NOW(), NOW())
       ON CONFLICT (user_id) DO UPDATE SET coins = 20000, diamond_points = 3500`,
      [testUserAId, testUserBId]
    );

    await query(
      `INSERT INTO popolive.live_rooms (id, room_number, host_id, title, cover_url, status, is_live, viewer_count, peak_viewer_count, created_at, updated_at)
       VALUES ($1, '777001', $2, 'Popo Live Gala Event', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600', 'live', true, 120, 150, NOW(), NOW())`,
      [testRoomId, testUserAId]
    );

    const sessionA = await createSession(testUserAId);
    tokenA = sessionA.sessionToken;

    const sessionB = await createSession(testUserBId);
    tokenB = sessionB.sessionToken;

    // -----------------------------------------------------------------
    // TEST SECTION 1: Local Poster Generation & Binary Chunk Validation
    // -----------------------------------------------------------------
    console.log('\n--- 1. POSTER GENERATION & BINARY INTEGRITY ---');
    assert(storageService.isRealPosterGenEnabled() === false, 'USE_REAL_POSTER_GEN is strictly disabled (false) by default');
    assert(storageService.isRealStorageEnabled() === false, 'Real cloud storage is disabled in local mode without credentials');

    const posterBuffer = PosterGenerator.generatePosterPng({
      userId: testUserAId,
      nickname: 'PosterTesterA',
      poppoId: '888001',
      wealthLevel: 5,
      hostLevel: 8,
      medalsCount: 3,
      badgeLabel: 'Star Broadcaster',
    });

    assert(Buffer.isBuffer(posterBuffer), 'PosterGenerator returns a binary Buffer');
    assert(posterBuffer.length > 500, `Poster PNG has substantial binary size: ${posterBuffer.length} bytes`);

    // Verify PNG magic bytes: 0x89 0x50 0x4e 0x47 0x0d 0x0a 0x1a 0x0a
    const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const isPng = pngMagic.every((byte, idx) => posterBuffer[idx] === byte);
    assert(isPng, 'Poster buffer contains valid standard PNG signature header');

    // Verify IHDR chunk width (600) and height (800)
    const ihdrWidth = posterBuffer.readUInt32BE(16);
    const ihdrHeight = posterBuffer.readUInt32BE(20);
    assert(ihdrWidth === 600, `Poster PNG width is exactly 600px (got ${ihdrWidth})`);
    assert(ihdrHeight === 800, `Poster PNG height is exactly 800px (got ${ihdrHeight})`);

    // Store poster via storageService
    const storeResult = await storageService.generateAndStorePoster(testUserAId, {
      userId: testUserAId,
      nickname: 'PosterTesterA',
      poppoId: '888001',
      wealthLevel: 5,
      hostLevel: 8,
      medalsCount: 3,
      badgeLabel: 'Star Broadcaster',
    });

    assert(storeResult.success === true, 'storageService.generateAndStorePoster succeeded');
    assert(storeResult.posterUrl.startsWith('/uploads/'), `Local poster URL is non-fabricated local path: ${storeResult.posterUrl}`);
    assert(storeResult.sizeBytes === posterBuffer.length, `Stored poster size (${storeResult.sizeBytes} B) matches generated PNG length`);

    // Verify file actually exists on disk in local uploads directory
    const cleanSubKey = storeResult.posterUrl.replace(/^\/uploads\//, '');
    const storageDir = path.resolve(process.cwd(), 'apps', 'web', 'public', 'uploads');
    const localFilePath = path.join(storageDir, cleanSubKey);
    const fileExistsOnDisk = fs.existsSync(localFilePath);
    assert(fileExistsOnDisk, `Generated poster actually exists on disk at: ${localFilePath}`);
    if (fileExistsOnDisk) {
      const stat = fs.statSync(localFilePath);
      assert(stat.size === storeResult.sizeBytes, `On-disk file size (${stat.size} B) exactly matches stored byte count`);
    }

    // -----------------------------------------------------------------
    // TEST SECTION 2: Poster Preview Payload
    // -----------------------------------------------------------------
    console.log('\n--- 2. POSTER PREVIEW PAYLOAD (getAchievementPosterPayload) ---');
    const authUserA = {
      id: testUserAId,
      poppo_id: '888001',
      nickname: 'PosterTesterA',
      country: 'Pakistan',
      role: 'user',
    };

    const previewPayload = await getAchievementPosterPayload(authUserA);
    assert(previewPayload.userId === testUserAId, 'Poster payload contains correct user ID');
    assert(previewPayload.nickname === 'PosterTesterA', 'Poster payload contains correct nickname');
    assert(previewPayload.poppoId === '888001', 'Poster payload contains correct Poppo ID');
    assert(previewPayload.countryFlag === '🇵🇰', 'Poster payload displays correct country flag for Pakistan');
    assert(typeof previewPayload.honorSummary === 'object', 'Poster payload contains honorSummary');
    assert(typeof previewPayload.stats === 'object', 'Poster payload contains stats object');
    assert(typeof previewPayload.stats.totalRoomsWatched === 'number', 'Poster payload stats contains totalRoomsWatched count');
    assert(previewPayload.stats.totalRoomsWatched === 0, 'User A currently has 0 rooms watched');
    assert(previewPayload.shareableDeepLink.includes('from=poster'), 'Poster payload contains shareable deep link with tracking flag');

    // -----------------------------------------------------------------
    // TEST SECTION 3: Live Room Watch History Recording
    // -----------------------------------------------------------------
    console.log('\n--- 3. LIVE ROOM WATCH HISTORY RECORDING ---');
    // Record first viewing event
    const record1 = await recordWatchHistory({
      userId: testUserAId,
      roomId: testRoomId,
      durationSeconds: 120,
      replayUrl: 'https://cdn.popolive.com/replays/gala.m3u8',
    });

    assert(record1.userId === testUserAId, 'Recorded watch history event has correct user ID');
    assert(record1.roomId === testRoomId, 'Recorded watch history event has correct room ID');
    assert(record1.hostNickname === 'PosterTesterA', 'Recorded watch history event resolved host nickname from live_rooms');
    assert(record1.title === 'Popo Live Gala Event', 'Recorded watch history event resolved room title from live_rooms');
    assert(record1.isReplayAvailable === true, 'Recorded watch history event captured replay availability');
    assert(record1.durationSeconds === 120, 'Recorded watch history event has 120s initial duration');

    // Verify row in PostgreSQL
    const dbRows1 = await query(`SELECT * FROM popolive.live_room_history WHERE user_id = $1 AND room_id = $2`, [testUserAId, testRoomId]);
    assert(dbRows1.length === 1, 'Exactly one row in popolive.live_room_history');
    assert(dbRows1[0].duration_seconds === 120, 'Database duration_seconds is 120');

    // Record second viewing event (touch/accumulate duration)
    const record2 = await recordWatchHistory({
      userId: testUserAId,
      roomId: testRoomId,
      durationSeconds: 90,
    });

    assert(record2.id === record1.id, 'Second watch event touched existing history record ID');
    assert(record2.durationSeconds === 210, `Duration accumulated properly: 120 + 90 = 210s (got ${record2.durationSeconds})`);

    const dbRows2 = await query(`SELECT duration_seconds FROM popolive.live_room_history WHERE id = $1`, [record1.id]);
    assert(dbRows2[0].duration_seconds === 210, 'Database duration_seconds updated to 210s');

    // Record a second room for User A
    const testRoom2Id = 'a0000000-0000-4000-8000-000000000002';
    await query(
      `INSERT INTO popolive.live_rooms (id, room_number, host_id, title, cover_url, status, is_live, created_at, updated_at)
       VALUES ($1, '777002', $2, 'Acoustic Jam Session', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600', 'live', true, NOW(), NOW())`,
      [testRoom2Id, testUserBId]
    );

    await recordWatchHistory({
      userId: testUserAId,
      roomId: testRoom2Id,
      durationSeconds: 60,
    });

    // -----------------------------------------------------------------
    // TEST SECTION 4: Watch History Retrieval & Chronological Order
    // -----------------------------------------------------------------
    console.log('\n--- 4. WATCH HISTORY RETRIEVAL & PAGINATION ---');
    const userAHistory = await getWatchHistory(testUserAId, 1, 10);
    assert(userAHistory.total === 2, `User A total watch count is 2 (got ${userAHistory.total})`);
    assert(userAHistory.history.length === 2, `User A retrieved 2 watch items (got ${userAHistory.history.length})`);
    assert(userAHistory.page === 1, 'Current page is 1');
    assert(userAHistory.totalPages === 1, 'Total pages is 1');

    // Check chronological order (most recent watched_at first)
    const time0 = new Date(userAHistory.history[0].watchedAt).getTime();
    const time1 = new Date(userAHistory.history[1].watchedAt).getTime();
    assert(time0 >= time1, 'Watch history is strictly ordered chronologically by watched_at DESC');

    // Test pagination limit = 1
    const userAPage1 = await getWatchHistory(testUserAId, 1, 1);
    assert(userAPage1.history.length === 1, 'Pagination limit=1 returns exactly 1 item');
    assert(userAPage1.total === 2, 'Total remains 2');
    assert(userAPage1.totalPages === 2, 'Total pages is 2 when limit=1');

    const userAPage2 = await getWatchHistory(testUserAId, 2, 1);
    assert(userAPage2.history.length === 1, 'Page 2 returns 1 item');
    assert(userAPage2.history[0].id !== userAPage1.history[0].id, 'Page 2 item is distinct from Page 1 item');

    // -----------------------------------------------------------------
    // TEST SECTION 5: Private History Isolation & Empty State
    // -----------------------------------------------------------------
    console.log('\n--- 5. PRIVATE OWNERSHIP & DATA ISOLATION ---');
    const userBHistory = await getWatchHistory(testUserBId, 1, 10);
    assert(userBHistory.total === 0, 'User B has 0 total watch history items');
    assert(userBHistory.history.length === 0, 'User B history array is empty []');
    assert(userBHistory.totalPages === 1, 'Empty history returns totalPages = 1');

    // Verify User B cannot see User A's rooms
    const leakCheck = userBHistory.history.some((h) => h.userId === testUserAId);
    assert(!leakCheck, 'User B cannot see any of User A private watch records');

    // Check poster payload now reflects updated watch count
    const updatedPayload = await getAchievementPosterPayload(authUserA);
    assert(updatedPayload.stats.totalRoomsWatched === 2, `Poster payload reflects authoritative watch count: 2 (got ${updatedPayload.stats.totalRoomsWatched})`);

    // Clean up second room
    await query(`DELETE FROM popolive.live_room_history WHERE room_id = $1`, [testRoom2Id]);
    await query(`DELETE FROM popolive.live_rooms WHERE id = $1`, [testRoom2Id]);

    // -----------------------------------------------------------------
    // TEST SECTION 6: HTTP Route Handler Integrations (Poster & Watch)
    // -----------------------------------------------------------------
    console.log('\n--- 6. HTTP API ROUTE HANDLERS VERIFICATION ---');

    // 1. GET /api/community/poster/me without auth -> 401
    const unauthPosterMeReq = new NextRequest('http://localhost:3000/api/community/poster/me', { method: 'GET' });
    const unauthPosterMeRes = await posterMeRoute.GET(unauthPosterMeReq);
    assert(unauthPosterMeRes.status === 401, 'GET /api/community/poster/me unauthenticated returns HTTP 401');

    // 2. GET /api/community/poster/me with auth -> 200
    const authPosterMeReq = new NextRequest('http://localhost:3000/api/community/poster/me', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const authPosterMeRes = await posterMeRoute.GET(authPosterMeReq);
    assert(authPosterMeRes.status === 200, 'GET /api/community/poster/me authenticated returns HTTP 200');
    const authPosterMeBody = await authPosterMeRes.json();
    assert(authPosterMeBody.success === true, 'Response body success is true');
    assert(authPosterMeBody.poster.poppoId === '888001', 'Response body poster poppoId matches User A');

    // 3. POST /api/community/poster/generate without auth -> 401
    const unauthPosterGenReq = new NextRequest('http://localhost:3000/api/community/poster/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const unauthPosterGenRes = await posterGenerateRoute.POST(unauthPosterGenReq);
    assert(unauthPosterGenRes.status === 401, 'POST /api/community/poster/generate unauthenticated returns HTTP 401');

    // 4. POST /api/community/poster/generate with invalid body -> 400
    const invalidPosterGenReq = new NextRequest('http://localhost:3000/api/community/poster/generate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ badgeLabel: 'A'.repeat(60) }), // >50 chars
    });
    const invalidPosterGenRes = await posterGenerateRoute.POST(invalidPosterGenReq);
    assert(invalidPosterGenRes.status === 400, 'POST /api/community/poster/generate with badgeLabel >50 returns HTTP 400');

    // 5. POST /api/community/poster/generate with auth -> 200
    const authPosterGenReq = new NextRequest('http://localhost:3000/api/community/poster/generate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ badgeLabel: 'Top Broadcaster' }),
    });
    const authPosterGenRes = await posterGenerateRoute.POST(authPosterGenReq);
    assert(authPosterGenRes.status === 200, 'POST /api/community/poster/generate authenticated returns HTTP 200');
    const authPosterGenBody = await authPosterGenRes.json();
    assert(authPosterGenBody.success === true, 'Poster generation response success is true');
    assert(authPosterGenBody.isLocal === true, 'Poster generation confirms isLocal = true (no fake CDN)');
    assert(authPosterGenBody.posterUrl.startsWith('/uploads/'), `Poster URL points to local storage: ${authPosterGenBody.posterUrl}`);
    assert(authPosterGenBody.sizeBytes > 1000, `Poster sizeBytes is valid: ${authPosterGenBody.sizeBytes} B`);

    // 6. GET /api/community/watch-history without auth -> 401
    const unauthWatchReq = new NextRequest('http://localhost:3000/api/community/watch-history', { method: 'GET' });
    const unauthWatchRes = await watchHistoryRoute.GET(unauthWatchReq);
    assert(unauthWatchRes.status === 401, 'GET /api/community/watch-history unauthenticated returns HTTP 401');

    // 7. GET /api/community/watch-history with auth -> 200
    const authWatchReq = new NextRequest('http://localhost:3000/api/community/watch-history?page=1&limit=5', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const authWatchRes = await watchHistoryRoute.GET(authWatchReq);
    assert(authWatchRes.status === 200, 'GET /api/community/watch-history authenticated returns HTTP 200');
    const authWatchBody = await authWatchRes.json();
    assert(authWatchBody.success === true, 'Watch history response success is true');
    assert(authWatchBody.total >= 1, `Watch history total count is >= 1 (got ${authWatchBody.total})`);
    assert(authWatchBody.history[0].roomId === testRoomId, 'First history item matches test room ID');

    // 8. POST /api/community/watch-history without auth -> 401
    const unauthWatchPost = new NextRequest('http://localhost:3000/api/community/watch-history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: testRoomId }),
    });
    const unauthWatchPostRes = await watchHistoryRoute.POST(unauthWatchPost);
    assert(unauthWatchPostRes.status === 401, 'POST /api/community/watch-history unauthenticated returns HTTP 401');

    // 9. POST /api/community/watch-history missing roomId -> 400
    const missingRoomPost = new NextRequest('http://localhost:3000/api/community/watch-history', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const missingRoomPostRes = await watchHistoryRoute.POST(missingRoomPost);
    assert(missingRoomPostRes.status === 400, 'POST /api/community/watch-history without roomId returns HTTP 400');

    // 10. POST /api/community/watch-history with User B -> 200
    const userBWatchPost = new NextRequest('http://localhost:3000/api/community/watch-history', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: testRoomId, durationSeconds: 75 }),
    });
    const userBWatchPostRes = await watchHistoryRoute.POST(userBWatchPost);
    assert(userBWatchPostRes.status === 200, 'POST /api/community/watch-history authenticated returns HTTP 200');
    const userBWatchPostBody = await userBWatchPostRes.json();
    assert(userBWatchPostBody.success === true, 'Watch recorded for User B');
    assert(userBWatchPostBody.record.durationSeconds === 75, 'User B watch duration is 75s');

    // Verify User B now has 1 watch item and User A still has their distinct items
    const userBAfter = await getWatchHistory(testUserBId, 1, 5);
    assert(userBAfter.total === 1, 'User B now has exactly 1 watch history record');
    assert(userBAfter.history[0].userId === testUserBId, 'User B watch record has user_id = testUserBId');

    // -----------------------------------------------------------------
    // TEST SECTION 7: recordViewerJoin Automatic Watch History Sync
    // -----------------------------------------------------------------
    console.log('\n--- 7. recordViewerJoin AUTO-HISTORY INTEGRATION ---');
    const joinResult = await recordViewerJoin({
      roomIdOrNumber: testRoomId,
      userId: testUserAId,
    });
    assert(joinResult.roomId === testRoomId, 'recordViewerJoin succeeded for testRoomId');

    // Verify User A's history record was touched (duration incremented by 30s)
    const dbTouched = await query(`SELECT duration_seconds FROM popolive.live_room_history WHERE user_id = $1 AND room_id = $2`, [testUserAId, testRoomId]);
    assert(dbTouched.length === 1, 'History row exists in PostgreSQL');
    assert(dbTouched[0].duration_seconds === 240, `Duration touched by viewer join (210 + 30 = 240s, got ${dbTouched[0].duration_seconds}s)`);

    // -----------------------------------------------------------------
    // TEST SECTION 8: TEARDOWN
    // -----------------------------------------------------------------
    console.log('\n--- 8. TEARDOWN ---');
    await query(`DELETE FROM popolive.live_room_history WHERE user_id IN ($1, $2) OR room_id = $3`, [testUserAId, testUserBId, testRoomId]);
    await query(`DELETE FROM popolive.live_room_viewers WHERE room_id = $1`, [testRoomId]);
    await query(`DELETE FROM popolive.live_rooms WHERE id = $1`, [testRoomId]);
    await query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2)`, [testUserAId, testUserBId]);
    await query(`DELETE FROM popolive.users WHERE id IN ($1, $2)`, [testUserAId, testUserBId]);
    console.log('✓ Teardown complete. Test data cleaned from PostgreSQL.');

  } catch (err) {
    console.error('Fatal error during test suite execution:', err);
    testsFailed++;
  }

  console.log('\n===============================================================');
  console.log(`TEST SUMMARY: ${testsPassed} passed, ${testsFailed} failed.`);
  console.log('===============================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runTests();
