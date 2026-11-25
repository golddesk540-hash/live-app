/**
 * ==============================================================================
 * POPO LIVE — PHASE B10 PROMPT 1 TEST SUITE
 * FAN CLUB + GUARDIAN + INVITE SYSTEM POSTGRESQL INTEGRATION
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
process.env.NEXT_PUBLIC_USE_STORE_API = 'true';
process.env.USE_STORE_API = 'true';
process.env.NEXT_PUBLIC_USE_VIP_API = 'true';
process.env.USE_VIP_API = 'true';

const { Pool } = require(path.resolve(__dirname, 'apps/web/node_modules/pg'));
const { NextRequest } = require(path.resolve(__dirname, 'apps/web/node_modules/next/server'));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  options: '-c search_path=popolive,public',
});

// Import route handlers
const fanClubsListRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/fan-clubs/route.ts'));
const fanClubsMeRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/fan-clubs/me/route.ts'));
const fanClubDetailRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/fan-clubs/[clubId]/route.ts'));
const fanClubJoinRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/fan-clubs/[clubId]/join/route.ts'));
const fanClubLeaveRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/fan-clubs/[clubId]/leave/route.ts'));
const fanClubMembersRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/fan-clubs/[clubId]/members/route.ts'));

const guardiansListRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/guardians/[userId]/route.ts'));
const guardiansMeRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/guardians/me/route.ts'));
const guardiansBecomeRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/guardians/become/route.ts'));
const guardiansInviteRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/guardians/invite/route.ts'));
const guardiansRespondRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/guardians/[userId]/respond/route.ts'));
const guardianBenefitsRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/guardians/benefits/route.ts'));

const inviteCodeRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/invite/code/route.ts'));
const inviteShareRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/invite/share/route.ts'));
const invitePeopleRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/invite/people/route.ts'));
const inviteValidateRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/invite/validate/route.ts'));
const inviteAcceptRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/invite/accept/route.ts'));
const inviteHistoryRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/invite/history/route.ts'));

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

const USER_A_ID = '00000000-0000-0000-0000-b10a00000001'; // Broadcaster / Host
const USER_B_ID = '00000000-0000-0000-0000-b10b00000002'; // Supporter / Guardian
const USER_C_ID = '00000000-0000-0000-0000-b10c00000003'; // Peer User / Invitee
const USER_UNDERAGE_ID = '00000000-0000-0000-0000-b10e00000009'; // Underage User

let tokenA = '';
let tokenB = '';
let tokenC = '';
let tokenUnderage = '';

const TEST_CLUB_ID = 'club_b10_host_a';

async function setup() {
  const client = await pool.connect();
  try {
    console.log('\n--- SETTING UP B10 PROMPT 1 TEST ENVIRONMENT ---');

    // Clean up previous test community records
    await client.query(`DELETE FROM popolive.fan_club_members WHERE user_id IN ($1, $2, $3, $4)`, [USER_A_ID, USER_B_ID, USER_C_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.fan_clubs WHERE id = $1 OR host_id IN ($2, $3, $4, $5)`, [TEST_CLUB_ID, USER_A_ID, USER_B_ID, USER_C_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.guardians WHERE host_id IN ($1, $2, $3, $4) OR guardian_user_id IN ($1, $2, $3, $4)`, [USER_A_ID, USER_B_ID, USER_C_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.invitations WHERE inviter_id IN ($1, $2, $3, $4) OR invitee_id IN ($1, $2, $3, $4)`, [USER_A_ID, USER_B_ID, USER_C_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.user_invite_codes WHERE user_id IN ($1, $2, $3, $4)`, [USER_A_ID, USER_B_ID, USER_C_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.coin_transactions WHERE user_id IN ($1, $2, $3, $4)`, [USER_A_ID, USER_B_ID, USER_C_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2, $3, $4)`, [USER_A_ID, USER_B_ID, USER_C_ID, USER_UNDERAGE_ID]);
    await client.query(`DELETE FROM popolive.rate_limits WHERE key LIKE 'guardian_%'`);

    // Ensure adult users exist
    const insertUserSql = `
      INSERT INTO popolive.users (
        id, poppo_id, nickname, birthdate, is_adult_verified, role, status, avatar_url, wealth_level, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, 'user', 'active', $6, 5, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET
        is_adult_verified = EXCLUDED.is_adult_verified, status = 'active', birthdate = EXCLUDED.birthdate, updated_at = NOW()`;

    await client.query(insertUserSql, [USER_A_ID, '981001', 'HostAminB10', '1995-05-15', true, 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200']);
    await client.query(insertUserSql, [USER_B_ID, '981002', 'SupporterBilalB10', '1998-08-20', true, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150']);
    await client.query(insertUserSql, [USER_C_ID, '981003', 'InviteeChaudhryB10', '1999-12-10', true, 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100']);
    await client.query(insertUserSql, [USER_UNDERAGE_ID, '981009', 'UnderageChildB10', '2015-01-01', false, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100']);

    // Ensure user wallets exist with coins
    const insertWalletSql = `
      INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, created_at, updated_at)
      VALUES ($1, $2, 0, 0, NOW(), NOW())
      ON CONFLICT (user_id) DO UPDATE SET coins = EXCLUDED.coins, total_spent_coins = 0, updated_at = NOW()`;

    await client.query(insertWalletSql, [USER_A_ID, 20000]);
    await client.query(insertWalletSql, [USER_B_ID, 10000]);
    await client.query(insertWalletSql, [USER_C_ID, 5000]);
    await client.query(insertWalletSql, [USER_UNDERAGE_ID, 1000]);

    // Create authoritative test Fan Club hosted by User A
    await client.query(`
      INSERT INTO popolive.fan_clubs (
        id, host_id, name, description, badge_label, club_level, member_count,
        cover_image_url, accent_tone, is_featured, created_at, updated_at
      ) VALUES (
        $1, $2, 'AMIN KARACHI TITANS', 'Official creator fan club for daily Karachi live broadcasts',
        'Titan Star', 3, 0, 'https://example.com/cover_titans.png', 'gold', true, NOW(), NOW()
      )`,
      [TEST_CLUB_ID, USER_A_ID]
    );

    // Create session tokens
    const sA = await createSession(USER_A_ID);
    tokenA = sA.sessionToken;

    const sB = await createSession(USER_B_ID);
    tokenB = sB.sessionToken;

    const sC = await createSession(USER_C_ID);
    tokenC = sC.sessionToken;

    const sU = await createSession(USER_UNDERAGE_ID);
    tokenUnderage = sU.sessionToken;

    console.log(`✓ Setup complete: Users ready, Sessions created. Host A: ${tokenA.substring(0, 10)}...`);
  } finally {
    client.release();
  }
}

async function runTests() {
  await setup();

  console.log('\n======================================================');
  console.log('TEST 1: FAN CLUB RETRIEVAL & DETAILS API');
  console.log('======================================================');
  {
    // 1. List fan clubs
    const listReq = new NextRequest('http://localhost:3000/api/community/fan-clubs', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const listRes = await fanClubsListRoute.GET(listReq);
    const listBody = await listRes.json();

    assert(listRes.status === 200, 'GET /api/community/fan-clubs returns HTTP 200');
    assert(listBody.success === true, 'Response contains success: true');
    assert(Array.isArray(listBody.clubs), 'Clubs is an array');
    assert(listBody.clubs.length >= 1, 'Database contains at least 1 fan club');

    const foundTestClub = listBody.clubs.find((c) => c.id === TEST_CLUB_ID);
    assert(Boolean(foundTestClub), 'Test fan club AMIN KARACHI TITANS is returned');
    assert(foundTestClub.badgeLabel === 'Titan Star', 'Fan club badge label is "Titan Star"');
    assert(foundTestClub.hostNickname === 'HostAminB10', 'Enriched host nickname is populated');
    assert(foundTestClub.isJoined === false, 'User B isInitially not joined (isJoined: false)');

    // 2. Search fan clubs filter
    const searchReq = new NextRequest('http://localhost:3000/api/community/fan-clubs?search=TITANS', { method: 'GET' });
    const searchRes = await fanClubsListRoute.GET(searchReq);
    const searchBody = await searchRes.json();
    assert(searchRes.status === 200 && searchBody.clubs.length >= 1, 'Search filter ?search=TITANS returns matching club');

    // 3. Get single fan club detail
    const detailReq = new NextRequest(`http://localhost:3000/api/community/fan-clubs/${TEST_CLUB_ID}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const detailRes = await fanClubDetailRoute.GET(detailReq, { params: { clubId: TEST_CLUB_ID } });
    const detailBody = await detailRes.json();

    assert(detailRes.status === 200, 'GET /api/community/fan-clubs/:clubId returns HTTP 200');
    assert(detailBody.success === true, 'Detail response has success: true');
    assert(detailBody.club.id === TEST_CLUB_ID, 'Returned club ID matches');
    assert(detailBody.club.memberCount === 0, 'Initial member count is 0');

    // 4. Non-existent fan club returns 404
    const notFoundReq = new NextRequest('http://localhost:3000/api/community/fan-clubs/non_existent_club', { method: 'GET' });
    const notFoundRes = await fanClubDetailRoute.GET(notFoundReq, { params: { clubId: 'non_existent_club' } });
    assert(notFoundRes.status === 404, 'Non-existent fan club returns HTTP 404');
  }

  console.log('\n======================================================');
  console.log('TEST 2: FAN CLUB MEMBERSHIP PERSISTENCE (JOIN & LEAVE)');
  console.log('======================================================');
  {
    // 1. User B joins the fan club
    const joinReq = new NextRequest(`http://localhost:3000/api/community/fan-clubs/${TEST_CLUB_ID}/join`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const joinRes = await fanClubJoinRoute.POST(joinReq, { params: { clubId: TEST_CLUB_ID } });
    const joinBody = await joinRes.json();

    assert(joinRes.status === 200, 'POST /api/community/fan-clubs/:clubId/join returns HTTP 200');
    assert(joinBody.success === true, 'Join response has success: true');
    assert(Boolean(joinBody.memberId), 'Member ID returned');
    assert(joinBody.badgeLabel === 'Titan Star', 'Returns unlocked badge label');

    // PostgreSQL persistence check
    const client = await pool.connect();
    try {
      const mCheck = await client.query(
        `SELECT * FROM popolive.fan_club_members WHERE club_id = $1 AND user_id = $2`,
        [TEST_CLUB_ID, USER_B_ID]
      );
      assert(mCheck.rows.length === 1, 'PostgreSQL fan_club_members row persisted for User B');

      const cCheck = await client.query(`SELECT member_count FROM popolive.fan_clubs WHERE id = $1`, [TEST_CLUB_ID]);
      assert(cCheck.rows[0].member_count === 1, 'PostgreSQL fan_clubs.member_count incremented to 1');
    } finally {
      client.release();
    }

    // 2. Duplicate join rejection (HTTP 409)
    const dupJoinRes = await fanClubJoinRoute.POST(joinReq, { params: { clubId: TEST_CLUB_ID } });
    const dupJoinBody = await dupJoinRes.json();
    assert(dupJoinRes.status === 409, 'Duplicate join rejected with HTTP 409 Conflict');
    assert(dupJoinBody.code === 'ALREADY_JOINED', 'Error code is ALREADY_JOINED');

    // 3. User B member details in members list
    const membersReq = new NextRequest(`http://localhost:3000/api/community/fan-clubs/${TEST_CLUB_ID}/members`, { method: 'GET' });
    const membersRes = await fanClubMembersRoute.GET(membersReq, { params: { clubId: TEST_CLUB_ID } });
    const membersBody = await membersRes.json();
    assert(membersRes.status === 200, 'GET /api/community/fan-clubs/:clubId/members returns HTTP 200');
    assert(membersBody.members.length === 1, 'Members array length is 1');
    assert(membersBody.members[0].nickname === 'SupporterBilalB10', 'Member nickname is SupporterBilalB10');

    // 4. Host cannot join their own club as ordinary member
    const hostJoinReq = new NextRequest(`http://localhost:3000/api/community/fan-clubs/${TEST_CLUB_ID}/join`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const hostJoinRes = await fanClubJoinRoute.POST(hostJoinReq, { params: { clubId: TEST_CLUB_ID } });
    assert(hostJoinRes.status === 400, 'Host joining own club rejected with HTTP 400');

    // 5. Host cannot leave their own club
    const hostLeaveReq = new NextRequest(`http://localhost:3000/api/community/fan-clubs/${TEST_CLUB_ID}/leave`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const hostLeaveRes = await fanClubLeaveRoute.DELETE(hostLeaveReq, { params: { clubId: TEST_CLUB_ID } });
    assert(hostLeaveRes.status === 400, 'Host leaving own club rejected with HTTP 400 HOST_CANNOT_LEAVE');

    // 6. User B leaves fan club
    const leaveReq = new NextRequest(`http://localhost:3000/api/community/fan-clubs/${TEST_CLUB_ID}/leave`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const leaveRes = await fanClubLeaveRoute.DELETE(leaveReq, { params: { clubId: TEST_CLUB_ID } });
    const leaveBody = await leaveRes.json();
    assert(leaveRes.status === 200 && leaveBody.success === true, 'DELETE /api/community/fan-clubs/:clubId/leave returns HTTP 200');

    // Verify DB count decremented and row removed
    const client2 = await pool.connect();
    try {
      const mCheck2 = await client2.query(
        `SELECT * FROM popolive.fan_club_members WHERE club_id = $1 AND user_id = $2`,
        [TEST_CLUB_ID, USER_B_ID]
      );
      assert(mCheck2.rows.length === 0, 'PostgreSQL fan_club_members row cleanly removed');

      const cCheck2 = await client2.query(`SELECT member_count FROM popolive.fan_clubs WHERE id = $1`, [TEST_CLUB_ID]);
      assert(cCheck2.rows[0].member_count === 0, 'PostgreSQL fan_clubs.member_count decremented to 0');
    } finally {
      client2.release();
    }

    // 7. Re-leaving when not a member returns 404
    const reLeaveRes = await fanClubLeaveRoute.DELETE(leaveReq, { params: { clubId: TEST_CLUB_ID } });
    assert(reLeaveRes.status === 404, 'Leaving when not a member returns HTTP 404 NOT_A_MEMBER');

    // 8. Underage (<18) user join rejection
    const underageJoinReq = new NextRequest(`http://localhost:3000/api/community/fan-clubs/${TEST_CLUB_ID}/join`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUnderage}` },
    });
    const underageJoinRes = await fanClubJoinRoute.POST(underageJoinReq, { params: { clubId: TEST_CLUB_ID } });
    assert(underageJoinRes.status === 403, 'Underage user fan club join rejected with HTTP 403 AGE_RESTRICTION_18_PLUS');
  }

  console.log('\n======================================================');
  console.log('TEST 3: GUARDIAN RELATIONSHIP RETRIEVAL & ATOMIC PURCHASE');
  console.log('======================================================');
  {
    // 1. Guardian benefits catalog
    const benReq = new NextRequest('http://localhost:3000/api/community/guardians/benefits', { method: 'GET' });
    const benRes = await guardianBenefitsRoute.GET(benReq);
    const benBody = await benRes.json();
    assert(benRes.status === 200 && benBody.benefits.length >= 4, 'GET /api/community/guardians/benefits returns benefits catalog');

    // 2. User B becomes guardian of Host A (atomic 500 coins debit)
    const idempKey = `GUARD_IDEMP_${Date.now()}`;
    const becomeReq = new NextRequest('http://localhost:3000/api/community/guardians/become', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenB}`,
        'Content-Type': 'application/json',
        'x-idempotency-key': idempKey,
      },
      body: JSON.stringify({
        hostId: USER_A_ID,
        tier: 'guardian_angel',
      }),
    });
    const becomeRes = await guardiansBecomeRoute.POST(becomeReq);
    const becomeBody = await becomeRes.json();

    assert(becomeRes.status === 200, 'POST /api/community/guardians/become returns HTTP 200');
    assert(becomeBody.success === true, 'Become guardian response has success: true');
    assert(becomeBody.guardian.tier === 'Guardian Angel', 'Guardian tier is Guardian Angel');
    assert(becomeBody.guardian.coinPrice === 500, 'Coin price is 500');
    assert(becomeBody.newBalance === 9500, 'Wallet coins debited from 10,000 to 9,500');

    // PostgreSQL verification
    const client = await pool.connect();
    try {
      const gCheck = await client.query(
        `SELECT * FROM popolive.guardians WHERE host_id = $1 AND guardian_user_id = $2 AND status = 'active'`,
        [USER_A_ID, USER_B_ID]
      );
      assert(gCheck.rows.length === 1, 'PostgreSQL guardians row exists with status="active"');
      assert(new Date(gCheck.rows[0].expires_at) > new Date(), 'Expires at is set in future (~30 days)');

      const txCheck = await client.query(
        `SELECT * FROM popolive.coin_transactions WHERE user_id = $1 AND direction = 'debit' ORDER BY created_at DESC LIMIT 1`,
        [USER_B_ID]
      );
      assert(txCheck.rows.length === 1 && Number(txCheck.rows[0].coin_amount) === 500, 'PostgreSQL coin_transactions ledger row exists for 500 coins debit');
    } finally {
      client.release();
    }

    // 3. Idempotency replay check
    const replayReq = new NextRequest('http://localhost:3000/api/community/guardians/become', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenB}`,
        'Content-Type': 'application/json',
        'x-idempotency-key': idempKey,
      },
      body: JSON.stringify({
        hostId: USER_A_ID,
        tier: 'guardian_angel',
      }),
    });
    const replayRes = await guardiansBecomeRoute.POST(replayReq);
    const replayBody = await replayRes.json();
    assert(replayRes.status === 200, 'Idempotency replay returns HTTP 200');
    assert(replayBody.deduplicated === true, 'Flagged deduplicated: true');
    assert(replayBody.newBalance === 9500, 'Balance NOT debited twice (remains 9,500)');

    // 4. Self-guardian rejection
    const selfReq = new NextRequest('http://localhost:3000/api/community/guardians/become', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ hostId: USER_A_ID }),
    });
    const selfRes = await guardiansBecomeRoute.POST(selfReq);
    assert(selfRes.status === 400, 'Becoming guardian of oneself rejected with HTTP 400 SELF_GUARDIAN_NOT_ALLOWED');

    // 5. Active guardians retrieval
    const actReq = new NextRequest(`http://localhost:3000/api/community/guardians/${USER_A_ID}`, { method: 'GET' });
    const actRes = await guardiansListRoute.GET(actReq, { params: { userId: USER_A_ID } });
    const actBody = await actRes.json();
    assert(actRes.status === 200 && actBody.count === 1, 'GET /api/community/guardians/:userId returns 1 active guardian');
    assert(actBody.guardians[0].guardianUserId === USER_B_ID, 'Guardian user ID is User B');

    // 6. Caller overview (GET /api/community/guardians/me)
    const meReq = new NextRequest('http://localhost:3000/api/community/guardians/me', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const meRes = await guardiansMeRoute.GET(meReq);
    const meBody = await meRes.json();
    assert(meRes.status === 200, 'GET /api/community/guardians/me returns HTTP 200');
    assert(meBody.protecting.length === 1, 'User B has 1 host in protecting list');
    assert(meBody.protecting[0].hostId === USER_A_ID, 'Protecting host ID is Host A');
  }

  console.log('\n======================================================');
  console.log('TEST 4: GUARDIAN INVITATION & ACCEPTANCE/REJECTION FLOW');
  console.log('======================================================');
  {
    // 1. Host A invites User C to become guardian
    const invReq = new NextRequest('http://localhost:3000/api/community/guardians/invite', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hostId: USER_A_ID,
        targetUserId: USER_C_ID,
        tier: 'silver_guardian',
      }),
    });
    const invRes = await guardiansInviteRoute.POST(invReq);
    const invBody = await invRes.json();

    assert(invRes.status === 200, 'POST /api/community/guardians/invite returns HTTP 200');
    assert(invBody.status === 'pending', 'Invitation status is pending');
    const guardianId = invBody.guardianId;

    // 2. Duplicate invitation rejection
    const dupInvReq = new NextRequest('http://localhost:3000/api/community/guardians/invite', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hostId: USER_A_ID,
        targetUserId: USER_C_ID,
        tier: 'silver_guardian',
      }),
    });
    const dupInvRes = await guardiansInviteRoute.POST(dupInvReq);
    assert(dupInvRes.status === 409, 'Duplicate invitation rejected with HTTP 409');

    // 3. Unauthorized user cannot respond
    const unauthRespReq = new NextRequest(`http://localhost:3000/api/community/guardians/${guardianId}/respond`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'accept' }),
    });
    const unauthRespRes = await guardiansRespondRoute.POST(unauthRespReq, { params: { guardianId } });
    assert(unauthRespRes.status === 403, 'Unauthorized response attempt rejected with HTTP 403 FORBIDDEN');

    // 4. User C accepts invitation
    const acceptReq = new NextRequest(`http://localhost:3000/api/community/guardians/${guardianId}/respond`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenC}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'accept' }),
    });
    const acceptRes = await guardiansRespondRoute.POST(acceptReq, { params: { guardianId } });
    const acceptBody = await acceptRes.json();

    assert(acceptRes.status === 200, 'POST /api/community/guardians/:id/respond accept returns HTTP 200');
    assert(acceptBody.status === 'active', 'Guardian relationship transitioned to active');

    // Verify DB update
    const client = await pool.connect();
    try {
      const gCheck = await client.query(`SELECT status FROM popolive.guardians WHERE id = $1`, [guardianId]);
      assert(gCheck.rows[0].status === 'active', 'PostgreSQL status persisted as active');
    } finally {
      client.release();
    }

    // 5. Responding to already active invitation returns 400
    const reAcceptRes = await guardiansRespondRoute.POST(acceptReq, { params: { guardianId } });
    assert(reAcceptRes.status === 400, 'Responding to already resolved invitation rejected with HTTP 400');
  }

  console.log('\n======================================================');
  console.log('TEST 5: INVITE CODE RETRIEVAL & SHARING');
  console.log('======================================================');
  {
    // 1. Get unique invite code for User A
    const codeReq = new NextRequest('http://localhost:3000/api/community/invite/code', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const codeRes = await inviteCodeRoute.GET(codeReq);
    const codeBody = await codeRes.json();

    assert(codeRes.status === 200, 'GET /api/community/invite/code returns HTTP 200');
    assert(Boolean(codeBody.inviteCode), 'Returns unique invite code');
    assert(codeBody.inviteCode.startsWith('POPO-'), 'Invite code has canonical prefix POPO-');
    assert(codeBody.totalInvitedCount === 0, 'Initial invited count is 0');

    // 2. Share payload
    const shareReq = new NextRequest('http://localhost:3000/api/community/invite/share', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const shareRes = await inviteShareRoute.POST(shareReq);
    const shareBody = await shareRes.json();

    assert(shareRes.status === 200, 'POST /api/community/invite/share returns HTTP 200');
    assert(Boolean(shareBody.shareText), 'Returns formatted shareText');
    assert(Boolean(shareBody.shareUrl), 'Returns shareable deep link');
    assert(Boolean(shareBody.qrCodeUrl), 'Returns QR code endpoint');

    // 3. Underage access rejection
    const underageCodeReq = new NextRequest('http://localhost:3000/api/community/invite/code', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenUnderage}` },
    });
    const underageCodeRes = await inviteCodeRoute.GET(underageCodeReq);
    assert(underageCodeRes.status === 403, 'Underage access to referral invite code rejected with HTTP 403');
  }

  console.log('\n======================================================');
  console.log('TEST 6: INVITE VALIDATION (READ-ONLY, ZERO MUTATION)');
  console.log('======================================================');
  {
    // 1. User A retrieves their invite code
    const client = await pool.connect();
    let inviteCodeA = '';
    try {
      const codeRow = await client.query(`SELECT invite_code FROM popolive.user_invite_codes WHERE user_id = $1`, [USER_A_ID]);
      inviteCodeA = codeRow.rows[0].invite_code;
    } finally {
      client.release();
    }

    // 2. User B validates User A's invite code (Valid)
    const valReq = new NextRequest('http://localhost:3000/api/community/invite/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: inviteCodeA }),
    });
    const valRes = await inviteValidateRoute.POST(valReq);
    const valBody = await valRes.json();

    assert(valRes.status === 200, 'POST /api/community/invite/validate returns HTTP 200');
    assert(valBody.isValid === true, 'Validation reports isValid: true');
    assert(valBody.inviter.id === USER_A_ID, 'Identifies inviter as User A');
    assert(valBody.inviter.nickname === 'HostAminB10', 'Enriched inviter nickname populated');

    // 3. Non-existent code validation
    const fakeValReq = new NextRequest('http://localhost:3000/api/community/invite/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'FAKE-CODE-000' }),
    });
    const fakeValRes = await inviteValidateRoute.POST(fakeValReq);
    const fakeValBody = await fakeValRes.json();
    assert(fakeValBody.isValid === false, 'Fake code reports isValid: false');
    assert(fakeValBody.errorCode === 'INVALID_CODE', 'Error code is INVALID_CODE');

    // 4. Empty code validation
    const emptyValReq = new NextRequest('http://localhost:3000/api/community/invite/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: '' }),
    });
    const emptyValRes = await inviteValidateRoute.POST(emptyValReq);
    const emptyValBody = await emptyValRes.json();
    assert(emptyValBody.isValid === false && emptyValBody.errorCode === 'EMPTY_CODE', 'Empty code reports EMPTY_CODE');

    // 5. Self-invite validation check
    const selfValReq = new NextRequest('http://localhost:3000/api/community/invite/validate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: inviteCodeA }),
    });
    const selfValRes = await inviteValidateRoute.POST(selfValReq);
    const selfValBody = await selfValRes.json();
    assert(selfValBody.isValid === false && selfValBody.errorCode === 'SELF_INVITE_NOT_ALLOWED', 'Self-invite reports SELF_INVITE_NOT_ALLOWED');

    // 6. Zero DB mutation verification
    const client2 = await pool.connect();
    try {
      const invCount = await client2.query(
        `SELECT COUNT(*)::int as cnt FROM popolive.invitations WHERE inviter_id = $1 OR invitee_id = $2`,
        [USER_A_ID, USER_B_ID]
      );
      assert(invCount.rows[0].cnt === 0, 'Zero DB mutations on validate: invitations count remains 0');
    } finally {
      client2.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 7: INVITE ACCEPTANCE & DUPLICATE PREVENTION');
  console.log('======================================================');
  {
    // Retrieve User A's invite code
    const client = await pool.connect();
    let inviteCodeA = '';
    try {
      const codeRow = await client.query(`SELECT invite_code FROM popolive.user_invite_codes WHERE user_id = $1`, [USER_A_ID]);
      inviteCodeA = codeRow.rows[0].invite_code;
    } finally {
      client.release();
    }

    // 1. User B accepts User A's invitation code
    const acceptReq = new NextRequest('http://localhost:3000/api/community/invite/accept', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: inviteCodeA }),
    });
    const acceptRes = await inviteAcceptRoute.POST(acceptReq);
    const acceptBody = await acceptRes.json();

    assert(acceptRes.status === 200, 'POST /api/community/invite/accept returns HTTP 200');
    assert(acceptBody.success === true, 'Accept response has success: true');
    assert(Boolean(acceptBody.invitationId), 'Invitation ID returned');
    assert(acceptBody.inviterId === USER_A_ID, 'Inviter ID matches User A');

    // Verify DB row
    const client2 = await pool.connect();
    try {
      const invCheck = await client2.query(
        `SELECT * FROM popolive.invitations WHERE inviter_id = $1 AND invitee_id = $2`,
        [USER_A_ID, USER_B_ID]
      );
      assert(invCheck.rows.length === 1, 'PostgreSQL invitations row exists for (User A, User B)');
      assert(invCheck.rows[0].code_used === inviteCodeA, 'Code used matches User A invite code');
    } finally {
      client2.release();
    }

    // 2. Duplicate acceptance rejection (HTTP 409 ALREADY_INVITED)
    const dupAcceptReq = new NextRequest('http://localhost:3000/api/community/invite/accept', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: inviteCodeA }),
    });
    const dupAcceptRes = await inviteAcceptRoute.POST(dupAcceptReq);
    const dupAcceptBody = await dupAcceptRes.json();
    assert(dupAcceptRes.status === 409, 'Duplicate acceptance rejected with HTTP 409 Conflict');
    assert(dupAcceptBody.code === 'ALREADY_INVITED', 'Error code is ALREADY_INVITED');

    // 3. Self-invite acceptance rejection (HTTP 400)
    const selfAcceptReq = new NextRequest('http://localhost:3000/api/community/invite/accept', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: inviteCodeA }),
    });
    const selfAcceptRes = await inviteAcceptRoute.POST(selfAcceptReq);
    assert(selfAcceptRes.status === 400, 'Self-invite acceptance rejected with HTTP 400');

    // 4. Inviter (User A) sees User B in invited people list
    const peopleReq = new NextRequest('http://localhost:3000/api/community/invite/people', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const peopleRes = await invitePeopleRoute.GET(peopleReq);
    const peopleBody = await peopleRes.json();
    assert(peopleRes.status === 200 && peopleBody.count === 1, 'GET /api/community/invite/people returns 1 invited person');
    assert(peopleBody.invitedPeople[0].inviteeId === USER_B_ID, 'Invitee ID is User B');
    assert(peopleBody.invitedPeople[0].nickname === 'SupporterBilalB10', 'Invitee nickname is SupporterBilalB10');

    // 5. Invitee (User B) sees User A as their inviter in history
    const histReq = new NextRequest('http://localhost:3000/api/community/invite/history', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const histRes = await inviteHistoryRoute.GET(histReq);
    const histBody = await histRes.json();
    assert(histRes.status === 200, 'GET /api/community/invite/history returns HTTP 200');
    assert(Boolean(histBody.invitedBy), 'User B has invitedBy record');
    assert(histBody.invitedBy.inviterId === USER_A_ID, 'Inviter ID is User A');
  }

  console.log('\n======================================================');
  console.log('TEST 8: UNAUTHORIZED ACCESS REJECTIONS (HTTP 401)');
  console.log('======================================================');
  {
    const noAuth = { method: 'POST' };
    const r1 = await fanClubJoinRoute.POST(new NextRequest(`http://localhost:3000/api/community/fan-clubs/${TEST_CLUB_ID}/join`, noAuth), { params: { clubId: TEST_CLUB_ID } });
    assert(r1.status === 401, 'Unauthenticated fan club join returns HTTP 401');

    const r2 = await fanClubLeaveRoute.DELETE(new NextRequest(`http://localhost:3000/api/community/fan-clubs/${TEST_CLUB_ID}/leave`, { method: 'DELETE' }), { params: { clubId: TEST_CLUB_ID } });
    assert(r2.status === 401, 'Unauthenticated fan club leave returns HTTP 401');

    const r3 = await guardiansBecomeRoute.POST(new NextRequest('http://localhost:3000/api/community/guardians/become', noAuth));
    assert(r3.status === 401, 'Unauthenticated become guardian returns HTTP 401');

    const r4 = await guardiansMeRoute.GET(new NextRequest('http://localhost:3000/api/community/guardians/me', { method: 'GET' }));
    assert(r4.status === 401, 'Unauthenticated guardians overview returns HTTP 401');

    const r5 = await inviteCodeRoute.GET(new NextRequest('http://localhost:3000/api/community/invite/code', { method: 'GET' }));
    assert(r5.status === 401, 'Unauthenticated invite code returns HTTP 401');

    const r6 = await inviteAcceptRoute.POST(new NextRequest('http://localhost:3000/api/community/invite/accept', noAuth));
    assert(r6.status === 401, 'Unauthenticated invite accept returns HTTP 401');
  }

  console.log('\n======================================================');
  console.log('TEST 9: MOBILE & WEB CONSISTENCY + NO FIXTURE FALLBACK');
  console.log('======================================================');
  {
    // Verify client flags
    const clientFlags = require(path.resolve(__dirname, 'apps/web/lib/clientFlags.ts'));
    assert(clientFlags.USE_COMMUNITY_API === true, 'Web clientFlag USE_COMMUNITY_API is true');
    assert(clientFlags.USE_FINAL_API === false, 'Web clientFlag USE_FINAL_API remains strictly false');

    // Verify DB persistence after all operations
    const client = await pool.connect();
    try {
      const fcCheck = await client.query(`SELECT id, member_count FROM popolive.fan_clubs WHERE id = $1`, [TEST_CLUB_ID]);
      assert(fcCheck.rows.length === 1, 'PostgreSQL fan club persists accurately');

      const gCount = await client.query(`SELECT COUNT(*)::int as cnt FROM popolive.guardians WHERE host_id = $1`, [USER_A_ID]);
      assert(gCount.rows[0].cnt >= 2, 'PostgreSQL guardians persist with active records');

      const invCount = await client.query(`SELECT COUNT(*)::int as cnt FROM popolive.invitations WHERE inviter_id = $1`, [USER_A_ID]);
      assert(invCount.rows[0].cnt === 1, 'PostgreSQL invitations persist with 1 referral');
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

runTests().catch(async (err) => {
  console.error('Test Suite Fatal Error:', err);
  try { await pool.end(); } catch (_) {}
  process.exit(1);
});
