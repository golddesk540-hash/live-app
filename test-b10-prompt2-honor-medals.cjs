/**
 * ==============================================================================
 * POPO LIVE — PHASE B10 PROMPT 2 TEST SUITE
 * HONOR BARS + MEDAL CATALOG + USER MEDALS POSTGRESQL INTEGRATION
 * 
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf (Section 7 — B10, page 4)
 * ==============================================================================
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
process.env.NEXT_PUBLIC_USE_COMMUNITY_API = 'true';
process.env.USE_COMMUNITY_API = 'true';
process.env.NEXT_PUBLIC_USE_VIP_API = 'true';
process.env.USE_VIP_API = 'true';
process.env.NEXT_PUBLIC_USE_STORE_API = 'true';
process.env.USE_STORE_API = 'true';

const { Pool } = require(path.resolve(__dirname, 'apps/web/node_modules/pg'));
const { NextRequest } = require(path.resolve(__dirname, 'apps/web/node_modules/next/server'));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  options: '-c search_path=popolive,public',
});

// Import route handlers
const communityHonorRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/honor/[userId]/route.ts'));
const vipHonorRoute = require(path.resolve(__dirname, 'apps/web/app/api/honor/levels/[userId]/route.ts'));
const medalsMeRoute = require(path.resolve(__dirname, 'apps/web/app/api/medals/me/route.ts'));
const medalsCatalogRoute = require(path.resolve(__dirname, 'apps/web/app/api/medals/catalog/route.ts'));
const communityMedalsCatalogRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/medals/catalog/route.ts'));
const medalsUserRoute = require(path.resolve(__dirname, 'apps/web/app/api/medals/user/[userId]/route.ts'));
const communityMedalsUserRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/medals/user/[userId]/route.ts'));

// Import services
const { awardMedalToUser, getMedalCatalog, getHonorLevels, getUserMedals } = require(path.resolve(__dirname, 'apps/web/lib/vipApiService.ts'));
const { createSession } = require(path.resolve(__dirname, 'apps/web/lib/auth.ts'));

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;

function assert(condition, message) {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  ✓ [PASS] ${message}`);
  } else {
    failedChecks++;
    console.error(`  ✗ [FAIL] ${message}`);
  }
}

const USER_BROADCASTER_ID = '00000000-0000-0000-0000-b10b00000001';
const USER_PATRON_ID = '00000000-0000-0000-0000-b10b00000002';
const USER_EMPTY_ID = '00000000-0000-0000-0000-b10b00000009';

let tokenBroadcaster = '';
let tokenPatron = '';
let tokenEmpty = '';

async function setup() {
  const client = await pool.connect();
  try {
    console.log('\n--- SETTING UP B10 PROMPT 2 TEST ENVIRONMENT ---');

    // Clean test user data
    await client.query(`DELETE FROM popolive.user_medals WHERE user_id IN ($1, $2, $3)`, [USER_BROADCASTER_ID, USER_PATRON_ID, USER_EMPTY_ID]);
    await client.query(`DELETE FROM popolive.user_recognition_preferences WHERE user_id IN ($1, $2, $3)`, [USER_BROADCASTER_ID, USER_PATRON_ID, USER_EMPTY_ID]);
    await client.query(`DELETE FROM popolive.user_recognition_progress WHERE user_id IN ($1, $2, $3)`, [USER_BROADCASTER_ID, USER_PATRON_ID, USER_EMPTY_ID]);
    await client.query(`DELETE FROM popolive.honor_recognition_requests WHERE user_id IN ($1, $2, $3)`, [USER_BROADCASTER_ID, USER_PATRON_ID, USER_EMPTY_ID]);
    await client.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2, $3)`, [USER_BROADCASTER_ID, USER_PATRON_ID, USER_EMPTY_ID]);

    // 1. Broadcaster User (High received diamond points, adult verified, PK)
    await client.query(`
      INSERT INTO popolive.users (
        id, poppo_id, nickname, birthdate, is_adult_verified, is_face_verified, country, role, status, avatar_url, wealth_level, created_at, updated_at
      ) VALUES ($1, '982001', 'StarHostFatimaB10', '1996-03-12', true, true, 'Pakistan', 'user', 'active', 'https://example.com/avatar1.png', 5, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET
        is_adult_verified = true, is_face_verified = true, country = 'Pakistan', status = 'active', updated_at = NOW()`,
      [USER_BROADCASTER_ID]
    );

    await client.query(`
      INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points, created_at, updated_at)
      VALUES ($1, 5000, 1500, 200, 2500, NOW(), NOW())
      ON CONFLICT (user_id) DO UPDATE SET
        coins = 5000, total_spent_coins = 200, total_received_points = 2500, updated_at = NOW()`,
      [USER_BROADCASTER_ID]
    );

    // 2. Patron User (High coin spending, adult verified)
    await client.query(`
      INSERT INTO popolive.users (
        id, poppo_id, nickname, birthdate, is_adult_verified, is_face_verified, country, role, status, avatar_url, wealth_level, created_at, updated_at
      ) VALUES ($1, '982002', 'GifterRazaB10', '1994-07-25', true, false, 'Pakistan', 'user', 'active', 'https://example.com/avatar2.png', 15, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET
        is_adult_verified = true, country = 'Pakistan', status = 'active', updated_at = NOW()`,
      [USER_PATRON_ID]
    );

    await client.query(`
      INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points, created_at, updated_at)
      VALUES ($1, 15000, 0, 6000, 50, NOW(), NOW())
      ON CONFLICT (user_id) DO UPDATE SET
        coins = 15000, total_spent_coins = 6000, total_received_points = 50, updated_at = NOW()`,
      [USER_PATRON_ID]
    );

    // 3. Empty User (No activity, 0 coins, 0 points, never spent)
    await client.query(`
      INSERT INTO popolive.users (
        id, poppo_id, nickname, birthdate, is_adult_verified, is_face_verified, country, role, status, avatar_url, wealth_level, created_at, updated_at
      ) VALUES ($1, '982009', 'NewbieNoobB10', '2000-01-01', false, false, 'UAE', 'user', 'active', 'https://example.com/avatar9.png', 1, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET
        is_adult_verified = false, country = 'UAE', status = 'active', updated_at = NOW()`,
      [USER_EMPTY_ID]
    );

    await client.query(`
      INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points, created_at, updated_at)
      VALUES ($1, 0, 0, 0, 0, NOW(), NOW())
      ON CONFLICT (user_id) DO UPDATE SET
        coins = 0, total_spent_coins = 0, total_received_points = 0, updated_at = NOW()`,
      [USER_EMPTY_ID]
    );

    // Create session tokens
    const s1 = await createSession(USER_BROADCASTER_ID);
    tokenBroadcaster = s1.sessionToken;

    const s2 = await createSession(USER_PATRON_ID);
    tokenPatron = s2.sessionToken;

    const s3 = await createSession(USER_EMPTY_ID);
    tokenEmpty = s3.sessionToken;

    console.log(`✓ Setup complete: Users ready, Wallets initialized, Sessions active.`);
  } finally {
    client.release();
  }
}

async function runTests() {
  await setup();

  console.log('\n======================================================');
  console.log('TEST 1: HONOR BARS RETRIEVAL WITH REAL POSTGRESQL VALUES');
  console.log('======================================================');
  {
    // 1. Patron User: High spending (6000 spent coins -> Wealth Level 15 Royal Magnate)
    const req1 = new NextRequest(`http://localhost:3000/api/community/honor/${USER_PATRON_ID}`, { method: 'GET' });
    const res1 = await communityHonorRoute.GET(req1, { params: { userId: USER_PATRON_ID } });
    const body1 = await res1.json();

    assert(res1.status === 200, 'GET /api/community/honor/:userId returns HTTP 200');
    assert(body1.success === true, 'Response contains success: true');
    assert(Boolean(body1.wealth), 'Response contains wealth object');
    assert(body1.wealth.level === 15, 'Patron Wealth Level is 15 (Royal Magnate)');
    assert(body1.wealth.levelName === 'Royal Magnate', 'Wealth Level title is "Royal Magnate"');
    assert(body1.wealth.currentScore === 6000, 'Current score matches actual DB total_spent_coins (6,000)');
    assert(body1.wealth.nextThreshold === 25000, 'Next threshold is 25,000');
    assert(body1.wealth.progressPercent === 24, 'Progress percent is 24%');

    // 2. Broadcaster User: High received points (2500 points -> Shining Level 5 Superstar Streamer)
    const req2 = new NextRequest(`http://localhost:3000/api/honor/levels/${USER_BROADCASTER_ID}`, { method: 'GET' });
    const res2 = await vipHonorRoute.GET(req2, { params: { userId: USER_BROADCASTER_ID } });
    const body2 = await res2.json();

    assert(res2.status === 200, 'GET /api/honor/levels/:userId returns HTTP 200');
    assert(body2.success === true, 'Response contains success: true');
    assert(body2.shining.level === 5, 'Broadcaster Shining Level is 5 (Superstar Streamer)');
    assert(body2.shining.levelName === 'Superstar Streamer', 'Shining Level title is "Superstar Streamer"');
    assert(body2.shining.currentScore === 2500, 'Shining score matches DB total_received_points (2,500)');
    assert(body2.shining.nextThreshold === 5000, 'Next threshold is 5,000');
    assert(body2.shining.progressPercent === 50, 'Progress percent is 50%');

    // 3. Authenticated "me" lookup
    const reqMe = new NextRequest('http://localhost:3000/api/community/honor/me', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenPatron}` },
    });
    const resMe = await communityHonorRoute.GET(reqMe, { params: { userId: 'me' } });
    const bodyMe = await resMe.json();

    assert(resMe.status === 200, 'GET /api/community/honor/me returns HTTP 200 for authenticated user');
    assert(bodyMe.userId === USER_PATRON_ID, 'Resolved "me" to authenticated patron user ID');
    assert(bodyMe.wealth.level === 15, 'Accurate patron wealth level returned via "me"');
  }

  console.log('\n======================================================');
  console.log('TEST 2: EMPTY HONOR RECORDS (NO FABRICATED VALUES)');
  console.log('======================================================');
  {
    const emptyReq = new NextRequest(`http://localhost:3000/api/community/honor/${USER_EMPTY_ID}`, { method: 'GET' });
    const emptyRes = await communityHonorRoute.GET(emptyReq, { params: { userId: USER_EMPTY_ID } });
    const emptyBody = await emptyRes.json();

    assert(emptyRes.status === 200, 'GET /api/community/honor/:emptyUser returns HTTP 200');
    assert(emptyBody.wealth.level === 1, 'Empty user wealth level is 1 (baseline)');
    assert(emptyBody.wealth.currentScore === 0, 'Wealth current score is strictly 0 (no fabrication)');
    assert(emptyBody.wealth.progressPercent === 0, 'Wealth progress percent is 0%');

    assert(emptyBody.shining.level === 1, 'Empty user shining level is 1 (baseline)');
    assert(emptyBody.shining.currentScore === 0, 'Shining current score is strictly 0 (no fabrication)');
    assert(emptyBody.shining.progressPercent === 0, 'Shining progress percent is 0%');

    assert(emptyBody.honor.level === 1, 'Empty user honor level is 1 (baseline)');
    assert(emptyBody.honor.currentScore === 0, 'Honor current score is strictly 0 (no fabrication)');
    assert(emptyBody.honor.progressPercent === 0, 'Honor progress percent is 0%');
  }

  console.log('\n======================================================');
  console.log('TEST 3: MEDAL CATALOG RETRIEVAL FROM POSTGRESQL');
  console.log('======================================================');
  {
    const catReq = new NextRequest('http://localhost:3000/api/medals/catalog', { method: 'GET' });
    const catRes = await medalsCatalogRoute.GET(catReq);
    const catBody = await catRes.json();

    assert(catRes.status === 200, 'GET /api/medals/catalog returns HTTP 200');
    assert(catBody.success === true, 'Response has success: true');
    assert(Array.isArray(catBody.catalog), 'Catalog is an array');
    assert(catBody.count === 8, 'Authoritative catalog has exactly 8 medals from migration 062');

    // Verify properties of first medal
    const m1 = catBody.catalog.find((m) => m.id === 'med_01');
    assert(Boolean(m1), 'med_01 (Top Broadcaster 2026) is present');
    assert(m1.name === 'Top Broadcaster 2026', 'Medal name matches migration 062 seed');
    assert(m1.category === 'Honor', 'Medal category is Honor');
    assert(m1.rarity === 'Legendary', 'Medal rarity is Legendary');
    assert(m1.iconEmoji === '🏆', 'Medal icon emoji is 🏆');
    assert(m1.criteriaType === 'diamond_points', 'Criteria type is diamond_points');
    assert(m1.criteriaThreshold === 1000, 'Criteria threshold is 1,000 points');

    // Community namespace endpoint verification
    const commCatReq = new NextRequest('http://localhost:3000/api/community/medals/catalog', { method: 'GET' });
    const commCatRes = await communityMedalsCatalogRoute.GET(commCatReq);
    const commCatBody = await commCatRes.json();
    assert(commCatRes.status === 200, 'GET /api/community/medals/catalog returns HTTP 200');
    assert(commCatBody.count === 8, 'Community catalog endpoint returns same 8 medals');
  }

  console.log('\n======================================================');
  console.log('TEST 4: USER MEDAL RETRIEVAL & AUTOMATED CRITERIA EVALUATION');
  console.log('======================================================');
  {
    // Broadcaster: 2500 points (>= 1000), adult & face verified, Pakistan
    // Qualifies for: med_01 (Top Broadcaster), med_02 (Karachi Star), med_03 (Gift Master >= 100), med_04 (Loyal Fan >= 500), med_08 (Verified Creator)
    const meReq = new NextRequest('http://localhost:3000/api/medals/me', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenBroadcaster}` },
    });
    const meRes = await medalsMeRoute.GET(meReq);
    const meBody = await meRes.json();

    assert(meRes.status === 200, 'GET /api/medals/me returns HTTP 200');
    assert(meBody.success === true, 'Response has success: true');
    assert(meBody.userId === USER_BROADCASTER_ID, 'Medals mapped to authenticated user');
    assert(meBody.total === 8, 'Total medals evaluated is 8');
    assert(meBody.unlockedCount >= 4, `Broadcaster has earned ${meBody.unlockedCount} unlocked medals`);

    const m1 = meBody.medals.find((m) => m.id === 'med_01');
    assert(m1.isUnlocked === true, 'med_01 (Top Broadcaster 2026) is unlocked from diamond points >= 1000');
    assert(Boolean(m1.unlockedDate), 'Unlocked date is populated');

    const m2 = meBody.medals.find((m) => m.id === 'med_02');
    assert(m2.isUnlocked === true, 'med_02 (Karachi Star) is unlocked for Pakistan broadcaster');

    const m8 = meBody.medals.find((m) => m.id === 'med_08');
    assert(m8.isUnlocked === true, 'med_08 (Verified Creator) is unlocked from adult verification');

    const m5 = meBody.medals.find((m) => m.id === 'med_05');
    assert(m5.isUnlocked === false, 'med_05 (PK Champion) remains locked (requires 50 PK battle wins)');
    assert(m5.unlockedDate === null, 'Locked medal unlockedDate is null');

    // Verify unlocked medals persisted to PostgreSQL user_medals
    const client = await pool.connect();
    try {
      const dbMedals = await client.query(
        `SELECT medal_id, is_unlocked FROM popolive.user_medals WHERE user_id = $1`,
        [USER_BROADCASTER_ID]
      );
      assert(dbMedals.rows.length >= 4, `PostgreSQL user_medals persisted ${dbMedals.rows.length} rows`);
    } finally {
      client.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 5: BACKEND MEDAL AWARD & DUPLICATE AWARD PREVENTION');
  console.log('======================================================');
  {
    // Authorized backend logic awards med_05 (PK Champion) to Broadcaster
    const awardResult = await awardMedalToUser({
      userId: USER_BROADCASTER_ID,
      medalId: 'med_05',
      metadata: { tournament: 'Karachi Winter PK Cup 2026', wins: 50 },
    });

    assert(awardResult.success === true, 'awardMedalToUser returned success: true');
    assert(awardResult.medalId === 'med_05', 'Awarded medalId is med_05');
    assert(awardResult.duplicate === false, 'First award flagged duplicate: false');

    // Duplicate award attempt
    const dupAwardResult = await awardMedalToUser({
      userId: USER_BROADCASTER_ID,
      medalId: 'med_05',
      metadata: { tournament: 'Duplicate Attempt' },
    });

    assert(dupAwardResult.success === true, 'Duplicate award returns success: true idempotently');
    assert(dupAwardResult.duplicate === true, 'Duplicate award correctly flagged duplicate: true');

    // Verify PostgreSQL composite unique constraint uq_user_medal prevents duplicate rows
    const client = await pool.connect();
    try {
      const rows = await client.query(
        `SELECT COUNT(*)::int as count FROM popolive.user_medals WHERE user_id = $1 AND medal_id = 'med_05'`,
        [USER_BROADCASTER_ID]
      );
      assert(rows.rows[0].count === 1, 'PostgreSQL user_medals has exactly 1 row for (user_id, med_05)');
    } finally {
      client.release();
    }

    // Attempt to award non-existent medal
    let nonExistentFailed = false;
    try {
      await awardMedalToUser({
        userId: USER_BROADCASTER_ID,
        medalId: 'med_fake_99',
      });
    } catch (e) {
      nonExistentFailed = true;
      assert(e.code === 'MEDAL_NOT_FOUND', 'Awarding non-existent medal rejected with MEDAL_NOT_FOUND');
    }
    assert(nonExistentFailed, 'Non-existent medal properly threw error');
  }

  console.log('\n======================================================');
  console.log('TEST 6: CLIENT MEDAL AWARD REJECTION (HTTP 405)');
  console.log('======================================================');
  {
    // 1. POST /api/medals/me
    const postMeReq = new NextRequest('http://localhost:3000/api/medals/me', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenBroadcaster}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ medalId: 'med_06' }),
    });
    const postMeRes = await medalsMeRoute.POST(postMeReq);
    assert(postMeRes.status === 405, 'POST /api/medals/me rejected with HTTP 405 Method Not Allowed');

    // 2. PUT /api/medals/me
    const putMeRes = await medalsMeRoute.PUT();
    assert(putMeRes.status === 405, 'PUT /api/medals/me rejected with HTTP 405 Method Not Allowed');

    // 3. POST /api/medals/user/:userId
    const postUserRes = await medalsUserRoute.POST();
    assert(postUserRes.status === 405, 'POST /api/medals/user/:id rejected with HTTP 405 Method Not Allowed');

    // 4. POST /api/community/honor/:userId
    const postHonorRes = await communityHonorRoute.POST();
    assert(postHonorRes.status === 405, 'POST /api/community/honor/:id rejected with HTTP 405 Method Not Allowed');
  }

  console.log('\n======================================================');
  console.log('TEST 7: PUBLIC PROFILE MEDALS & PRIVACY VISIBILITY');
  console.log('======================================================');
  {
    // Public viewer (Patron) viewing Broadcaster medals
    const pubReq = new NextRequest(`http://localhost:3000/api/medals/user/${USER_BROADCASTER_ID}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenPatron}` },
    });
    const pubRes = await medalsUserRoute.GET(pubReq, { params: { userId: USER_BROADCASTER_ID } });
    const pubBody = await pubRes.json();

    assert(pubRes.status === 200, 'GET /api/medals/user/:userId returns HTTP 200');
    assert(pubBody.isHiddenByPreferences === false, 'Medals visible when user has not hidden them');
    assert(pubBody.medals.every((m) => m.isUnlocked === true), 'Public viewer ONLY sees unlocked medals (no locked slots)');

    // Now test privacy setting: hide_badge_on_profile = true
    const client = await pool.connect();
    try {
      await client.query(`
        INSERT INTO popolive.user_recognition_preferences (user_id, hide_badge_on_profile, updated_at)
        VALUES ($1, true, NOW())
        ON CONFLICT (user_id) DO UPDATE SET hide_badge_on_profile = true, updated_at = NOW()`,
        [USER_BROADCASTER_ID]
      );
    } finally {
      client.release();
    }

    // Public viewer requests again
    const pubReq2 = new NextRequest(`http://localhost:3000/api/medals/user/${USER_BROADCASTER_ID}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenPatron}` },
    });
    const pubRes2 = await medalsUserRoute.GET(pubReq2, { params: { userId: USER_BROADCASTER_ID } });
    const pubBody2 = await pubRes2.json();

    assert(pubBody2.isHiddenByPreferences === true, 'Public viewer blocked by hide_badge_on_profile preference');
    assert(pubBody2.medals.length === 0, 'Zero medals returned to public viewer when hidden by preferences');

    // Owner viewing themselves still receives full list
    const ownerReq = new NextRequest(`http://localhost:3000/api/medals/user/${USER_BROADCASTER_ID}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenBroadcaster}` },
    });
    const ownerRes = await medalsUserRoute.GET(ownerReq, { params: { userId: USER_BROADCASTER_ID } });
    const ownerBody = await ownerRes.json();

    assert(ownerBody.isHiddenByPreferences === false, 'Owner viewing themselves bypasses privacy hide');
    assert(ownerBody.medals.length === 8, 'Owner sees full 8 medals with lock status');
  }

  console.log('\n======================================================');
  console.log('TEST 8: UNAUTHORIZED ACCESS REJECTIONS (HTTP 401)');
  console.log('======================================================');
  {
    // 1. GET /api/medals/me without auth
    const unauthMedals = await medalsMeRoute.GET(new NextRequest('http://localhost:3000/api/medals/me', { method: 'GET' }));
    assert(unauthMedals.status === 401, 'Unauthenticated /api/medals/me returns HTTP 401');

    // 2. GET /api/community/honor/me without auth
    const unauthHonor = await communityHonorRoute.GET(new NextRequest('http://localhost:3000/api/community/honor/me', { method: 'GET' }), { params: { userId: 'me' } });
    assert(unauthHonor.status === 401, 'Unauthenticated /api/community/honor/me returns HTTP 401');

    // 3. GET /api/honor/levels/me without auth
    const unauthLevels = await vipHonorRoute.GET(new NextRequest('http://localhost:3000/api/honor/levels/me', { method: 'GET' }), { params: { userId: 'me' } });
    assert(unauthLevels.status === 401, 'Unauthenticated /api/honor/levels/me returns HTTP 401');
  }

  console.log('\n======================================================');
  console.log('TEST 9: MOBILE & WEB CONSISTENCY + NO FIXTURE FALLBACK');
  console.log('======================================================');
  {
    // Client flags verification
    const clientFlags = require(path.resolve(__dirname, 'apps/web/lib/clientFlags.ts'));
    assert(clientFlags.USE_COMMUNITY_API === true, 'Web clientFlag USE_COMMUNITY_API is true');
    assert(clientFlags.USE_FINAL_API === false, 'Web clientFlag USE_FINAL_API remains strictly false');

    // Compare /api/community/honor/:userId with /api/honor/levels/:userId
    const cRes = await communityHonorRoute.GET(new NextRequest(`http://localhost:3000/api/community/honor/${USER_PATRON_ID}`), { params: { userId: USER_PATRON_ID } });
    const cBody = await cRes.json();

    const vRes = await vipHonorRoute.GET(new NextRequest(`http://localhost:3000/api/honor/levels/${USER_PATRON_ID}`), { params: { userId: USER_PATRON_ID } });
    const vBody = await vRes.json();

    assert(cBody.wealth.level === vBody.wealth.level, 'Community and VIP routes return identical wealth level');
    assert(cBody.shining.level === vBody.shining.level, 'Community and VIP routes return identical shining level');
    assert(cBody.honor.level === vBody.honor.level, 'Community and VIP routes return identical honor level');
  }

  console.log('\n======================================================');
  console.log('TEST 10: REFRESH PERSISTENCE & DATABASE INTEGRITY');
  console.log('======================================================');
  {
    const client = await pool.connect();
    try {
      const medalsCheck = await client.query(
        `SELECT COUNT(*)::int as count FROM popolive.user_medals WHERE user_id = $1`,
        [USER_BROADCASTER_ID]
      );
      assert(medalsCheck.rows[0].count >= 4, 'PostgreSQL user_medals permanently persisted');

      const catCheck = await client.query(`SELECT COUNT(*)::int as count FROM popolive.medal_catalog`);
      assert(catCheck.rows[0].count === 8, 'PostgreSQL medal_catalog remains intact with 8 items');
    } finally {
      client.release();
    }
  }

  console.log('\n======================================================');
  console.log(`TEST SUMMARY: ${passedChecks}/${totalChecks} PASSED (${failedChecks} FAILED)`);
  console.log('======================================================');

  await pool.end();
  if (failedChecks > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  pool.end();
  process.exit(1);
});
