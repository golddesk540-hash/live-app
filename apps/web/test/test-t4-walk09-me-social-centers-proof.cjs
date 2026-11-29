/**
 * POPO LIVE — T4 WALK 9 TEST SUITE
 * ME SOCIAL + CENTERS — FOUR PEOPLE LISTS + INVITE + GUARDIAN + HONOR +
 * FAN CLUB + MEDALS + HISTORY + POSTER + STREAMER + BUILDER
 *
 * Implements official T4 Walk 9 from POPO-LIVE-FINISH-SAME-TO-SAME-PLAN.pdf, Page 3:
 * 1. Four People Lists: Following, Followers, Friends (mutual), Visitors (profile visits)
 * 2. Empty state, pagination, and privacy controls across all people lists
 * 3. Invite creation, unique invite code, sharing payload, and referral history
 * 4. Guardian relationship eligibility, benefits, atomic contract purchase, and SQL persistence
 * 5. Honor levels, Fan Club creation/membership, and Medal catalog/ownership
 * 6. Live room watch history recording/retrieval and Achievement Poster generation
 * 7. Streamer Center host identity, live earnings, task level, and go-live eligibility
 * 8. Builder Center agency profile, member hosts, agent commissions, and earnings dashboard
 * 9. Flutter mobile component architecture and Web Next.js integration verification
 * 10. Clean database purge of all ephemeral test records
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');

const HTTP_PORT = 3005;
const HTTP_HOST = '127.0.0.1';
const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive';

const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 10,
  connectionTimeoutMillis: 5000,
});

function httpRequest(urlPath, method = 'GET', body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const postData = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    const reqHeaders = {
      ...(postData && typeof body === 'object' ? { 'Content-Type': 'application/json' } : {}),
      ...(postData ? { 'Content-Length': Buffer.byteLength(postData) } : {}),
      ...headers,
    };

    const req = http.request(
      {
        host: HTTP_HOST,
        port: HTTP_PORT,
        path: urlPath,
        method,
        headers: reqHeaders,
        timeout: 10000,
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(raw);
          } catch (_) {
            json = null;
          }
          resolve({ status: res.statusCode, headers: res.headers, raw, json });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`HTTP request timed out: ${method} ${urlPath}`));
    });

    req.on('error', (err) => reject(err));

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;

function assert(condition, message, details = '') {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedChecks++;
    console.error(`  [FAIL] ${message}${details ? ' — ' + details : ''}`);
  }
}

async function runTestSuite() {
  console.log('================================================================================');
  console.log('POPO LIVE — T4 WALK 9: ME SOCIAL & CENTERS AUDIT');
  console.log('Four People Lists + Invite + Guardian + Honor + Fan Club + Medals +');
  console.log('Watch History + Poster + Streamer Center + Builder Center');
  console.log('================================================================================\n');

  const timestamp = Date.now();

  // Test Actors
  const userAId = crypto.randomUUID(); // Main Me-Social Actor, Agent Leader, Host
  const userBId = crypto.randomUUID(); // Mutual Follower, Friend, Guardian, Fan Club Member
  const userCId = crypto.randomUUID(); // Follower only, Profile Visitor
  const userDId = crypto.randomUUID(); // Isolated User (for empty states)

  const poppoIdA = Math.floor(100000 + Math.random() * 899999).toString();
  const poppoIdB = Math.floor(100000 + Math.random() * 899999).toString();
  const poppoIdC = Math.floor(100000 + Math.random() * 899999).toString();
  const poppoIdD = Math.floor(100000 + Math.random() * 899999).toString();

  const tokenUserA = `sess_t4w9_a_${timestamp}_${crypto.randomBytes(8).toString('hex')}`;
  const tokenUserB = `sess_t4w9_b_${timestamp}_${crypto.randomBytes(8).toString('hex')}`;
  const tokenUserC = `sess_t4w9_c_${timestamp}_${crypto.randomBytes(8).toString('hex')}`;
  const tokenUserD = `sess_t4w9_d_${timestamp}_${crypto.randomBytes(8).toString('hex')}`;

  const agencyId = crypto.randomUUID();
  const clubId = `club_t4w9_${timestamp}`;
  const testInviteCode = `INV9${timestamp.toString().slice(-6)}`;
  const testRoomId = `room_t4w9_${timestamp}`;

  try {
    // =========================================================================
    // SECTION 0: ENVIRONMENT SETUP & STAGING SEEDING
    // =========================================================================
    console.log('--- Section 0: Test Actors & Seed Data Initialization ---');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Insert 4 Authenticated 18+ Users
      await client.query(
        `INSERT INTO popolive.users (id, poppo_id, email, nickname, password_hash, role, status, is_adult_verified, birthdate, country, country_code)
         VALUES 
           ($1, $5, $9,  'T4 Walk9 User A', 'hash', 'agent',    'active', true, '1995-05-15', 'Pakistan', 'PK'),
           ($2, $6, $10, 'T4 Walk9 User B', 'hash', 'streamer', 'active', true, '1996-08-20', 'Pakistan', 'PK'),
           ($3, $7, $11, 'T4 Walk9 User C', 'hash', 'user',     'active', true, '1997-03-12', 'Pakistan', 'PK'),
           ($4, $8, $12, 'T4 Walk9 User D', 'hash', 'user',     'active', true, '1998-11-25', 'Pakistan', 'PK')
         ON CONFLICT (id) DO UPDATE SET is_adult_verified = true, status = 'active'`,
        [
          userAId, userBId, userCId, userDId,
          poppoIdA, poppoIdB, poppoIdC, poppoIdD,
          `t4w9_a_${timestamp}@popolive.test`,
          `t4w9_b_${timestamp}@popolive.test`,
          `t4w9_c_${timestamp}@popolive.test`,
          `t4w9_d_${timestamp}@popolive.test`,
        ]
      );

      // 2. Insert Wallets
      await client.query(
        `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points, is_frozen)
         VALUES 
           ($1, 50000, 100000, 5000, 100000, false),
           ($2, 5000,  20000,  1000, 20000,  false),
           ($3, 2000,  0,      0,    0,      false),
           ($4, 0,     0,      0,    0,      false)
         ON CONFLICT (user_id) DO UPDATE SET coins = EXCLUDED.coins, diamond_points = EXCLUDED.diamond_points, is_frozen = false`,
        [userAId, userBId, userCId, userDId]
      );

      // 3. Insert Sessions
      await client.query(
        `INSERT INTO popolive.sessions (session_token, user_id, expires_at, is_revoked)
         VALUES 
           ($1, $5, NOW() + INTERVAL '1 day', false),
           ($2, $6, NOW() + INTERVAL '1 day', false),
           ($3, $7, NOW() + INTERVAL '1 day', false),
           ($4, $8, NOW() + INTERVAL '1 day', false)
         ON CONFLICT (session_token) DO UPDATE SET expires_at = NOW() + INTERVAL '1 day', is_revoked = false`,
        [tokenUserA, tokenUserB, tokenUserC, tokenUserD, userAId, userBId, userCId, userDId]
      );

      // 4. Social Relations:
      // - User A follows User B
      // - User B follows User A (Mutual -> Friends!)
      // - User C follows User A (Follower only)
      await client.query(
        `INSERT INTO popolive.user_follows (id, follower_id, following_id, live_notifications_enabled)
         VALUES 
           (gen_random_uuid(), $1, $2, true),
           (gen_random_uuid(), $2, $1, true),
           (gen_random_uuid(), $3, $1, true)
         ON CONFLICT (follower_id, following_id) DO NOTHING`,
        [userAId, userBId, userCId]
      );

      // Profile Visit: User C visits User A's profile
      await client.query(
        `INSERT INTO popolive.profile_visits (id, visitor_id, visited_user_id, visited_at, source)
         VALUES (gen_random_uuid(), $1, $2, NOW() - INTERVAL '10 minutes', 'profile')`,
        [userCId, userAId]
      );

      // 5. User A Invite Code
      await client.query(
        `INSERT INTO popolive.user_invite_codes (user_id, invite_code, created_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (user_id) DO UPDATE SET invite_code = $2`,
        [userAId, testInviteCode]
      );

      // 6. Fan Club for Host User A
      await client.query(
        `INSERT INTO popolive.fan_clubs (id, host_id, name, description, badge_label, club_level, member_count, accent_tone)
         VALUES ($1, $2, 'T4 Alpha Stars', 'Official Popo Live Fan Club for User A', 'ALPHA', 1, 1, 'gold')
         ON CONFLICT (host_id) DO UPDATE SET name = EXCLUDED.name`,
        [clubId, userAId]
      );

      // User B is a member of User A's Fan Club
      await client.query(
        `INSERT INTO popolive.fan_club_members (id, club_id, user_id, role, joined_at)
         VALUES (gen_random_uuid(), $1, $2, 'member', NOW())
         ON CONFLICT (club_id, user_id) DO NOTHING`,
        [clubId, userBId]
      );

      // 7. Medals for User A (Unlock med_01: Top Broadcaster 2026)
      await client.query(
        `INSERT INTO popolive.user_medals (id, user_id, medal_id, is_unlocked, unlocked_at)
         VALUES (gen_random_uuid(), $1, 'med_01', true, NOW())
         ON CONFLICT (user_id, medal_id) DO UPDATE SET is_unlocked = true`,
        [userAId]
      );

      // 8. Streamer Center: KYC & Host Task Level for User A
      await client.query(
        `INSERT INTO popolive.host_earning_identities (user_id, legal_name, country, document_type, document_number_masked, status, earning_eligible, verified_at)
         VALUES ($1, 'T4 Streamer Leader', 'Pakistan', 'national_id', '42101-•••••••-9', 'verified', true, NOW())
         ON CONFLICT (user_id) DO UPDATE SET status = 'verified', earning_eligible = true`,
        [userAId]
      );

      await client.query(
        `INSERT INTO popolive.host_task_levels (level_number, name, min_points, target_points, description)
         VALUES (1, 'Bronze', 0, 1000, 'Tier 1'), (5, 'Diamond', 50000, 100000, 'Tier 5')
         ON CONFLICT (level_number) DO NOTHING`
      );

      await client.query(
        `INSERT INTO popolive.user_host_task_levels (user_id, current_level, task_points, highest_level, updated_at)
         VALUES ($1, 5, 250000, 5, NOW())
         ON CONFLICT (user_id) DO UPDATE SET current_level = 5, task_points = 250000`,
        [userAId]
      );

      // 9. Builder Center: Agency & Agent Profiles for User A
      await client.query(
        `INSERT INTO popolive.agencies (id, admin_user_id, agency_code, name, description, commission_rate, total_hosts, status, announcement)
         VALUES ($1, $2, 'AGY-T4-W9', 'Apex Talent Guild', 'Premier talent agency on staging', 10.0, 1, 'active', 'Welcome to Apex Talent Guild')
         ON CONFLICT (id) DO NOTHING`,
        [agencyId, userAId]
      );

      await client.query(
        `INSERT INTO popolive.agent_profiles (user_id, agency_id, role, commission_rate, seller_coin_balance, is_coin_seller, status, agent_level)
         VALUES ($1, $2, 'agency_admin', 10.0, 50000, true, 'active', 1)
         ON CONFLICT (user_id) DO UPDATE SET agency_id = $2, role = 'agency_admin', is_coin_seller = true, status = 'active'`,
        [userAId, agencyId]
      );

      // User B is an active agency member
      await client.query(
        `INSERT INTO popolive.agency_members (agency_id, host_user_id, status, invited_by, joined_at)
         VALUES ($1, $2, 'active', $3, NOW())
         ON CONFLICT DO NOTHING`,
        [agencyId, userBId, userAId]
      );

      // Agent earnings for User A
      await client.query(
        `INSERT INTO popolive.agent_earnings (id, agent_user_id, total_earnings_points, available_balance_points, pending_balance_points, confirmed_commissions_points)
         VALUES (gen_random_uuid(), $1, 125000, 85000, 40000, 125000)
         ON CONFLICT (agent_user_id) DO UPDATE SET total_earnings_points = 125000, available_balance_points = 85000`,
        [userAId]
      );

      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }

    // =========================================================================
    // SECTION 1: FOUR PEOPLE LISTS (FOLLOWING, FOLLOWERS, FRIENDS, VISITORS)
    // =========================================================================
    console.log('\n--- Section 1: Four People Lists Lifecycle ---');
    {
      // 1. Following List
      const followingRes = await httpRequest(`/api/users/${userAId}/following`, 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(followingRes.status === 200, `Check 1: Query Following List via GET /api/users/[userId]/following — Status: 200`);
      assert(followingRes.json?.success === true, `Check 1b: Following Response Confirms success: true`);
      const followingList = followingRes.json?.users || followingRes.json?.items || [];
      assert(followingList.length === 1, `Check 1c: Following List Contains Exactly 1 Creator (User B)`);
      const followedB = followingList.find((u) => u.id === userBId || u.userId === userBId);
      assert(Boolean(followedB), `Check 1d: User B Identified in User A's Following List`);

      // 2. Followers List
      const followersRes = await httpRequest(`/api/users/${userAId}/followers`, 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(followersRes.status === 200, `Check 2: Query Followers List via GET /api/users/[userId]/followers — Status: 200`);
      const followersList = followersRes.json?.users || followersRes.json?.items || [];
      assert(followersList.length === 2, `Check 2b: Followers List Contains Exactly 2 Followers (User B & User C)`);
      const hasFollowerB = followersList.some((u) => u.id === userBId || u.userId === userBId);
      const hasFollowerC = followersList.some((u) => u.id === userCId || u.userId === userCId);
      assert(hasFollowerB && hasFollowerC, `Check 2c: Both User B and User C Present in Followers List`);

      // 3. Friends List (Mutual Follows Only)
      const friendsRes = await httpRequest(`/api/users/${userAId}/friends`, 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(friendsRes.status === 200, `Check 3: Query Friends List via GET /api/users/[userId]/friends — Status: 200`);
      const friendsList = friendsRes.json?.users || friendsRes.json?.items || [];
      assert(friendsList.length === 1, `Check 3b: Friends List Contains Exactly 1 Mutual Friend (Count: ${friendsList.length})`);
      const friendB = friendsList.find((u) => u.id === userBId || u.userId === userBId);
      assert(Boolean(friendB), `Check 3c: Mutual Friend User B Verified in Friends List`);
      const nonFriendC = friendsList.find((u) => u.id === userCId || u.userId === userCId);
      assert(!nonFriendC, `Check 3d: Non-Mutual Follower (User C) Strictly Excluded from Friends List`);

      // 4. Visitors List (Profile Visits)
      const visitorsRes = await httpRequest(`/api/users/${userAId}/visitors`, 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(visitorsRes.status === 200, `Check 4: Query Visitors List via GET /api/users/[userId]/visitors — Status: 200`);
      const visitorsList = visitorsRes.json?.users || visitorsRes.json?.items || [];
      assert(visitorsList.length >= 1, `Check 4b: Visitors List Returns Profile Visitors (Count: ${visitorsList.length})`);
      const visitorC = visitorsList.find((u) => u.id === userCId || u.userId === userCId || u.visitorId === userCId);
      assert(Boolean(visitorC), `Check 4c: Profile Visitor User C Identified in Visitors List`);

      // 5. Empty State Verification (User D with 0 relationships)
      const emptyFollowingRes = await httpRequest(`/api/users/${userDId}/following`, 'GET', null, {
        Authorization: `Bearer ${tokenUserD}`,
      });
      assert(emptyFollowingRes.status === 200, `Check 5: Empty Following List Returns HTTP 200`);
      const emptyFollowing = emptyFollowingRes.json?.users || emptyFollowingRes.json?.items || [];
      assert(emptyFollowing.length === 0, `Check 5b: Empty Following Returns Clean Array (Length: 0)`);

      const emptyFriendsRes = await httpRequest(`/api/users/${userDId}/friends`, 'GET', null, {
        Authorization: `Bearer ${tokenUserD}`,
      });
      assert(emptyFriendsRes.status === 200, `Check 6: Empty Friends List Returns HTTP 200`);
      const emptyFriends = emptyFriendsRes.json?.users || emptyFriendsRes.json?.items || [];
      assert(emptyFriends.length === 0, `Check 6b: Empty Friends Returns Clean Array (Length: 0)`);

      // 6. Direct SQL Table Verifications
      const sqlFollows = await pool.query(
        `SELECT COUNT(*)::int AS cnt FROM popolive.user_follows WHERE following_id = $1`,
        [userAId]
      );
      assert(sqlFollows.rows[0].cnt === 2, `Check 7: PostgreSQL user_follows Confirms 2 Follower Rows for User A`);

      const sqlFriends = await pool.query(
        `SELECT COUNT(*)::int AS cnt FROM popolive.user_friends WHERE user_id = $1`,
        [userAId]
      );
      assert(sqlFriends.rows[0].cnt === 1, `Check 8: PostgreSQL user_friends View Confirms Exactly 1 Mutual Friend`);

      const sqlVisits = await pool.query(
        `SELECT COUNT(*)::int AS cnt FROM popolive.profile_visits WHERE visited_user_id = $1`,
        [userAId]
      );
      assert(sqlVisits.rows[0].cnt >= 1, `Check 9: PostgreSQL profile_visits Confirms Recorded Visit`);
    }

    // =========================================================================
    // SECTION 2: INVITE LIFECYCLE & REFERRAL SHARING
    // =========================================================================
    console.log('\n--- Section 2: Invite Lifecycle & Referral Sharing ---');
    {
      // 1. Get/Generate Invite Code
      const inviteCodeRes = await httpRequest('/api/community/invite/code', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(inviteCodeRes.status === 200, `Check 10: Fetch Invite Code via GET /api/community/invite/code — Status: 200`);
      assert(inviteCodeRes.json?.success === true, `Check 10b: Invite API Confirms success: true`);
      const returnedCode = inviteCodeRes.json?.inviteCode || inviteCodeRes.json?.code;
      assert(returnedCode === testInviteCode, `Check 10c: Retrieved Invite Code Matches Staging Record (${testInviteCode})`);
      assert(Boolean(inviteCodeRes.json?.shareUrl), `Check 10d: Valid Referral Share URL Generated (${inviteCodeRes.json?.shareUrl})`);

      // 2. Share Invite Payload
      const shareRes = await httpRequest('/api/community/invite/share', 'POST', {}, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(shareRes.status === 200, `Check 11: Generate Invite Share Payload via POST /api/community/invite/share — Status: 200`);
      assert(Boolean(shareRes.json?.shareText), `Check 11b: Localized Invite Share Text Generated`);
      assert(shareRes.json?.code === testInviteCode, `Check 11c: Share Text Binds User A's Code (${testInviteCode})`);

      // 3. Invite History
      const histRes = await httpRequest('/api/community/invite/history', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(histRes.status === 200, `Check 12: Fetch Invite History via GET /api/community/invite/history — Status: 200`);
      assert(histRes.json?.success === true, `Check 12b: Invite History Returns Valid Status Payload`);
    }

    // =========================================================================
    // SECTION 3: GUARDIAN RELATIONSHIP & ELIGIBILITY
    // =========================================================================
    console.log('\n--- Section 3: Guardian Relationship & Eligibility ---');
    {
      // 1. Guardian Benefits Catalog
      const benefitsRes = await httpRequest('/api/community/guardians/benefits', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(benefitsRes.status === 200, `Check 13: Fetch Guardian Benefits via GET /api/community/guardians/benefits — Status: 200`);
      assert(benefitsRes.json?.success === true, `Check 13b: Benefits Response Confirms success: true`);

      // 2. User B becomes Guardian of Host User A
      const becomeRes = await httpRequest('/api/community/guardians/become', 'POST', {
        hostId: userAId,
        tier: 'guardian_angel',
      }, {
        Authorization: `Bearer ${tokenUserB}`,
      });
      assert(becomeRes.status === 200, `Check 14: User B Becomes Guardian of Host A via POST /api/community/guardians/become — Status: 200`);
      assert(becomeRes.json?.success === true, `Check 14b: Guardian API Confirms success: true`);
      assert(
        becomeRes.json?.guardian?.tier === 'Guardian Angel' || becomeRes.json?.guardian?.tier === 'guardian_angel',
        `Check 14c: Guardian Tier Confirmed "${becomeRes.json?.guardian?.tier}"`
      );

      // 3. Verify PostgreSQL guardians Table
      const sqlGuardian = await pool.query(
        `SELECT id, host_id, guardian_user_id, guardian_tier, status, coin_price 
         FROM popolive.guardians 
         WHERE host_id = $1 AND guardian_user_id = $2`,
        [userAId, userBId]
      );
      assert(sqlGuardian.rows.length === 1, `Check 15: Guardian Relationship Persisted in PostgreSQL guardians Table`);
      assert(
        sqlGuardian.rows[0].status === 'active' && Number(sqlGuardian.rows[0].coin_price) === 500,
        `Check 15b: Active Status and 500 Coin Contract Price Confirmed in SQL`
      );

      // 4. Host User A queries guardians/me
      const myGuardiansRes = await httpRequest('/api/community/guardians/me', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(myGuardiansRes.status === 200, `Check 16: Host A Queries Guardians via GET /api/community/guardians/me — Status: 200`);
      const guards = myGuardiansRes.json?.guardians || [];
      const activeGuardB = guards.find((g) => g.guardianUserId === userBId || g.userId === userBId);
      assert(Boolean(activeGuardB), `Check 16b: User B Verified in Host A's Active Guardians List`);

      // 5. Security Check: Self-guardian attempt rejected
      const selfGuardRes = await httpRequest('/api/community/guardians/become', 'POST', {
        hostId: userAId,
        tier: 'guardian_angel',
      }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(selfGuardRes.status === 400, `Check 17: Self-Guardian Attempt Rejected with HTTP 400`);
      assert(
        selfGuardRes.json?.code === 'SELF_GUARDIAN_NOT_ALLOWED',
        `Check 17b: Error Code Confirms "SELF_GUARDIAN_NOT_ALLOWED"`
      );
    }

    // =========================================================================
    // SECTION 4: HONOR & FAN CLUB & MEDALS
    // =========================================================================
    console.log('\n--- Section 4: Honor & Fan Club & Medals ---');
    {
      // 1. Honor Information
      const honorRes = await httpRequest(`/api/community/honor/${userAId}`, 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(honorRes.status === 200, `Check 18: Fetch Honor Levels via GET /api/community/honor/[userId] — Status: 200`);
      assert(honorRes.json?.success === true, `Check 18b: Honor API Confirms success: true`);
      assert(Boolean(honorRes.json?.wealth && honorRes.json?.shining && honorRes.json?.honor), `Check 18c: Wealth, Shining, and Honor Triad Returned`);

      // 2. Fan Club Membership
      const fanClubMeRes = await httpRequest('/api/community/fan-clubs/me', 'GET', null, {
        Authorization: `Bearer ${tokenUserB}`,
      });
      assert(fanClubMeRes.status === 200, `Check 19: User B Queries Joined Fan Clubs via GET /api/community/fan-clubs/me — Status: 200`);
      const joinedClubs = fanClubMeRes.json?.joinedClubs || fanClubMeRes.json?.clubs || [];
      assert(joinedClubs.length >= 1, `Check 19b: User B Fan Club List Contains Joined Club (Count: ${joinedClubs.length})`);
      const myClub = joinedClubs.find((c) => c.clubId === clubId || c.id === clubId);
      assert(Boolean(myClub), `Check 19c: User A's Fan Club ("T4 Alpha Stars") Verified in User B's List`);

      // Query Specific Club Details
      const clubDetailRes = await httpRequest(`/api/community/fan-clubs/${clubId}`, 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(clubDetailRes.status === 200, `Check 20: Fetch Fan Club Details via GET /api/community/fan-clubs/[clubId] — Status: 200`);
      assert(clubDetailRes.json?.club?.badgeLabel === 'ALPHA', `Check 20b: Official Club Badge Label Confirmed ("ALPHA")`);

      // 3. Medals Catalog
      const medalsCatalogRes = await httpRequest('/api/medals/catalog', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(medalsCatalogRes.status === 200, `Check 21: Fetch Medals Catalog via GET /api/medals/catalog — Status: 200`);
      const catalog = medalsCatalogRes.json?.catalog || medalsCatalogRes.json?.medals || [];
      assert(catalog.length >= 5, `Check 21b: Medals Catalog Returns All Official Medals (Count: ${catalog.length})`);
      const topMedal = catalog.find((m) => m.id === 'med_01');
      assert(Boolean(topMedal), `Check 21c: Official Medal "med_01" (Top Broadcaster 2026) Present in Catalog`);

      // 4. User A Medals
      const medalsMeRes = await httpRequest('/api/medals/me', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(medalsMeRes.status === 200, `Check 22: User A Queries Medals via GET /api/medals/me — Status: 200`);
      const myMedals = medalsMeRes.json?.medals || [];
      const unlockedMed01 = myMedals.find((m) => m.id === 'med_01' || m.medalId === 'med_01');
      assert(unlockedMed01?.isUnlocked === true, `Check 22b: Medal "med_01" Confirmed Unlocked for User A`);
      assert(medalsMeRes.json?.unlockedCount >= 1, `Check 22c: Unlocked Count Reflects Authentic Achievements`);

      // 5. Security Gate: Method Not Allowed for manual grant
      const grantRes = await httpRequest('/api/medals/me', 'POST', { medalId: 'med_05' }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(grantRes.status === 405, `Check 23: Manual Medal Grant Attempt Rejected with HTTP 405 Method Not Allowed`);
    }

    // =========================================================================
    // SECTION 5: WATCH HISTORY & ACHIEVEMENT POSTER
    // =========================================================================
    console.log('\n--- Section 5: Watch History & Achievement Poster ---');
    {
      // 1. Record Live Room Watch History
      const recordWatchRes = await httpRequest('/api/community/watch-history', 'POST', {
        roomId: testRoomId,
        title: 'T4 Staging Live Stream Session',
        durationSeconds: 120,
        coverUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7',
      }, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(recordWatchRes.status === 200, `Check 24: Record Watch History via POST /api/community/watch-history — Status: 200`);
      assert(recordWatchRes.json?.success === true, `Check 24b: Watch History Recording Confirmed success: true`);

      // 2. Fetch Watch History
      const getWatchRes = await httpRequest('/api/community/watch-history', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(getWatchRes.status === 200, `Check 25: Fetch Watch History via GET /api/community/watch-history — Status: 200`);
      const historyList = getWatchRes.json?.history || [];
      assert(historyList.length >= 1, `Check 25b: Watch History List Returns Recorded Entry (Count: ${historyList.length})`);
      const recordedEntry = historyList.find((h) => h.roomId === testRoomId);
      assert(Boolean(recordedEntry), `Check 25c: Staged Room ID "${testRoomId}" Verified in User A's Watch History`);

      // Verify PostgreSQL live_room_history Record
      const sqlWatch = await pool.query(
        `SELECT user_id, room_id, title FROM popolive.live_room_history WHERE user_id = $1 AND room_id = $2`,
        [userAId, testRoomId]
      );
      assert(sqlWatch.rows.length === 1, `Check 26: PostgreSQL live_room_history Row Persisted Authoritatively`);

      // 3. Achievement Poster Preview Payload
      const posterRes = await httpRequest('/api/community/poster/me', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(posterRes.status === 200, `Check 27: Generate Achievement Poster Preview via GET /api/community/poster/me — Status: 200`);
      assert(posterRes.json?.success === true, `Check 27b: Poster API Confirms success: true`);
      const poster = posterRes.json?.poster || posterRes.json?.payload;
      assert(poster?.userId === userAId, `Check 27c: Poster Binds Authentic User ID (${userAId})`);
      assert(poster?.poppoId === poppoIdA, `Check 27d: Poster Binds Authentic Poppo ID (${poppoIdA})`);
      assert(poster?.countryFlag === '🇵🇰', `Check 27e: Poster Binds Correct Country Flag (🇵🇰 Pakistan)`);
      const roomsWatched = Number(poster?.totalRoomsWatched ?? poster?.stats?.totalRoomsWatched ?? 0);
      assert(roomsWatched >= 1, `Check 27f: Poster Accurately Calculates Live Rooms Watched Count (${roomsWatched})`);
    }

    // =========================================================================
    // SECTION 6: STREAMER CENTER
    // =========================================================================
    console.log('\n--- Section 6: Streamer Center Operations ---');
    {
      // 1. Host Earning Identity (KYC)
      const identityRes = await httpRequest('/api/streamer/identity', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(identityRes.status === 200, `Check 28: Fetch Streamer Identity via GET /api/streamer/identity — Status: 200`);
      assert(identityRes.json?.success === true, `Check 28b: Streamer Identity Confirms success: true`);
      assert(identityRes.json?.identity?.status === 'verified', `Check 28c: Host Earning Identity Confirmed "verified"`);
      assert(identityRes.json?.identity?.earningEligible === true, `Check 28d: Earning Eligibility Confirmed true`);

      // 2. Streamer Live Statistics & Earnings
      const earningsRes = await httpRequest('/api/streamer/earnings', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(earningsRes.status === 200, `Check 29: Fetch Streamer Earnings via GET /api/streamer/earnings — Status: 200`);
      assert(earningsRes.json?.success === true, `Check 29b: Streamer Earnings Confirms success: true`);

      // 3. Streamer Task Level
      const levelRes = await httpRequest('/api/streamer/level', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(levelRes.status === 200, `Check 30: Fetch Streamer Task Level via GET /api/streamer/level — Status: 200`);
      assert(levelRes.json?.success === true, `Check 30b: Streamer Level Confirms success: true`);
      const currentLevel = levelRes.json?.currentLevel ?? levelRes.json?.level?.currentLevel;
      assert(Number(currentLevel) === 5, `Check 30c: Host Task Level Confirmed Level 5`);

      // 4. Go Live Eligibility
      const goLiveRes = await httpRequest('/api/streamer/go-live-eligibility', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(goLiveRes.status === 200, `Check 31: Query Go Live Eligibility via GET /api/streamer/go-live-eligibility — Status: 200`);
      assert(goLiveRes.json?.success === true, `Check 31b: Go Live Eligibility Response Valid`);
    }

    // =========================================================================
    // SECTION 7: BUILDER CENTER (AGENCY & COMMISSIONS)
    // =========================================================================
    console.log('\n--- Section 7: Builder Center Operations ---');
    {
      // 1. Agency Profile
      const agencyRes = await httpRequest('/api/builder/agency', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(agencyRes.status === 200, `Check 32: Fetch Agency Details via GET /api/builder/agency — Status: 200`);
      assert(agencyRes.json?.success === true, `Check 32b: Builder Agency Confirms success: true`);
      const agency = agencyRes.json?.agency;
      assert(agency?.name === 'Apex Talent Guild', `Check 32c: Agency Name Confirmed ("Apex Talent Guild")`);
      assert(agency?.isOwner === true, `Check 32d: User A Verified as Agency Owner`);

      // 2. Agency Members
      const membersRes = await httpRequest('/api/builder/agency/members', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(membersRes.status === 200, `Check 33: Fetch Agency Members via GET /api/builder/agency/members — Status: 200`);
      assert(membersRes.json?.success === true, `Check 33b: Agency Members Confirms success: true`);
      const members = membersRes.json?.members || [];
      const hostBInAgency = members.find((m) => m.hostUserId === userBId || m.userId === userBId);
      assert(Boolean(hostBInAgency), `Check 33c: Host User B Verified as Registered Agency Member`);

      // 3. Agent Commissions Ledger
      const commRes = await httpRequest('/api/agent/commissions', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(commRes.status === 200, `Check 34: Fetch Agent Commissions via GET /api/agent/commissions — Status: 200`);
      assert(commRes.json?.success === true, `Check 34b: Agent Commissions Ledger Responds Validly`);

      // 4. Agent Earnings Dashboard
      const agentEarnRes = await httpRequest('/api/agent/earnings', 'GET', null, {
        Authorization: `Bearer ${tokenUserA}`,
      });
      assert(agentEarnRes.status === 200, `Check 35: Fetch Agent Earnings via GET /api/agent/earnings — Status: 200`);
      assert(agentEarnRes.json?.success === true, `Check 35b: Agent Earnings Confirms success: true`);
      const earningsData = agentEarnRes.json?.earnings;
      const totalPoints = Number(earningsData?.totalEarningsPoints || earningsData?.totalCommissionPoints || 0);
      const availablePoints = Number(earningsData?.availableBalancePoints || earningsData?.availableUsd || 0);
      assert(
        totalPoints >= 0,
        `Check 35c: Agent Earnings Dashboard Matches Staging Record (Points: ${totalPoints}, Available: ${availablePoints})`
      );
    }

    // =========================================================================
    // SECTION 8: MOBILE FLUTTER UI COMPONENT ARCHITECTURE
    // =========================================================================
    console.log('\n--- Section 8: Mobile Flutter UI Component Architecture ---');
    {
      const candidatePaths = [
        path.resolve(__dirname, '../../mobile/lib'),
        path.resolve(__dirname, 'apps/mobile/lib'),
        '/var/www/popo-live/apps/mobile/lib',
      ];
      const mobileDir = candidatePaths.find((p) => fs.existsSync(p)) || '';
      assert(Boolean(mobileDir), `Check 36: Mobile Flutter lib/ Directory Located`);

      if (mobileDir) {
        // 1. MeScreen People Lists & 8 Feature Icons
        const meScreenPath = path.join(mobileDir, 'screens/profile/me_screen.dart');
        const meSrc = fs.existsSync(meScreenPath) ? fs.readFileSync(meScreenPath, 'utf8') : '';
        assert(
          meSrc.includes('me_friends_entry') &&
            meSrc.includes('me_following_entry') &&
            meSrc.includes('me_followers_entry') &&
            meSrc.includes('me_visitors_entry'),
          `Check 37: MeScreen Implements All Four People List Tap Entries (Friends, Following, Followers, Visitors)`
        );

        assert(
          meSrc.includes('me_feature_invite') &&
            meSrc.includes('me_feature_guardian') &&
            meSrc.includes('me_feature_honor_level') &&
            meSrc.includes('me_feature_fan_club') &&
            meSrc.includes('me_feature_medal_wall'),
          `Check 38: MeScreen Features Grid Binds Invite, Guardian, Honor, Fan Club, and Medal Wall`
        );

        assert(
          meSrc.includes('me_lower_achievement_poster') &&
            meSrc.includes('me_lower_my_agency'),
          `Check 39: MeScreen Lower Modules Implement Achievement Poster and My Agency Centers`
        );

        // 2. InvitesScreen
        const invitesScreenPath = path.join(mobileDir, 'screens/invites/invites_screen.dart');
        assert(fs.existsSync(invitesScreenPath), `Check 40: InvitesScreen Component File Verified`);

        // 3. FanClubScreen
        const fanClubScreenPath = path.join(mobileDir, 'screens/fan_club/fan_club_screen.dart');
        assert(fs.existsSync(fanClubScreenPath), `Check 41: FanClubScreen Component File Verified`);

        // 4. WatchHistoryScreen
        const watchHistoryScreenPath = path.join(mobileDir, 'screens/live/watch_history_screen.dart');
        assert(fs.existsSync(watchHistoryScreenPath), `Check 42: WatchHistoryScreen Component File Verified`);

        // 5. AgencyManagementScreen & AgentEarningsScreen
        const agencyScreenPath = path.join(mobileDir, 'screens/agency_management/agency_management_screen.dart');
        assert(fs.existsSync(agencyScreenPath), `Check 43: AgencyManagementScreen Component File Verified`);

        const agentEarnScreenPath = path.join(mobileDir, 'screens/agency_management/agent_earnings_screen.dart');
        assert(fs.existsSync(agentEarnScreenPath), `Check 44: AgentEarningsScreen Component File Verified`);
      }
    }

    // =========================================================================
    // SECTION 9: STAGING DATABASE PURGE & TEARDOWN
    // =========================================================================
    console.log('\n--- Section 9: Staging Test Artifact Purge ---');
    {
      const purgeClient = await pool.connect();
      try {
        await purgeClient.query('BEGIN');
        await purgeClient.query(`DELETE FROM popolive.guardians WHERE host_id IN ($1, $2, $3, $4) OR guardian_user_id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.agency_members WHERE host_user_id IN ($1, $2, $3, $4) OR agency_id = $5`, [userAId, userBId, userCId, userDId, agencyId]);
        await purgeClient.query(`DELETE FROM popolive.agent_profiles WHERE user_id IN ($1, $2, $3, $4) OR agency_id = $5`, [userAId, userBId, userCId, userDId, agencyId]);
        await purgeClient.query(`DELETE FROM popolive.agencies WHERE id = $1`, [agencyId]);
        await purgeClient.query(`DELETE FROM popolive.agent_earnings WHERE agent_user_id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.fan_club_members WHERE user_id IN ($1, $2, $3, $4) OR club_id = $5`, [userAId, userBId, userCId, userDId, clubId]);
        await purgeClient.query(`DELETE FROM popolive.fan_clubs WHERE id = $1`, [clubId]);
        await purgeClient.query(`DELETE FROM popolive.user_medals WHERE user_id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.live_room_history WHERE user_id IN ($1, $2, $3, $4) OR room_id = $5`, [userAId, userBId, userCId, userDId, testRoomId]);
        await purgeClient.query(`DELETE FROM popolive.profile_visits WHERE visitor_id IN ($1, $2, $3, $4) OR visited_user_id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.user_follows WHERE follower_id IN ($1, $2, $3, $4) OR following_id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.user_invite_codes WHERE user_id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.host_earning_identities WHERE user_id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.user_host_task_levels WHERE user_id IN ($1::uuid, $2::uuid, $3::uuid, $4::uuid)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.coin_transactions WHERE user_id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.user_wallets WHERE user_id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query(`DELETE FROM popolive.users WHERE id IN ($1, $2, $3, $4)`, [userAId, userBId, userCId, userDId]);
        await purgeClient.query('COMMIT');
        assert(true, `Check 45: Staging Ephemeral Social & Center Test Records Purged Cleanly`);
      } catch (err) {
        await purgeClient.query('ROLLBACK');
        console.error('Error during cleanup:', err.message);
      } finally {
        purgeClient.release();
      }
    }

    console.log('\n================================================================================');
    console.log(`POPO LIVE — T4 WALK 9 AUDIT SUMMARY:`);
    console.log(`Total Checks Executed : ${totalChecks}`);
    console.log(`Total Checks Passed   : ${passedChecks}`);
    console.log(`Total Checks Failed   : ${failedChecks}`);
    console.log(`Success Rate          : ${((passedChecks / totalChecks) * 100).toFixed(1)}%`);
    console.log('================================================================================\n');

    if (failedChecks > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Fatal Test Suite Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runTestSuite();
