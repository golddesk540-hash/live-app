/**
 * POPO LIVE — B10 PROMPT 5 COMPREHENSIVE TEST SUITE
 * Streamer Center + Builder Center + All 11 Child Modules
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf Section 7 — B10, page 4.
 */

const path = require('path');
const { query } = require('./apps/web/lib/db');
const { createSession } = require('./apps/web/lib/auth');
const { NextRequest } = require(path.resolve(__dirname, 'apps/web/node_modules/next/server'));

// Route Handlers — Streamer Center
const streamerTasksRoute = require(path.resolve(__dirname, 'apps/web/app/api/streamer/tasks/route.ts'));
const streamerTaskClaimRoute = require(path.resolve(__dirname, 'apps/web/app/api/streamer/tasks/[id]/claim/route.ts'));
const streamerLevelRoute = require(path.resolve(__dirname, 'apps/web/app/api/streamer/level/route.ts'));
const starterPackRoute = require(path.resolve(__dirname, 'apps/web/app/api/streamer/starter-pack/route.ts'));
const identityRoute = require(path.resolve(__dirname, 'apps/web/app/api/streamer/identity/route.ts'));
const goLiveEligibilityRoute = require(path.resolve(__dirname, 'apps/web/app/api/streamer/go-live-eligibility/route.ts'));
const streamerEarningsRoute = require(path.resolve(__dirname, 'apps/web/app/api/streamer/earnings/route.ts'));

// Route Handlers — Builder Center
const builderAgencyRoute = require(path.resolve(__dirname, 'apps/web/app/api/builder/agency/route.ts'));
const builderAgencyMembersRoute = require(path.resolve(__dirname, 'apps/web/app/api/builder/agency/members/route.ts'));
const builderAgencyMemberItemRoute = require(path.resolve(__dirname, 'apps/web/app/api/builder/agency/members/[id]/route.ts'));
const builderCoinSellerRoute = require(path.resolve(__dirname, 'apps/web/app/api/builder/coin-seller/route.ts'));
const builderCoinSellerAssignRoute = require(path.resolve(__dirname, 'apps/web/app/api/builder/coin-seller/assign/route.ts'));
const builderWithdrawalRoute = require(path.resolve(__dirname, 'apps/web/app/api/builder/withdrawal/route.ts'));
const builderWithdrawalHistoryRoute = require(path.resolve(__dirname, 'apps/web/app/api/builder/withdrawal/history/route.ts'));
const agentEarningsRoute = require(path.resolve(__dirname, 'apps/web/app/api/agent/earnings/route.ts'));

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
  console.log('\n========================================================================');
  console.log('--- STARTING B10 PROMPT 5 TEST SUITE: STREAMER & BUILDER CENTERS ---');
  console.log('========================================================================\n');

  // Test User UUIDs
  const testOwnerId = 'e0000000-0000-4000-8000-000000000001';
  const testHostAId = 'e0000000-0000-4000-8000-000000000002';
  const testHostBId = 'e0000000-0000-4000-8000-000000000003';
  const testOtherId = 'e0000000-0000-4000-8000-000000000004';
  const testAgencyId = 'a0000000-0000-4000-8000-000000000001';

  let tokenOwner = '';
  let tokenHostA = '';
  let tokenHostB = '';
  let tokenOther = '';

  try {
    // -----------------------------------------------------------------
    // SETUP: Clean and Seed Test Entities
    // -----------------------------------------------------------------
    console.log('>>> Setup: Cleaning and seeding test database records...');
    await query(`DELETE FROM popolive.agent_withdrawals WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.agent_payout_methods WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.coin_transactions WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.points_transactions WHERE host_user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.user_new_host_pack_claims WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.host_earning_identities WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.agency_members WHERE agency_id = $1 OR host_user_id IN ($2, $3, $4, $5)`, [testAgencyId, testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.agent_profiles WHERE agency_id = $1 OR user_id IN ($2, $3, $4, $5)`, [testAgencyId, testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.agencies WHERE id = $1`, [testAgencyId]);
    await query(`DELETE FROM popolive.user_daily_task_progress WHERE user_id IN ($1::uuid, $2::uuid, $3::uuid, $4::uuid)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.user_host_task_levels WHERE user_id IN ($1::uuid, $2::uuid, $3::uuid, $4::uuid)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.user_wallets WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.users WHERE id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);

    // Insert Users
    await query(
      `INSERT INTO popolive.users (id, phone, nickname, role, status, poppo_id, is_adult_verified, birthdate, country, country_code, created_at, updated_at)
       VALUES 
       ($1, '+923001111111', 'AgencyAdmin', 'agent', 'active', '11110001', true, '1998-05-15', 'Pakistan', 'PK', NOW(), NOW()),
       ($2, '+923002222222', 'TopHostA', 'streamer', 'active', '11110002', true, '2001-08-20', 'Pakistan', 'PK', NOW(), NOW()),
       ($3, '+923003333333', 'TopHostB', 'streamer', 'active', '11110003', true, '2002-11-10', 'Pakistan', 'PK', NOW(), NOW()),
       ($4, '+923004444444', 'RegularUser', 'user', 'active', '11110004', true, '2003-02-25', 'Pakistan', 'PK', NOW(), NOW())`,
      [testOwnerId, testHostAId, testHostBId, testOtherId]
    );

    // Insert Wallets
    await query(
      `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points, created_at, updated_at)
       VALUES 
       ($1, 200000, 500000, 10000, 200000, NOW(), NOW()),
       ($2, 50000, 25000, 500, 50000, NOW(), NOW()),
       ($3, 1000, 1000, 0, 1000, NOW(), NOW()),
       ($4, 500, 0, 0, 500, NOW(), NOW())`,
      [testOwnerId, testHostAId, testHostBId, testOtherId]
    );

    // Insert Agency
    await query(
      `INSERT INTO popolive.agencies (id, admin_user_id, agency_code, name, description, commission_rate, total_hosts, status, announcement)
       VALUES ($1, $2, 'AGY-B10-TEST', 'Apex Agency Elite', 'Top tier Popo Live talent agency', 10.0, 1, 'active', 'Welcome to Apex Agency!')`,
      [testAgencyId, testOwnerId]
    );

    // Insert Agent Profile for testOwner (with agent role and coin seller permissions)
    await query(
      `INSERT INTO popolive.agent_profiles (user_id, agency_id, role, commission_rate, seller_coin_balance, is_coin_seller, status)
       VALUES ($1, $2, 'agent_leader', 10.0, 150000, true, 'active')`,
      [testOwnerId, testAgencyId]
    );

    // Add Host A as initial agency member
    await query(
      `INSERT INTO popolive.agency_members (agency_id, host_user_id, status, invited_by, joined_at)
       VALUES ($1, $2, 'active', $3, NOW())`,
      [testAgencyId, testHostAId, testOwnerId]
    );

    // Insert KYC for testOwnerId (verified, earning_eligible=true) and testHostAId (pending)
    await query(
      `INSERT INTO popolive.host_earning_identities (user_id, legal_name, country, document_type, document_number_masked, status, earning_eligible, verified_at)
       VALUES 
       ($1, 'Farooq Ahmed', 'Pakistan', 'national_id', '42101-•••••••-1', 'verified', true, NOW()),
       ($2, 'Ayesha Malik', 'Pakistan', 'national_id', '42101-•••••••-2', 'submitted', false, NULL)`,
      [testOwnerId, testHostAId]
    );

    // Insert Payout Method for testOwnerId
    const testPayoutMethodId = 'd0000000-0000-4000-8000-000000000001';
    await query(
      `INSERT INTO popolive.agent_payout_methods (id, user_id, provider, account_title, account_number_masked, account_number_hash, is_default, is_verified, created_at, updated_at)
       VALUES ($1, $2, 'easypaisa', 'Farooq Ahmed', '0300-•••••••', 'hash123', true, true, NOW(), NOW())`,
      [testPayoutMethodId, testOwnerId]
    );

    // Generate Sessions
    const sOwner = await createSession(testOwnerId);
    tokenOwner = sOwner.sessionToken;
    const sHostA = await createSession(testHostAId);
    tokenHostA = sHostA.sessionToken;
    const sHostB = await createSession(testHostBId);
    tokenHostB = sHostB.sessionToken;
    const sOther = await createSession(testOtherId);
    tokenOther = sOther.sessionToken;

    assert(Boolean(tokenOwner && tokenHostA && tokenHostB && tokenOther), 'Setup: Auth sessions created successfully');

    // =================================================================
    // SECTION 1: STREAMER CENTER — CHILD 1: DAILY TASKS
    // =================================================================
    console.log('\n--- Section 1: Streamer Center — Daily Tasks ---');

    // 1.1 Unauthenticated rejection
    const unauthTasksReq = new NextRequest('http://localhost:3000/api/streamer/tasks');
    const unauthTasksRes = await streamerTasksRoute.GET(unauthTasksReq);
    assert(unauthTasksRes.status === 401, 'Streamer tasks unauthenticated request returns HTTP 401');

    // 1.2 Authenticated GET
    const authTasksReq = new NextRequest('http://localhost:3000/api/streamer/tasks', {
      headers: { authorization: `Bearer ${tokenHostA}` },
    });
    const authTasksRes = await streamerTasksRoute.GET(authTasksReq);
    assert(authTasksRes.status === 200, 'GET /api/streamer/tasks returns HTTP 200');
    const authTasksData = await authTasksRes.json();
    assert(authTasksData.success === true, 'Streamer tasks response success is true');
    assert(Array.isArray(authTasksData.tasks), 'Streamer tasks returns an array of tasks');
    assert(authTasksData.tasks.length >= 1, `Streamer tasks has >= 1 task (got ${authTasksData.tasks.length})`);

    // 1.3 Incomplete task claim rejection
    const firstTaskId = authTasksData.tasks[0].id;
    const uncompClaimReq = new NextRequest(`http://localhost:3000/api/streamer/tasks/${firstTaskId}/claim`, {
      method: 'POST',
      headers: { authorization: `Bearer ${tokenHostA}` },
    });
    const uncompClaimRes = await streamerTaskClaimRoute.POST(uncompClaimReq, {
      params: Promise.resolve({ id: firstTaskId }),
    });
    assert(uncompClaimRes.status === 400, 'Claiming an uncompleted streamer task returns HTTP 400 (TASK_NOT_COMPLETED)');

    // =================================================================
    // SECTION 2: STREAMER CENTER — CHILD 2: TASK LEVEL
    // =================================================================
    console.log('\n--- Section 2: Streamer Center — Task Level ---');

    // 2.1 Unauthenticated rejection
    const unauthLevelReq = new NextRequest('http://localhost:3000/api/streamer/level');
    const unauthLevelRes = await streamerLevelRoute.GET(unauthLevelReq);
    assert(unauthLevelRes.status === 401, 'Streamer level unauthenticated returns HTTP 401');

    // 2.2 Authenticated GET
    const authLevelReq = new NextRequest('http://localhost:3000/api/streamer/level', {
      headers: { authorization: `Bearer ${tokenHostA}` },
    });
    const authLevelRes = await streamerLevelRoute.GET(authLevelReq);
    assert(authLevelRes.status === 200, 'GET /api/streamer/level returns HTTP 200');
    const authLevelData = await authLevelRes.json();
    assert(authLevelData.success === true, 'Streamer level response success is true');
    assert(authLevelData.currentLevel !== undefined, 'Task level returns currentLevel');
    assert(authLevelData.levelName !== undefined, 'Task level returns levelName');
    assert(Array.isArray(authLevelData.benefits), 'Task level returns benefits list');

    // =================================================================
    // SECTION 3: STREAMER CENTER — CHILD 3: STARTER PACK
    // =================================================================
    console.log('\n--- Section 3: Streamer Center — Starter Pack ---');

    // 3.1 Unauthenticated rejection
    const unauthPackReq = new NextRequest('http://localhost:3000/api/streamer/starter-pack');
    const unauthPackRes = await starterPackRoute.GET(unauthPackReq);
    assert(unauthPackRes.status === 401, 'Starter pack GET unauthenticated returns HTTP 401');

    // 3.2 Authenticated GET (not yet claimed)
    const authPackReq = new NextRequest('http://localhost:3000/api/streamer/starter-pack', {
      headers: { authorization: `Bearer ${tokenHostB}` },
    });
    const authPackRes = await starterPackRoute.GET(authPackReq);
    assert(authPackRes.status === 200, 'GET /api/streamer/starter-pack returns HTTP 200');
    const authPackData = await authPackRes.json();
    assert(authPackData.success === true, 'Starter pack response success is true');
    assert(authPackData.starterPack.isClaimed === false, 'Starter pack initial isClaimed is false for Host B');
    assert(authPackData.starterPack.rewardPoints > 0, 'Starter pack has rewardPoints > 0');
    assert(authPackData.starterPack.rewardCoins > 0, 'Starter pack has rewardCoins > 0');

    // 3.3 Claim starter pack POST
    const claimPackReq = new NextRequest('http://localhost:3000/api/streamer/starter-pack', {
      method: 'POST',
      headers: { authorization: `Bearer ${tokenHostB}` },
    });
    const claimPackRes = await starterPackRoute.POST(claimPackReq);
    assert(claimPackRes.status === 200, 'POST /api/streamer/starter-pack claim returns HTTP 200');
    const claimPackData = await claimPackRes.json();
    assert(claimPackData.success === true, 'Starter pack claim response success is true');
    assert(claimPackData.rewardPoints > 0, 'Claim response includes credited points');

    // Verify DB state for Host B
    const packDbClaims = await query(`SELECT * FROM popolive.user_new_host_pack_claims WHERE user_id = $1`, [testHostBId]);
    assert(packDbClaims.length === 1, 'Starter pack claim record exists in PostgreSQL user_new_host_pack_claims');

    // 3.4 Duplicate claim rejection
    const dupClaimReq = new NextRequest('http://localhost:3000/api/streamer/starter-pack', {
      method: 'POST',
      headers: { authorization: `Bearer ${tokenHostB}` },
    });
    const dupClaimRes = await starterPackRoute.POST(dupClaimReq);
    assert(dupClaimRes.status === 400, 'Duplicate starter pack claim rejected with HTTP 400 (PACK_ALREADY_CLAIMED)');

    // =================================================================
    // SECTION 4: STREAMER CENTER — CHILD 4: EARNING IDENTITY (KYC)
    // =================================================================
    console.log('\n--- Section 4: Streamer Center — Earning Identity / KYC ---');

    // 4.1 Unauthenticated rejection
    const unauthIdReq = new NextRequest('http://localhost:3000/api/streamer/identity');
    const unauthIdRes = await identityRoute.GET(unauthIdReq);
    assert(unauthIdRes.status === 401, 'Earning identity unauthenticated returns HTTP 401');

    // 4.2 Authenticated GET verified user (testOwner)
    const authIdReq = new NextRequest('http://localhost:3000/api/streamer/identity', {
      headers: { authorization: `Bearer ${tokenOwner}` },
    });
    const authIdRes = await identityRoute.GET(authIdReq);
    assert(authIdRes.status === 200, 'GET /api/streamer/identity for owner returns HTTP 200');
    const authIdData = await authIdRes.json();
    assert(authIdData.success === true, 'Identity response success is true');
    assert(authIdData.identity.status.toLowerCase() === 'verified', 'Owner KYC status is verified');
    assert(authIdData.identity.legalName === 'Farooq Ahmed', 'Owner legal name matches DB record');
    assert(authIdData.identity.documentNumberMasked.includes('•••'), 'Document number is masked for security');

    // 4.3 Submit KYC for new user (testOther)
    const submitIdReq = new NextRequest('http://localhost:3000/api/streamer/identity', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenOther}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        legalName: 'Tariq Javed',
        documentNumber: '42201-5555555-5',
        documentType: 'national_id',
        country: 'Pakistan',
      }),
    });
    const submitIdRes = await identityRoute.POST(submitIdReq);
    assert(submitIdRes.status === 200, 'POST /api/streamer/identity returns HTTP 200');
    const submitIdData = await submitIdRes.json();
    assert(submitIdData.success === true, 'Identity submission success is true');
    assert(submitIdData.identity.legalName === 'Tariq Javed', 'Identity saved legal name matches submitted');
    assert(submitIdData.identity.documentNumberMasked.includes('•••'), 'Masked document is masked for security');
    assert(submitIdData.identity.documentNumberMasked.endsWith('55-5'), 'Masked document preserves last 4 characters');

    // =================================================================
    // SECTION 5: STREAMER CENTER — CHILD 5: GO LIVE ELIGIBILITY
    // =================================================================
    console.log('\n--- Section 5: Streamer Center — Go Live Eligibility ---');

    // 5.1 Unauthenticated rejection
    const unauthGoLiveReq = new NextRequest('http://localhost:3000/api/streamer/go-live-eligibility');
    const unauthGoLiveRes = await goLiveEligibilityRoute.GET(unauthGoLiveReq);
    assert(unauthGoLiveRes.status === 401, 'Go live eligibility unauthenticated returns HTTP 401');

    // 5.2 Authenticated GET
    const authGoLiveReq = new NextRequest('http://localhost:3000/api/streamer/go-live-eligibility', {
      headers: { authorization: `Bearer ${tokenHostA}` },
    });
    const authGoLiveRes = await goLiveEligibilityRoute.GET(authGoLiveReq);
    assert(authGoLiveRes.status === 200, 'GET /api/streamer/go-live-eligibility returns HTTP 200');
    const authGoLiveData = await authGoLiveRes.json();
    assert(authGoLiveData.success === true, 'Go live eligibility response success is true');
    assert(typeof authGoLiveData.isEligible === 'boolean', 'Eligibility returns boolean isEligible');
    assert(Array.isArray(authGoLiveData.criteria), 'Eligibility returns criteria list');

    // =================================================================
    // SECTION 6: STREAMER CENTER — CHILD 6: BROADCASTER EARNINGS
    // =================================================================
    console.log('\n--- Section 6: Streamer Center — Broadcaster Earnings ---');

    // 6.1 Unauthenticated rejection
    const unauthEarningsReq = new NextRequest('http://localhost:3000/api/streamer/earnings');
    const unauthEarningsRes = await streamerEarningsRoute.GET(unauthEarningsReq);
    assert(unauthEarningsRes.status === 401, 'Broadcaster earnings unauthenticated returns HTTP 401');

    // 6.2 Authenticated GET
    const authEarningsReq = new NextRequest('http://localhost:3000/api/streamer/earnings?page=1&limit=10', {
      headers: { authorization: `Bearer ${tokenHostA}` },
    });
    const authEarningsRes = await streamerEarningsRoute.GET(authEarningsReq);
    assert(authEarningsRes.status === 200, 'GET /api/streamer/earnings returns HTTP 200');
    const authEarningsData = await authEarningsRes.json();
    assert(authEarningsData.success === true, 'Broadcaster earnings success is true');
    assert(authEarningsData.page === 1, 'Earnings response returns page 1');
    assert(Array.isArray(authEarningsData.earnings), 'Earnings response returns earnings array');

    // =================================================================
    // SECTION 7: BUILDER CENTER — CHILD 7: AGENCY DETAILS
    // =================================================================
    console.log('\n--- Section 7: Builder Center — Agency Details ---');

    // 7.1 Unauthenticated rejection
    const unauthAgencyReq = new NextRequest('http://localhost:3000/api/builder/agency');
    const unauthAgencyRes = await builderAgencyRoute.GET(unauthAgencyReq);
    assert(unauthAgencyRes.status === 401, 'Builder agency unauthenticated returns HTTP 401');

    // 7.2 Authenticated GET for agency owner
    const authAgencyOwnerReq = new NextRequest('http://localhost:3000/api/builder/agency', {
      headers: { authorization: `Bearer ${tokenOwner}` },
    });
    const authAgencyOwnerRes = await builderAgencyRoute.GET(authAgencyOwnerReq);
    assert(authAgencyOwnerRes.status === 200, 'GET /api/builder/agency for owner returns HTTP 200');
    const authAgencyOwnerData = await authAgencyOwnerRes.json();
    assert(authAgencyOwnerData.success === true, 'Agency response success is true');
    assert(authAgencyOwnerData.agency !== null, 'Owner agency is not null');
    assert(authAgencyOwnerData.agency.agencyCode === 'AGY-B10-TEST', 'Agency code matches seeded PostgreSQL record');
    assert(authAgencyOwnerData.agency.isOwner === true, 'Owner flag isOwner is true');
    assert(authAgencyOwnerData.agency.name === 'Apex Agency Elite', 'Agency name matches PostgreSQL record');

    // 7.3 Authenticated GET for non-member user (returns clean null without crashing)
    const authAgencyNonMemberReq = new NextRequest('http://localhost:3000/api/builder/agency', {
      headers: { authorization: `Bearer ${tokenOther}` },
    });
    const authAgencyNonMemberRes = await builderAgencyRoute.GET(authAgencyNonMemberReq);
    assert(authAgencyNonMemberRes.status === 200, 'GET /api/builder/agency for non-member returns HTTP 200');
    const authAgencyNonMemberData = await authAgencyNonMemberRes.json();
    assert(authAgencyNonMemberData.success === true, 'Non-member response success is true');
    assert(authAgencyNonMemberData.agency === null, 'Non-member has null agency');

    // =================================================================
    // SECTION 8: BUILDER CENTER — CHILD 8: AGENCY MEMBERS ROSTER
    // =================================================================
    console.log('\n--- Section 8: Builder Center — Agency Members Roster ---');

    // 8.1 Unauthenticated rejection
    const unauthMembersReq = new NextRequest('http://localhost:3000/api/builder/agency/members');
    const unauthMembersRes = await builderAgencyMembersRoute.GET(unauthMembersReq);
    assert(unauthMembersRes.status === 401, 'Agency members unauthenticated returns HTTP 401');

    // 8.2 Owner lists members
    const authMembersReq = new NextRequest('http://localhost:3000/api/builder/agency/members', {
      headers: { authorization: `Bearer ${tokenOwner}` },
    });
    const authMembersRes = await builderAgencyMembersRoute.GET(authMembersReq);
    assert(authMembersRes.status === 200, 'GET /api/builder/agency/members returns HTTP 200');
    const authMembersData = await authMembersRes.json();
    assert(authMembersData.success === true, 'Members list success is true');
    assert(Array.isArray(authMembersData.members), 'Members list returns array');
    assert(authMembersData.members.length === 1, `Members list has 1 member (got ${authMembersData.members.length})`);
    assert(authMembersData.members[0].hostUserId === testHostAId, 'Member host user matches testHostAId');

    // 8.3 Non-owner attempts to add member -> HTTP 403 Forbidden
    const nonOwnerAddReq = new NextRequest('http://localhost:3000/api/builder/agency/members', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenOther}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ agencyId: testAgencyId, hostUserId: testHostBId }),
    });
    const nonOwnerAddRes = await builderAgencyMembersRoute.POST(nonOwnerAddReq);
    assert(nonOwnerAddRes.status === 403, 'Non-owner adding agency member returns HTTP 403 (FORBIDDEN_NOT_AGENCY_OWNER)');

    // 8.4 Owner adds Host B to agency
    const ownerAddReq = new NextRequest('http://localhost:3000/api/builder/agency/members', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenOwner}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ agencyId: testAgencyId, hostUserId: testHostBId }),
    });
    const ownerAddRes = await builderAgencyMembersRoute.POST(ownerAddReq);
    assert(ownerAddRes.status === 200, 'Owner adding agency member returns HTTP 200');
    const ownerAddData = await ownerAddRes.json();
    assert(ownerAddData.success === true, 'Add member success is true');

    // Verify DB count
    const dbMembers = await query(`SELECT * FROM popolive.agency_members WHERE agency_id = $1`, [testAgencyId]);
    assert(dbMembers.length === 2, `agency_members count in PostgreSQL is now 2 (got ${dbMembers.length})`);

    // 8.5 Non-owner attempts to delete member -> HTTP 403 Forbidden
    const nonOwnerDelReq = new NextRequest(`http://localhost:3000/api/builder/agency/members/${testHostBId}?agencyId=${testAgencyId}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${tokenOther}` },
    });
    const nonOwnerDelRes = await builderAgencyMemberItemRoute.DELETE(nonOwnerDelReq, {
      params: Promise.resolve({ id: testHostBId }),
    });
    assert(nonOwnerDelRes.status === 403, 'Non-owner removing agency member returns HTTP 403 (FORBIDDEN_NOT_AGENCY_OWNER)');

    // 8.6 Owner removes Host B from agency
    const ownerDelReq = new NextRequest(`http://localhost:3000/api/builder/agency/members/${testHostBId}?agencyId=${testAgencyId}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${tokenOwner}` },
    });
    const ownerDelRes = await builderAgencyMemberItemRoute.DELETE(ownerDelReq, {
      params: Promise.resolve({ id: testHostBId }),
    });
    assert(ownerDelRes.status === 200, 'Owner removing agency member returns HTTP 200');
    const dbMembersAfterDel = await query(`SELECT * FROM popolive.agency_members WHERE agency_id = $1`, [testAgencyId]);
    assert(dbMembersAfterDel.length === 1, `agency_members count after removal is back to 1`);

    // =================================================================
    // SECTION 9: BUILDER CENTER — CHILD 9: COIN SELLER
    // =================================================================
    console.log('\n--- Section 9: Builder Center — Coin Seller ---');

    // 9.1 Unauthenticated rejection
    const unauthSellerReq = new NextRequest('http://localhost:3000/api/builder/coin-seller');
    const unauthSellerRes = await builderCoinSellerRoute.GET(unauthSellerReq);
    assert(unauthSellerRes.status === 401, 'Coin seller unauthenticated returns HTTP 401');

    // 9.2 Owner fetches coin seller
    const authSellerReq = new NextRequest('http://localhost:3000/api/builder/coin-seller', {
      headers: { authorization: `Bearer ${tokenOwner}` },
    });
    const authSellerRes = await builderCoinSellerRoute.GET(authSellerReq);
    assert(authSellerRes.status === 200, 'GET /api/builder/coin-seller returns HTTP 200');
    const authSellerData = await authSellerRes.json();
    assert(authSellerData.success === true, 'Coin seller response success is true');
    assert(authSellerData.coinSeller !== null, 'Coin seller profile exists');
    assert(authSellerData.coinSeller.sellerCoinBalance === 150000, 'Seller coin balance matches DB (150,000)');

    // 9.3 Non-owner attempts to assign coin seller -> HTTP 403
    const nonOwnerAssignReq = new NextRequest('http://localhost:3000/api/builder/coin-seller/assign', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenOther}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ agencyId: testAgencyId, targetUserId: testHostAId }),
    });
    const nonOwnerAssignRes = await builderCoinSellerAssignRoute.POST(nonOwnerAssignReq);
    assert(nonOwnerAssignRes.status === 403, 'Non-owner assigning coin seller returns HTTP 403 (FORBIDDEN_NOT_AGENCY_OWNER)');

    // 9.4 Owner reassigns coin seller to Host A
    const ownerAssignReq = new NextRequest('http://localhost:3000/api/builder/coin-seller/assign', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenOwner}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ agencyId: testAgencyId, targetUserId: testHostAId }),
    });
    const ownerAssignRes = await builderCoinSellerAssignRoute.POST(ownerAssignReq);
    assert(ownerAssignRes.status === 200, 'Owner assigning coin seller returns HTTP 200');

    // Verify unique coin seller constraint in DB
    const activeSellers = await query(
      `SELECT * FROM popolive.agent_profiles WHERE agency_id = $1 AND is_coin_seller = true`,
      [testAgencyId]
    );
    assert(activeSellers.length === 1, 'Exactly one active coin seller exists per agency in PostgreSQL');
    assert(activeSellers[0].user_id === testHostAId, 'Active coin seller user is now testHostAId');

    // =================================================================
    // SECTION 10: BUILDER CENTER — CHILD 10: WITHDRAWALS & LEDGER
    // =================================================================
    console.log('\n--- Section 10: Builder Center — Withdrawals & Withdrawal History ---');

    // 10.1 Unauthenticated rejection
    const unauthWithdrawReq = new NextRequest('http://localhost:3000/api/builder/withdrawal', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ amount: 5000 }),
    });
    const unauthWithdrawRes = await builderWithdrawalRoute.POST(unauthWithdrawReq);
    assert(unauthWithdrawRes.status === 401, 'Withdrawal unauthenticated returns HTTP 401');

    // 10.2 Unverified KYC rejection: Host A has 'submitted' KYC, not 'verified'
    const unverifiedWithdrawReq = new NextRequest('http://localhost:3000/api/builder/withdrawal', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenHostA}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ amount: 5000 }),
    });
    const unverifiedWithdrawRes = await builderWithdrawalRoute.POST(unverifiedWithdrawReq);
    assert(unverifiedWithdrawRes.status === 400, 'Withdrawal rejected for unverified KYC (HTTP 400)');

    // 10.3 Amount out of bounds (< 1,000 coins)
    const underMinWithdrawReq = new NextRequest('http://localhost:3000/api/builder/withdrawal', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenOwner}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ amount: 500 }),
    });
    const underMinWithdrawRes = await builderWithdrawalRoute.POST(underMinWithdrawReq);
    assert(underMinWithdrawRes.status === 400, 'Withdrawal amount < 1000 rejected with HTTP 400');

    // 10.4 Amount out of bounds (> 500,000 coins)
    const overMaxWithdrawReq = new NextRequest('http://localhost:3000/api/builder/withdrawal', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenOwner}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ amount: 600000 }),
    });
    const overMaxWithdrawRes = await builderWithdrawalRoute.POST(overMaxWithdrawReq);
    assert(overMaxWithdrawRes.status === 400, 'Withdrawal amount > 500,000 rejected with HTTP 400');

    // 10.5 Insufficient wallet balance rejection
    const insuffWithdrawReq = new NextRequest('http://localhost:3000/api/builder/withdrawal', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenOwner}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ amount: 300000 }), // Owner has 200,000 coins
    });
    const insuffWithdrawRes = await builderWithdrawalRoute.POST(insuffWithdrawReq);
    assert(insuffWithdrawRes.status === 400, 'Withdrawal exceeding wallet balance rejected with HTTP 400');

    // 10.6 Valid withdrawal for verified owner (10,000 coins)
    const initialWallet = await query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [testOwnerId]);
    const prevBalance = Number(initialWallet[0].coins);

    const validWithdrawReq = new NextRequest('http://localhost:3000/api/builder/withdrawal', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenOwner}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        amount: 10000,
        payoutMethodId: 'd0000000-0000-4000-8000-000000000001',
        idempotencyKey: 'b10-withdrawal-test-key-001',
      }),
    });
    const validWithdrawRes = await builderWithdrawalRoute.POST(validWithdrawReq);
    const validWithdrawData = await validWithdrawRes.json();
    if (validWithdrawRes.status !== 200) {
      console.error('DEBUG validWithdrawRes error:', validWithdrawRes.status, validWithdrawData);
    }
    assert(validWithdrawRes.status === 200, 'Valid withdrawal request returns HTTP 200');
    assert(validWithdrawData.success === true, 'Withdrawal response success is true');
    assert(validWithdrawData.status === 'pending' || validWithdrawData.withdrawal?.status === 'pending', 'Withdrawal status initialized to "pending" in DB (No external payment provider executed)');

    // Verify wallet deduction in PostgreSQL
    const postWallet = await query(`SELECT coins FROM popolive.user_wallets WHERE user_id = $1`, [testOwnerId]);
    const newBalance = Number(postWallet[0].coins);
    assert(newBalance === prevBalance - 10000, `Wallet debited exactly 10,000 coins (from ${prevBalance} to ${newBalance})`);

    // Verify withdrawal record in agent_withdrawals table
    const dbWithdrawals = await query(`SELECT * FROM popolive.agent_withdrawals WHERE user_id = $1`, [testOwnerId]);
    assert(dbWithdrawals.length === 1, 'agent_withdrawals table has exactly 1 record');
    assert(Number(dbWithdrawals[0].coins_amount || dbWithdrawals[0].points_amount) === 10000, 'Withdrawal coins amount is 10000');
    assert(dbWithdrawals[0].status === 'pending', 'Withdrawal record status is "pending"');

    // 10.7 GET withdrawal history
    const historyReq = new NextRequest('http://localhost:3000/api/builder/withdrawal/history?page=1&limit=10', {
      headers: { authorization: `Bearer ${tokenOwner}` },
    });
    const historyRes = await builderWithdrawalHistoryRoute.GET(historyReq);
    assert(historyRes.status === 200, 'GET /api/builder/withdrawal/history returns HTTP 200');
    const historyData = await historyRes.json();
    assert(historyData.success === true, 'Withdrawal history success is true');
    assert(Array.isArray(historyData.history), 'Withdrawal history returns array');
    assert(historyData.history.length >= 1, `Withdrawal history length >= 1 (got ${historyData.history.length})`);
    assert(historyData.history[0].status === 'pending', 'First history item has status "pending"');

    // =================================================================
    // SECTION 11: BUILDER CENTER — CHILD 11: AGENT EARNINGS
    // =================================================================
    console.log('\n--- Section 11: Builder Center — Agent Earnings ---');

    // 11.1 Unauthenticated rejection
    const unauthAgentEarnReq = new NextRequest('http://localhost:3000/api/agent/earnings');
    const unauthAgentEarnRes = await agentEarningsRoute.GET(unauthAgentEarnReq);
    assert(unauthAgentEarnRes.status === 401, 'Agent earnings unauthenticated returns HTTP 401');

    // 11.2 Forbidden for regular user (testOther)
    const forbiddenAgentEarnReq = new NextRequest('http://localhost:3000/api/agent/earnings', {
      headers: { authorization: `Bearer ${tokenOther}` },
    });
    const forbiddenAgentEarnRes = await agentEarningsRoute.GET(forbiddenAgentEarnReq);
    assert(forbiddenAgentEarnRes.status === 403, 'Agent earnings forbidden for non-agent user returns HTTP 403');

    // 11.3 Authorized agent GET (testOwner)
    const authAgentEarnReq = new NextRequest('http://localhost:3000/api/agent/earnings', {
      headers: { authorization: `Bearer ${tokenOwner}` },
    });
    const authAgentEarnRes = await agentEarningsRoute.GET(authAgentEarnReq);
    assert(authAgentEarnRes.status === 200, 'GET /api/agent/earnings for agent leader returns HTTP 200');
    const authAgentEarnData = await authAgentEarnRes.json();
    assert(authAgentEarnData.success === true, 'Agent earnings response success is true');
    assert(authAgentEarnData.earnings !== undefined, 'Agent earnings returns earnings payload');
    assert(authAgentEarnData.earnings.totalEarningsPoints !== undefined, 'Earnings includes totalEarningsPoints');
    assert(authAgentEarnData.earnings.availableBalancePoints !== undefined, 'Earnings includes availableBalancePoints');

    // =================================================================
    // SECTION 12: TEARDOWN & CLEANUP
    // =================================================================
    console.log('\n--- Section 12: Teardown & Verification ---');
    await query(`DELETE FROM popolive.agent_withdrawals WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.agent_payout_methods WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.coin_transactions WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.points_transactions WHERE host_user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.user_new_host_pack_claims WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.host_earning_identities WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.agency_members WHERE agency_id = $1 OR host_user_id IN ($2, $3, $4, $5)`, [testAgencyId, testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.agent_profiles WHERE agency_id = $1 OR user_id IN ($2, $3, $4, $5)`, [testAgencyId, testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.agencies WHERE id = $1`, [testAgencyId]);
    await query(`DELETE FROM popolive.user_daily_task_progress WHERE user_id IN ($1::uuid, $2::uuid, $3::uuid, $4::uuid)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.user_host_task_levels WHERE user_id IN ($1::uuid, $2::uuid, $3::uuid, $4::uuid)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.user_wallets WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);
    await query(`DELETE FROM popolive.users WHERE id IN ($1, $2, $3, $4)`, [testOwnerId, testHostAId, testHostBId, testOtherId]);

    console.log('✓ Teardown complete. Test data cleaned from PostgreSQL.');

  } catch (err) {
    console.error('Fatal test error:', err);
    testsFailed++;
  }

  console.log('\n===============================================================');
  console.log(`TEST SUMMARY: ${testsPassed} passed, ${testsFailed} failed.`);
  console.log('===============================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests();
