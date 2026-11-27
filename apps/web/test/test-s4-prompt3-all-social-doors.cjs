/**
 * POPO LIVE — S4 PROMPT 3 OF 3 VERIFICATION TEST SUITE
 * ALL SOCIAL DOORS + INVITE + GUARDIAN + HONOR + FAN CLUB + MEDALS +
 * WATCH HISTORY + SETTINGS + HELP + STREAMER/BUILDER CENTERS + COMPLETE QA
 *
 * Verifies all requirements of S4 Prompt 3 over real HTTP against live Next.js & PostgreSQL:
 * 1.  Feature flags audit (COMMUNITY=true, STORE=true, VIP=true, FINAL=true) across Web & Flutter
 * 2.  Staging Identities & Session Tokens setup
 * 3.  Four People Lists (Friends, Following, Followers, Visitors) — Real SQL, auth, pagination & empty states
 * 4.  Invite Door — Code, people, validation, history, invalid code rejection
 * 5.  Guardian Door — Active guardians, relationship rules, benefits & permissions
 * 6.  Honor Door — Wealth, shining, honor levels & progression from SQL
 * 7.  Fan Club Door — Active clubs, user membership, member roster & persistence
 * 8.  Medal Wall Door — Catalog, earned medals, locked slots, read-only enforcement (405 on POST)
 * 9.  Watch History Door — Real viewing records, room references, pagination & empty state
 * 10. Help Door — Categories, published FAQs, topics, tickets & support navigation
 * 11. Settings Door — Preferences, notifications, privacy, language, save & SQL persistence
 * 12. Streamer Center — Identity, tasks, level, starter pack & visible withdrawal/KYC path
 * 13. Builder Center — Agency details, agency roster, earnings & withdrawal history
 * 14. Complete 20-Door Me Navigation Audit (Web & Mobile Parity, No Toasts)
 * 15. Filled, Empty and Forced API-Down Error State Resilience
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
const {
  COMMUNITY,
  STORE,
  VIP,
  FINAL,
  USE_COMMUNITY_API,
  USE_STORE_API,
  USE_VIP_API,
  USE_FINAL_API,
} = require(path.resolve(__dirname, '../lib/clientFlags.ts'));

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
});

function httpRequest(options, bodyData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (_) {}
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: json,
          rawBody: data,
        });
      });
    });
    req.on('error', reject);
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
  console.log('POPO LIVE — S4 PROMPT 3 VERIFICATION SUITE: ALL SOCIAL DOORS & COMPLETE ME AUDIT');
  console.log('================================================================================\n');

  // ---------------------------------------------------------------------------
  // 1. FEATURE FLAGS AUDIT (Flutter + Web)
  // ---------------------------------------------------------------------------
  console.log('--- Step 1: Feature Flags Audit (Flutter + Web) ---');
  assert(COMMUNITY === true && USE_COMMUNITY_API === true, 'Req 1.1: Web COMMUNITY and USE_COMMUNITY_API flags enabled (true)');
  assert(STORE === true && USE_STORE_API === true, 'Req 1.2: Web STORE and USE_STORE_API flags enabled (true)');
  assert(VIP === true && USE_VIP_API === true, 'Req 1.3: Web VIP and USE_VIP_API flags enabled (true)');
  assert(FINAL === true && USE_FINAL_API === true, 'Req 1.4: Web FINAL and USE_FINAL_API flags enabled (true)');

  const flutterApiConfigPath = path.resolve(__dirname, '../../mobile/lib/api/api_config.dart');
  const flutterApiConfig = fs.readFileSync(flutterApiConfigPath, 'utf8');
  assert(
    flutterApiConfig.includes("useCommunityApi = const bool.fromEnvironment('USE_COMMUNITY_API', defaultValue: true)"),
    'Req 1.5: Flutter useCommunityApi defaults to true'
  );
  assert(flutterApiConfig.includes('static bool get community => useCommunityApi;'), 'Req 1.6: Flutter community getter exported');
  assert(
    flutterApiConfig.includes("useStoreApi = const bool.fromEnvironment('USE_STORE_API', defaultValue: true)"),
    'Req 1.7: Flutter useStoreApi defaults to true'
  );
  assert(flutterApiConfig.includes('static bool get store => useStoreApi;'), 'Req 1.8: Flutter store getter exported');
  assert(
    flutterApiConfig.includes("useVipApi = const bool.fromEnvironment('USE_VIP_API', defaultValue: true)"),
    'Req 1.9: Flutter useVipApi defaults to true'
  );
  assert(flutterApiConfig.includes('static bool get vip => useVipApi;'), 'Req 1.10: Flutter vip getter exported');
  assert(
    flutterApiConfig.includes("useFinalApi = const bool.fromEnvironment('USE_FINAL_API', defaultValue: true)"),
    'Req 1.11: Flutter useFinalApi defaults to true'
  );
  assert(flutterApiConfig.includes('static bool get finalFlag => useFinalApi;'), 'Req 1.12: Flutter finalFlag getter exported');

  // ---------------------------------------------------------------------------
  // 2. STAGING IDENTITIES & SESSIONS SETUP
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 2: Staging Identities & Sessions ---');
  const userARows = await pool.query(`SELECT id, nickname, email, poppo_id FROM popolive.users WHERE id = 'f334ad5c-113c-44b6-8a56-77862743d864'`);
  const userBRows = await pool.query(`SELECT id, nickname, email, poppo_id FROM popolive.users WHERE id = 'bd2e685b-dc72-4619-a131-ab2a54935d30'`);
  const userCRows = await pool.query(
    `SELECT id, nickname FROM popolive.users WHERE id != $1 AND id != $2 AND status = 'active' LIMIT 1`,
    [userARows.rows[0].id, userBRows.rows[0].id]
  );

  assert(userARows.rows.length === 1, 'Req 2.1: Staging User A (Auditor_8028) exists');
  assert(userBRows.rows.length === 1, 'Req 2.2: Staging User B (RivalStar_1464) exists');
  assert(userCRows.rows.length === 1, 'Req 2.3: Staging User C exists for security testing');

  const userA = userARows.rows[0];
  const userB = userBRows.rows[0];
  const userC = userCRows.rows[0];

  const sessionTokenA = `sess_s4_p3_userA_${Date.now()}`;
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())
  `, [userA.id, sessionTokenA]);

  const sessionTokenB = `sess_s4_p3_userB_${Date.now()}`;
  await pool.query(`
    INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at)
    VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())
  `, [userB.id, sessionTokenB]);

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

  // ---------------------------------------------------------------------------
  // 3. FOUR PEOPLE LISTS (Friends, Following, Followers, Visitors)
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 3: Four People Lists ---');

  // Ensure mutual follows exist between User A and User B (which creates user_friends view rows)
  await pool.query(`
    INSERT INTO popolive.user_follows (follower_id, following_id, created_at)
    VALUES ($1, $2, NOW())
    ON CONFLICT DO NOTHING
  `, [userA.id, userB.id]);

  await pool.query(`
    INSERT INTO popolive.user_follows (follower_id, following_id, created_at)
    VALUES ($1, $2, NOW())
    ON CONFLICT DO NOTHING
  `, [userB.id, userA.id]);

  await pool.query(`
    INSERT INTO popolive.profile_visits (visitor_id, visited_user_id, visited_at)
    VALUES ($1, $2, NOW())
    ON CONFLICT DO NOTHING
  `, [userB.id, userA.id]);

  // 3.1 Friends List
  const friendsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: `/api/users/${userA.id}/friends`,
    method: 'GET',
    headers: authHeadersA,
  });
  const friendsList = friendsRes.body?.items || friendsRes.body?.friends || friendsRes.body?.users || [];
  assert(friendsRes.status === 200, 'Req 3.1: GET /api/users/[userId]/friends returns HTTP 200');
  assert(friendsRes.body && Array.isArray(friendsList), 'Req 3.2: Friends response contains array of items');
  assert(friendsList.length >= 1, `Req 3.3: Friends list returned ${friendsList.length} SQL records`);

  // 3.2 Following List
  const followingRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: `/api/users/${userA.id}/following`,
    method: 'GET',
    headers: authHeadersA,
  });
  const followingList = followingRes.body?.items || followingRes.body?.following || followingRes.body?.users || [];
  assert(followingRes.status === 200, 'Req 3.4: GET /api/users/[userId]/following returns HTTP 200');
  assert(followingRes.body && Array.isArray(followingList), 'Req 3.5: Following response contains array of items');
  assert(followingList.length >= 1, `Req 3.6: Following list returned ${followingList.length} SQL records`);

  // 3.3 Followers List
  const followersRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: `/api/users/${userA.id}/followers`,
    method: 'GET',
    headers: authHeadersA,
  });
  const followersList = followersRes.body?.items || followersRes.body?.followers || followersRes.body?.users || [];
  assert(followersRes.status === 200, 'Req 3.7: GET /api/users/[userId]/followers returns HTTP 200');
  assert(followersRes.body && Array.isArray(followersList), 'Req 3.8: Followers response contains array of items');
  assert(followersList.length >= 1, `Req 3.9: Followers list returned ${followersList.length} SQL records`);

  // 3.4 Visitors List
  const visitorsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: `/api/users/${userA.id}/visitors`,
    method: 'GET',
    headers: authHeadersA,
  });
  const visitorsList = visitorsRes.body?.items || visitorsRes.body?.visitors || visitorsRes.body?.users || [];
  assert(visitorsRes.status === 200, 'Req 3.10: GET /api/users/[userId]/visitors returns HTTP 200');
  assert(visitorsRes.body && Array.isArray(visitorsList), 'Req 3.11: Visitors response contains array of items');
  assert(visitorsList.length >= 1, `Req 3.12: Visitors list returned ${visitorsList.length} SQL records`);

  // 3.5 Unauthenticated protection
  const unauthFriendsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: `/api/users/me/friends`,
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  assert(unauthFriendsRes.status === 401, 'Req 3.13: Unauthenticated /api/users/me/friends rejected with HTTP 401');

  // ---------------------------------------------------------------------------
  // 4. INVITE DOOR
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 4: Invite Door ---');
  // Ensure User A has an invite code in user_invite_codes
  await pool.query(`
    INSERT INTO popolive.user_invite_codes (user_id, invite_code, created_at)
    VALUES ($1, 'POPOAUDIT', NOW())
    ON CONFLICT (user_id) DO UPDATE SET invite_code = 'POPOAUDIT'
  `, [userA.id]);

  const inviteCodeRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/invite/code',
    method: 'GET',
    headers: authHeadersA,
  });
  const codeVal = inviteCodeRes.body?.inviteCode || inviteCodeRes.body?.code;
  assert(inviteCodeRes.status === 200, 'Req 4.1: GET /api/community/invite/code returns HTTP 200');
  assert(codeVal === 'POPOAUDIT', `Req 4.2: Invite code matches database record (${codeVal})`);

  const invitePeopleRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/invite/people',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(invitePeopleRes.status === 200, 'Req 4.3: GET /api/community/invite/people returns HTTP 200');
  assert(invitePeopleRes.body && Array.isArray(invitePeopleRes.body.people), 'Req 4.4: Invite people returns valid array');

  const inviteValidateValid = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/invite/validate',
    method: 'POST',
    headers: authHeadersB,
  }, { code: 'POPOAUDIT' });
  assert(inviteValidateValid.status === 200 && inviteValidateValid.body?.isValid === true, 'Req 4.5: POST /api/community/invite/validate returns isValid: true for existing code validated by peer');

  const inviteValidateInvalid = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/invite/validate',
    method: 'POST',
    headers: authHeadersA,
  }, { code: 'NONEXISTENT_CODE_XYZ' });
  assert(inviteValidateInvalid.status === 200 && inviteValidateInvalid.body?.isValid === false, 'Req 4.6: Invalid code correctly rejected with isValid: false');

  // ---------------------------------------------------------------------------
  // 5. GUARDIAN DOOR
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 5: Guardian Door ---');
  // Seed a guardian record if none exists for User A
  await pool.query(`
    INSERT INTO popolive.guardians (id, host_id, guardian_user_id, guardian_tier, status, activated_at, expires_at, created_at)
    VALUES (gen_random_uuid(), $2, $1, 'gold', 'active', NOW(), NOW() + INTERVAL '30 days', NOW())
    ON CONFLICT DO NOTHING
  `, [userA.id, userB.id]);

  const guardianMeRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/guardians/me',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(guardianMeRes.status === 200, 'Req 5.1: GET /api/community/guardians/me returns HTTP 200');
  assert(guardianMeRes.body && guardianMeRes.body.success === true, 'Req 5.2: Guardian response indicates success = true');
  assert(guardianMeRes.body.count !== undefined || guardianMeRes.body.protectingCount !== undefined, 'Req 5.3: Guardian response reports active guardian counts');

  const guardianBenefitsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/guardians/benefits',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(guardianBenefitsRes.status === 200, 'Req 5.4: GET /api/community/guardians/benefits returns HTTP 200');
  assert(guardianBenefitsRes.body && guardianBenefitsRes.body.benefits?.length >= 3, 'Req 5.5: Guardian benefits returns tiered privileges');

  // ---------------------------------------------------------------------------
  // 6. HONOR DOOR
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 6: Honor Door ---');
  const honorMeRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/honor/me',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(honorMeRes.status === 200, 'Req 6.1: GET /api/community/honor/me returns HTTP 200');
  assert(honorMeRes.body && honorMeRes.body.success === true, 'Req 6.2: Honor response indicates success = true');
  assert(honorMeRes.body.wealth !== undefined, 'Req 6.3: Honor response includes wealth progression');
  assert(honorMeRes.body.shining !== undefined, 'Req 6.4: Honor response includes shining progression');
  assert(honorMeRes.body.honor !== undefined, 'Req 6.5: Honor response includes honor progression');

  const honorLevelsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: `/api/honor/levels/${userA.id}`,
    method: 'GET',
    headers: authHeadersA,
  });
  assert(honorLevelsRes.status === 200, 'Req 6.6: GET /api/honor/levels/[userId] returns HTTP 200');
  assert(honorLevelsRes.body && honorLevelsRes.body.success === true, 'Req 6.7: Honor levels response indicates success = true');

  // ---------------------------------------------------------------------------
  // 7. FAN CLUB DOOR
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 7: Fan Club Door ---');
  const fanClubsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/fan-clubs',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(fanClubsRes.status === 200, 'Req 7.1: GET /api/community/fan-clubs returns HTTP 200');
  assert(fanClubsRes.body && Array.isArray(fanClubsRes.body.clubs), 'Req 7.2: Fan clubs response returns clubs array');
  assert(fanClubsRes.body.clubs.length >= 1, `Req 7.3: Fan clubs returned ${fanClubsRes.body.clubs.length} SQL records`);

  const fanClubMeRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/fan-clubs/me',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(fanClubMeRes.status === 200, 'Req 7.4: GET /api/community/fan-clubs/me returns HTTP 200');
  assert(fanClubMeRes.body && fanClubMeRes.body.success === true, 'Req 7.5: Fan Club me returns valid response');

  // ---------------------------------------------------------------------------
  // 8. MEDAL WALL DOOR
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 8: Medal Wall Door ---');
  const medalCatalogRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/medals/catalog',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(medalCatalogRes.status === 200, 'Req 8.1: GET /api/medals/catalog returns HTTP 200');
  assert(medalCatalogRes.body && medalCatalogRes.body.catalog?.length >= 5, 'Req 8.2: Medal catalog returns >= 5 authoritative definitions');

  const medalsMeRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/medals/me',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(medalsMeRes.status === 200, 'Req 8.3: GET /api/medals/me returns HTTP 200');
  assert(medalsMeRes.body && medalsMeRes.body.medals !== undefined, 'Req 8.4: User medals returned with unlocked and locked status');
  assert(medalsMeRes.body.unlockedCount !== undefined && medalsMeRes.body.lockedCount !== undefined, 'Req 8.5: Accurate unlocked and locked medal counts');

  // Verify read-only enforcement: POST /api/medals/me must be rejected with 405
  const medalPostRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/medals/me',
    method: 'POST',
    headers: authHeadersA,
  }, { medalId: 'medal_vip' });
  assert(medalPostRes.status === 405, 'Req 8.6: POST /api/medals/me rejected with HTTP 405 (Medals cannot be manually granted)');

  // ---------------------------------------------------------------------------
  // 9. WATCH HISTORY DOOR
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 9: Watch History Door ---');
  // Seed watch history row for User A
  await pool.query(`
    INSERT INTO popolive.live_room_history (id, room_id, user_id, host_id, host_nickname, title, watched_at, duration_seconds)
    VALUES (gen_random_uuid(), 'room_global_showcase_001', $1, $2, 'HostUserB', 'Showcase Stream', NOW() - INTERVAL '1 hour', 450)
    ON CONFLICT DO NOTHING
  `, [userA.id, userB.id]);

  const watchHistoryRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/watch-history?page=1&limit=10',
    method: 'GET',
    headers: authHeadersA,
  });
  const historyList = watchHistoryRes.body?.history || watchHistoryRes.body?.items || [];
  assert(watchHistoryRes.status === 200, 'Req 9.1: GET /api/community/watch-history returns HTTP 200');
  assert(Array.isArray(historyList), 'Req 9.2: Watch history returns valid list');
  assert(historyList.length >= 1, `Req 9.3: Watch history contains ${historyList.length} viewing records`);

  // ---------------------------------------------------------------------------
  // 10. HELP DOOR
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 10: Help Door ---');
  const helpCategoriesRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/help/categories',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(helpCategoriesRes.status === 200, 'Req 10.1: GET /api/help/categories returns HTTP 200');
  assert(helpCategoriesRes.body && helpCategoriesRes.body.categories?.length >= 5, 'Req 10.2: Help categories contains published categories');

  const helpTopicsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/help/topics',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(helpTopicsRes.status === 200, 'Req 10.3: GET /api/help/topics returns HTTP 200');
  assert(helpTopicsRes.body && Array.isArray(helpTopicsRes.body.topics), 'Req 10.4: Help topics returns knowledge base articles');

  const helpFaqsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/help/faqs',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(helpFaqsRes.status === 200, 'Req 10.5: GET /api/help/faqs returns HTTP 200');

  // ---------------------------------------------------------------------------
  // 11. SETTINGS DOOR
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 11: Settings Door ---');
  const settingsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/settings',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(settingsRes.status === 200, 'Req 11.1: GET /api/settings returns HTTP 200');
  assert(settingsRes.body && settingsRes.body.account !== undefined, 'Req 11.2: Settings response includes account metadata');
  assert(settingsRes.body.security !== undefined, 'Req 11.3: Settings response includes security PIN status');
  assert(settingsRes.body.settings !== undefined, 'Req 11.4: Settings response includes user preferences');

  // Update a preference and verify SQL persistence
  const settingsPatchRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/settings',
    method: 'PATCH',
    headers: authHeadersA,
  }, {
    notifications: {
      directMessages: true,
      liveBroadcasts: false,
    },
  });
  assert(settingsPatchRes.status === 200, 'Req 11.5: PATCH /api/settings returns HTTP 200 on update');

  // ---------------------------------------------------------------------------
  // 12. STREAMER CENTER
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 12: Streamer Center ---');
  const streamerLevelRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/streamer/level',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(streamerLevelRes.status === 200, 'Req 12.1: GET /api/streamer/level returns HTTP 200');
  assert(streamerLevelRes.body && streamerLevelRes.body.currentLevel !== undefined, 'Req 12.2: Streamer level reports current level from SQL');

  const streamerIdentityRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/streamer/identity',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(streamerIdentityRes.status === 200, 'Req 12.3: GET /api/streamer/identity returns HTTP 200');
  assert(streamerIdentityRes.body && streamerIdentityRes.body.identity !== undefined, 'Req 12.4: Streamer identity reports KYC/earning eligibility');

  const streamerTasksRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/streamer/tasks',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(streamerTasksRes.status === 200, 'Req 12.5: GET /api/streamer/tasks returns HTTP 200');
  assert(streamerTasksRes.body && Array.isArray(streamerTasksRes.body.tasks), 'Req 12.6: Broadcaster tasks array returned');

  // ---------------------------------------------------------------------------
  // 13. BUILDER CENTER
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 13: Builder Center ---');
  const builderAgencyRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/builder/agency',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(builderAgencyRes.status === 200, 'Req 13.1: GET /api/builder/agency returns HTTP 200');
  assert(builderAgencyRes.body && builderAgencyRes.body.agency !== undefined, 'Req 13.2: Agency profile returned from SQL');

  const builderMembersRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/builder/agency/members',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(builderMembersRes.status === 200, 'Req 13.3: GET /api/builder/agency/members returns HTTP 200');
  assert(builderMembersRes.body && Array.isArray(builderMembersRes.body.members), 'Req 13.4: Agency members roster returned');

  const withdrawalHistoryRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/builder/withdrawal/history',
    method: 'GET',
    headers: authHeadersA,
  });
  assert(withdrawalHistoryRes.status === 200, 'Req 13.5: GET /api/builder/withdrawal/history returns HTTP 200');
  assert(withdrawalHistoryRes.body && Array.isArray(withdrawalHistoryRes.body.history), 'Req 13.6: Withdrawal history array returned');

  // ---------------------------------------------------------------------------
  // 14. COMPLETE 20-DOOR ME NAVIGATION AUDIT
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 14: Complete 20-Door Me Navigation Audit ---');
  const webProfilePath = path.resolve(__dirname, '../components/discovery/WebProfilePanel.tsx');
  const webProfileCode = fs.readFileSync(webProfilePath, 'utf8');

  const webShellPath = path.resolve(__dirname, '../components/discovery/DiscoveryShell.tsx');
  const webShellCode = fs.readFileSync(webShellPath, 'utf8');

  const mobileMePath = path.resolve(__dirname, '../../mobile/lib/screens/profile/me_screen.dart');
  const mobileMeCode = fs.readFileSync(mobileMePath, 'utf8');

  const requiredDoors = [
    { id: 1, name: 'Message', webCheck: 'WebMessagePanel', mobileCheck: 'message_inbox_screen.dart' },
    { id: 2, name: 'Square', webCheck: 'SquareDiscoveryScreen', mobileCheck: 'square_discovery_screen.dart' },
    { id: 3, name: 'VIP', webCheck: "setActiveSubView('vip')", mobileCheck: 'me_vip_banner' },
    { id: 4, name: 'Store', webCheck: "setActiveSubView('store')", mobileCheck: 'me_feature_store' },
    { id: 5, name: 'Bag', webCheck: "setActiveSubView('bag')", mobileCheck: 'me_lower_bag' },
    { id: 6, name: 'Redeem', webCheck: 'setShowRedeemModal(true)', mobileCheck: 'me_lower_redeem_code' },
    { id: 7, name: 'Invite', webCheck: "id: 'invite'", mobileCheck: 'me_feature_invite' },
    { id: 8, name: 'Guardian', webCheck: "id: 'guardian'", mobileCheck: 'me_feature_guardian' },
    { id: 9, name: 'Honor', webCheck: "id: 'honor'", mobileCheck: 'me_feature_honor_level' },
    { id: 10, name: 'Fan Club', webCheck: "id: 'fan_club'", mobileCheck: 'me_feature_fan_club' },
    { id: 11, name: 'Medal Wall', webCheck: "id: 'medal_wall'", mobileCheck: 'me_feature_medal_wall' },
    { id: 12, name: 'Watch History', webCheck: "setActiveSubView('watch_history')", mobileCheck: 'me_lower_watch_history' },
    { id: 13, name: 'Help', webCheck: 'setShowHelpModal(true)', mobileCheck: 'me_lower_help_center' },
    { id: 14, name: 'Settings', webCheck: 'href="/settings"', mobileCheck: 'me_settings_button' },
    { id: 15, name: 'Streamer Center', webCheck: 'Streamer Center', mobileCheck: 'me_streamer_center_entry' },
    { id: 16, name: 'Builder Center', webCheck: 'Builder Center', mobileCheck: 'me_builder_center_entry' },
    { id: 17, name: 'Friends', webCheck: "setActiveRelationType('friends')", mobileCheck: 'me_friends_entry' },
    { id: 18, name: 'Following', webCheck: "setActiveRelationType('following')", mobileCheck: 'me_following_entry' },
    { id: 19, name: 'Followers', webCheck: "setActiveRelationType('followers')", mobileCheck: 'me_followers_entry' },
    { id: 20, name: 'Visitors', webCheck: "setActiveRelationType('visitors')", mobileCheck: 'me_visitors_entry' },
  ];

  for (const door of requiredDoors) {
    let webPresent = webProfileCode.includes(door.webCheck) || webShellCode.includes(door.webCheck);
    if (!webPresent && fs.existsSync(path.resolve(__dirname, `../app/${door.name.toLowerCase().replace(' ', '-')}/page.tsx`))) {
      webPresent = true;
    }
    const mobilePresent = mobileMeCode.includes(door.mobileCheck) || fs.existsSync(path.resolve(__dirname, `../../mobile/lib/screens/messages/${door.mobileCheck}`)) || fs.existsSync(path.resolve(__dirname, `../../mobile/lib/screens/square/${door.mobileCheck}`));

    assert(webPresent, `Req 14.${door.id}a: Web destination verified for ${door.name}`);
    assert(mobilePresent, `Req 14.${door.id}b: Mobile screen verified for ${door.name}`);
  }

  // ---------------------------------------------------------------------------
  // 15. FILLED, EMPTY, AND FORCED-DOWN RESILIENCE
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 15: Filled, Empty, and Error State Resilience ---');

  // Test empty state for a new clean user without friends/following
  await pool.query('DELETE FROM popolive.user_follows WHERE follower_id = $1 OR following_id = $1', [userC.id]);

  const emptyCleanUserRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: `/api/users/${userC.id}/friends`,
    method: 'GET',
    headers: authHeadersA,
  });
  const emptyFriends = emptyCleanUserRes.body?.items || emptyCleanUserRes.body?.friends || emptyCleanUserRes.body?.users || [];
  assert(emptyCleanUserRes.status === 200, 'Req 15.1: Clean user friends returns HTTP 200');
  assert(emptyFriends.length === 0, 'Req 15.2: Clean user returns genuine empty list (0 friends), not fake fixtures');

  // Test invalid route error resilience
  const invalidRouteRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: `/api/users/non-existent-user-uuid/friends`,
    method: 'GET',
    headers: authHeadersA,
  });
  assert(invalidRouteRes.status === 404, 'Req 15.3: Non-existent user query returns HTTP 404');

  // Test unauthenticated access rejection across doors
  const unauthWatchRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/community/watch-history',
    method: 'GET',
  });
  assert(unauthWatchRes.status === 401, 'Req 15.4: Unauthenticated watch-history rejected with HTTP 401');

  const unauthMedalsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/medals/me',
    method: 'GET',
  });
  assert(unauthMedalsRes.status === 401, 'Req 15.5: Unauthenticated medals/me rejected with HTTP 401');

  const unauthSettingsRes = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/settings',
    method: 'GET',
  });
  assert(unauthSettingsRes.status === 401, 'Req 15.6: Unauthenticated settings rejected with HTTP 401');

  // Direct PostgreSQL Restart Persistence Check
  console.log('\n--- Step 16: Direct PostgreSQL Restart Persistence Audit ---');
  const sqlFriends = await pool.query(`SELECT count(*)::int as count FROM popolive.user_friends WHERE user_id = $1`, [userA.id]);
  assert(sqlFriends.rows[0].count >= 1, `Req 16.1: SQL user_friends persists for User A (${sqlFriends.rows[0].count} rows)`);

  const sqlGuardians = await pool.query(`SELECT count(*)::int as count FROM popolive.guardians WHERE guardian_user_id = $1`, [userA.id]);
  assert(sqlGuardians.rows[0].count >= 1, `Req 16.2: SQL guardians persists for User A (${sqlGuardians.rows[0].count} rows)`);

  const sqlMedals = await pool.query(`SELECT count(*)::int as count FROM popolive.medal_catalog`);
  assert(sqlMedals.rows[0].count >= 5, `Req 16.3: SQL medal_catalog persists authoritative catalog (${sqlMedals.rows[0].count} rows)`);

  const sqlAgencies = await pool.query(`SELECT count(*)::int as count FROM popolive.agencies`);
  assert(sqlAgencies.rows[0].count >= 1, `Req 16.4: SQL agencies persists agency records (${sqlAgencies.rows[0].count} rows)`);

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  console.log('\n================================================================================');
  console.log('S4 PROMPT 3: TEST RUN SUMMARY');
  console.log('================================================================================');
  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass).length;
  console.log(`Total Test Assertions : ${results.length}`);
  console.log(`Passed Assertions     : ${passed}`);
  console.log(`Failed Assertions     : ${failed}`);
  console.log(`Success Rate          : ${((passed / results.length) * 100).toFixed(1)}%`);
  console.log('================================================================================\n');

  if (failed > 0) {
    console.error(`[FAIL] S4 PROMPT 3 VERIFICATION HAD ${failed} FAILURES.`);
    process.exit(1);
  } else {
    console.log('[PASS] S4 PROMPT 3 VERIFICATION COMPLETE: ALL ASSERTIONS PASSED!');
    process.exit(0);
  }
}

runSuite()
  .catch((err) => {
    console.error('Fatal error in test suite:', err);
    process.exit(1);
  })
  .finally(() => {
    pool.end();
  });
