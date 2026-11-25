/**
 * POPO LIVE — B10 PROMPT 4 COMPREHENSIVE TEST SUITE
 * Daily Tasks + Task Progress + Reward Claims + Creator Rankings Engine
 */

const path = require('path');
const { query } = require('./apps/web/lib/db');
const { createSession } = require('./apps/web/lib/auth');
const {
  getHostDailyTasks,
  updateHostTaskProgress,
  claimHostTaskReward,
  triggerDailyTaskProgress,
} = require('./apps/web/lib/hostTasks');
const {
  getCommunityDailyTasks,
  claimCommunityTaskReward,
  updateCommunityTaskProgress,
} = require('./apps/web/lib/communityApiService');
const { NextRequest } = require(path.resolve(__dirname, 'apps/web/node_modules/next/server'));

// Route handlers
const tasksRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/tasks/route.ts'));
const taskClaimRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/tasks/[taskId]/claim/route.ts'));
const taskProgressRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/tasks/[taskId]/progress/route.ts'));
const rankingsRoute = require(path.resolve(__dirname, 'apps/web/app/api/community/rankings/route.ts'));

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
  console.log('--- STARTING B10 PROMPT 4 TEST SUITE: DAILY TASKS + PROGRESS + RANKINGS ---');
  console.log('========================================================================\n');

  const testUserAId = 'c0000000-0000-4000-8000-000000000001';
  const testUserBId = 'c0000000-0000-4000-8000-000000000002';
  const testUserCId = 'c0000000-0000-4000-8000-000000000003';
  let tokenA = '';
  let tokenB = '';

  try {
    // -----------------------------------------------------------------
    // SETUP: Clean and seed test users, wallets, and sessions
    // -----------------------------------------------------------------
    console.log('>>> Setup: Cleaning and seeding test users, wallets, and progress...');
    await query(`DELETE FROM popolive.points_transactions WHERE host_user_id IN ($1, $2, $3)`, [testUserAId, testUserBId, testUserCId]);
    await query(`DELETE FROM popolive.user_daily_task_progress WHERE user_id IN ($1::uuid, $2::uuid, $3::uuid)`, [testUserAId, testUserBId, testUserCId]);
    await query(`DELETE FROM popolive.user_host_task_levels WHERE user_id IN ($1::uuid, $2::uuid, $3::uuid)`, [testUserAId, testUserBId, testUserCId]);
    await query(`DELETE FROM popolive.user_wallets WHERE user_id IN ($1, $2, $3)`, [testUserAId, testUserBId, testUserCId]);
    await query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2, $3)`, [testUserAId, testUserBId, testUserCId]);
    await query(`DELETE FROM popolive.users WHERE id IN ($1, $2, $3)`, [testUserAId, testUserBId, testUserCId]);

    // Insert test users
    await query(
      `INSERT INTO popolive.users (id, poppo_id, nickname, country, country_code, role, status, wealth_level, host_level, created_at, updated_at)
       VALUES ($1, '999001', 'TaskBroadcasterAlpha', 'Pakistan', 'PK', 'host', 'active', 6, 12, NOW(), NOW()),
              ($2, '999002', 'TaskBroadcasterBeta', 'United Arab Emirates', 'AE', 'user', 'active', 2, 4, NOW(), NOW()),
              ($3, '999003', 'TaskBroadcasterGamma', 'United States', 'US', 'host', 'active', 10, 20, NOW(), NOW())`,
      [testUserAId, testUserBId, testUserCId]
    );

    // Insert wallets
    await query(
      `INSERT INTO popolive.user_wallets (user_id, diamond_points, coins, total_spent_coins, total_received_points, created_at, updated_at)
       VALUES ($1, 500, 1000, 5000, 12000, NOW(), NOW()),
              ($2, 0, 500, 200, 1500, NOW(), NOW()),
              ($3, 10000, 50000, 250000, 850000, NOW(), NOW())`,
      [testUserAId, testUserBId, testUserCId]
    );

    // Create auth sessions
    const sessA = await createSession(testUserAId);
    tokenA = sessA.sessionToken;
    const sessB = await createSession(testUserBId);
    tokenB = sessB.sessionToken;

    assert(Boolean(tokenA) && Boolean(tokenB), 'Test auth sessions generated successfully');

    // =================================================================
    // SECTION 1: DAILY TASKS RETRIEVAL FROM POSTGRESQL
    // =================================================================
    console.log('\n--- Section 1: Daily Tasks Retrieval ---');

    const reqTasksAuth = new NextRequest('http://localhost:3000/api/community/tasks', {
      headers: {
        authorization: `Bearer ${tokenA}`,
      },
    });
    const resTasksAuth = await tasksRoute.GET(reqTasksAuth);
    const dataTasksAuth = await resTasksAuth.json();

    assert(resTasksAuth.status === 200, 'GET /api/community/tasks returns HTTP 200 for authenticated user');
    assert(dataTasksAuth.success === true, 'Response payload success is true');
    assert(Array.isArray(dataTasksAuth.tasks), 'Returns tasks array');
    assert(dataTasksAuth.tasks.length === 4, `Returns exactly 4 active daily tasks (got ${dataTasksAuth.tasks.length})`);
    assert(dataTasksAuth.totalCount === 4, 'totalCount matches 4');
    assert(typeof dataTasksAuth.completedCount === 'number', 'completedCount is numeric');
    assert(typeof dataTasksAuth.completionRatio === 'number', 'completionRatio is numeric');
    assert(Boolean(dataTasksAuth.dateLabel), `dateLabel present (${dataTasksAuth.dateLabel})`);
    assert(Boolean(dataTasksAuth.serverTime), `serverTime present (${dataTasksAuth.serverTime})`);

    // Verify task attributes
    const taskIds = dataTasksAuth.tasks.map((t) => t.id);
    assert(taskIds.includes('go_live_60'), 'Includes go_live_60 task');
    assert(taskIds.includes('receive_gifts_10'), 'Includes receive_gifts_10 task');
    assert(taskIds.includes('welcome_viewers_5'), 'Includes welcome_viewers_5 task');
    assert(taskIds.includes('join_party_room'), 'Includes join_party_room task');

    const goLiveTask = dataTasksAuth.tasks.find((t) => t.id === 'go_live_60');
    assert(goLiveTask.targetProgress === 60, 'go_live_60 targetProgress is 60');
    assert(goLiveTask.rewardPoints === 150, 'go_live_60 rewardPoints is 150');
    assert(goLiveTask.currentProgress === 0, 'Initial currentProgress is 0');
    assert(goLiveTask.status === 'Not Started', 'Initial status is "Not Started"');
    assert(goLiveTask.isCompleted === false, 'Initial isCompleted is false');
    assert(goLiveTask.isRewardClaimed === false, 'Initial isRewardClaimed is false');

    // =================================================================
    // SECTION 2: UNAUTHENTICATED REQUESTS REJECTION
    // =================================================================
    console.log('\n--- Section 2: Unauthenticated Requests Rejection ---');

    const reqTasksUnauth = new NextRequest('http://localhost:3000/api/community/tasks');
    const resTasksUnauth = await tasksRoute.GET(reqTasksUnauth);
    assert(resTasksUnauth.status === 401, 'GET /api/community/tasks without token returns HTTP 401');

    const reqClaimUnauth = new NextRequest('http://localhost:3000/api/community/tasks/go_live_60/claim', {
      method: 'POST',
    });
    const resClaimUnauth = await taskClaimRoute.POST(reqClaimUnauth, {
      params: Promise.resolve({ taskId: 'go_live_60' }),
    });
    assert(resClaimUnauth.status === 401, 'POST /api/community/tasks/[taskId]/claim without token returns HTTP 401');

    const reqProgUnauth = new NextRequest('http://localhost:3000/api/community/tasks/go_live_60/progress', {
      method: 'POST',
      body: JSON.stringify({ increment: 10 }),
    });
    const resProgUnauth = await taskProgressRoute.POST(reqProgUnauth, {
      params: Promise.resolve({ taskId: 'go_live_60' }),
    });
    assert(resProgUnauth.status === 401, 'POST /api/community/tasks/[taskId]/progress without token returns HTTP 401');

    // =================================================================
    // SECTION 3: PROGRESS UPDATES & STATE TRANSITIONS
    // =================================================================
    console.log('\n--- Section 3: Progress Updates & State Transitions ---');

    // Partial increment (30 out of 60)
    const reqProg1 = new NextRequest('http://localhost:3000/api/community/tasks/go_live_60/progress', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenA}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ increment: 30 }),
    });
    const resProg1 = await taskProgressRoute.POST(reqProg1, {
      params: Promise.resolve({ taskId: 'go_live_60' }),
    });
    const dataProg1 = await resProg1.json();

    assert(resProg1.status === 200, 'POST task progress returns HTTP 200');
    assert(dataProg1.success === true, 'Task progress update succeeded');
    assert(dataProg1.task.currentProgress === 30, 'currentProgress incremented to 30');
    assert(dataProg1.task.status === 'In Progress', 'Status transitioned to "In Progress"');
    assert(dataProg1.task.isCompleted === false, 'isCompleted remains false');

    // Verify persistence in DB
    const dbProg1 = await query(
      `SELECT current_progress, status, is_completed FROM popolive.user_daily_task_progress
       WHERE user_id = $1::uuid AND task_id = 'go_live_60' AND task_date = CURRENT_DATE`,
      [testUserAId]
    );
    assert(dbProg1.length === 1 && dbProg1[0].current_progress === 30, 'PostgreSQL record persisted current_progress = 30');

    // Complete the task (another increment of 30)
    const reqProg2 = new NextRequest('http://localhost:3000/api/community/tasks/go_live_60/progress', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenA}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ increment: 30 }),
    });
    const resProg2 = await taskProgressRoute.POST(reqProg2, {
      params: Promise.resolve({ taskId: 'go_live_60' }),
    });
    const dataProg2 = await resProg2.json();

    assert(dataProg2.task.currentProgress === 60, 'currentProgress reached target 60');
    assert(dataProg2.task.status === 'Completed', 'Status transitioned to "Completed"');
    assert(dataProg2.task.isCompleted === true, 'isCompleted is now true');

    // Test server-side automatic trigger
    await triggerDailyTaskProgress(testUserAId, 'gift_received', 10);
    const dbProgGifts = await query(
      `SELECT current_progress, status, is_completed FROM popolive.user_daily_task_progress
       WHERE user_id = $1::uuid AND task_id = 'receive_gifts_10' AND task_date = CURRENT_DATE`,
      [testUserAId]
    );
    assert(dbProgGifts.length === 1 && dbProgGifts[0].is_completed === true, 'triggerDailyTaskProgress completed receive_gifts_10');

    // =================================================================
    // SECTION 4: INCOMPLETE TASK REWARD CLAIM REJECTION
    // =================================================================
    console.log('\n--- Section 4: Incomplete Task Reward Claim Rejection ---');

    // Task join_party_room is 0 / 1 (not completed)
    const reqClaimIncomplete = new NextRequest('http://localhost:3000/api/community/tasks/join_party_room/claim', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenA}`,
      },
    });
    const resClaimIncomplete = await taskClaimRoute.POST(reqClaimIncomplete, {
      params: Promise.resolve({ taskId: 'join_party_room' }),
    });
    const dataClaimIncomplete = await resClaimIncomplete.json();

    assert(resClaimIncomplete.status === 400, 'Attempt to claim incomplete task returns HTTP 400');
    assert(dataClaimIncomplete.success === false, 'Claim rejected with success: false');
    assert(dataClaimIncomplete.code === 'TASK_NOT_COMPLETED', 'Error code is TASK_NOT_COMPLETED');

    // =================================================================
    // SECTION 5: ATOMIC TASK REWARD CLAIM & FINANCIAL LEDGER
    // =================================================================
    console.log('\n--- Section 5: Atomic Task Reward Claim & Financial Ledger ---');

    const preWalletRes = await query(`SELECT diamond_points, total_received_points FROM popolive.user_wallets WHERE user_id = $1`, [testUserAId]);
    const preDiamondPoints = parseInt(preWalletRes[0].diamond_points, 10);

    const reqClaimValid = new NextRequest('http://localhost:3000/api/community/tasks/go_live_60/claim', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenA}`,
      },
    });
    const resClaimValid = await taskClaimRoute.POST(reqClaimValid, {
      params: Promise.resolve({ taskId: 'go_live_60' }),
    });
    const dataClaimValid = await resClaimValid.json();

    assert(resClaimValid.status === 200, 'Claim completed task returns HTTP 200');
    assert(dataClaimValid.success === true, 'Claim response has success: true');
    assert(dataClaimValid.taskId === 'go_live_60', 'Claim taskId is go_live_60');
    assert(dataClaimValid.rewardPoints === 150, 'Claim rewardPoints is exactly 150');
    assert(dataClaimValid.newDiamondPoints === preDiamondPoints + 150, `newDiamondPoints incremented by 150 (${preDiamondPoints} -> ${dataClaimValid.newDiamondPoints})`);
    assert(Boolean(dataClaimValid.transactionId), `Audit transactionId generated: ${dataClaimValid.transactionId}`);

    // Verify PostgreSQL user_daily_task_progress
    const postProgRes = await query(
      `SELECT is_reward_claimed, status, reward_points_credited, claimed_at
       FROM popolive.user_daily_task_progress
       WHERE user_id = $1::uuid AND task_id = 'go_live_60' AND task_date = CURRENT_DATE`,
      [testUserAId]
    );
    assert(postProgRes[0].is_reward_claimed === true, 'user_daily_task_progress.is_reward_claimed is true');
    assert(postProgRes[0].status === 'Claimed', 'user_daily_task_progress.status is "Claimed"');
    assert(postProgRes[0].reward_points_credited === 150, 'user_daily_task_progress.reward_points_credited is 150');
    assert(postProgRes[0].claimed_at !== null, 'user_daily_task_progress.claimed_at timestamp set');

    // Verify PostgreSQL user_wallets
    const postWalletRes = await query(`SELECT diamond_points, total_received_points FROM popolive.user_wallets WHERE user_id = $1`, [testUserAId]);
    assert(parseInt(postWalletRes[0].diamond_points, 10) === preDiamondPoints + 150, 'user_wallets.diamond_points updated in PostgreSQL');

    // Verify points_transactions audit ledger entry
    const ledgerRes = await query(
      `SELECT transaction_id, transaction_type, direction, points_amount, reference_id, status
       FROM popolive.points_transactions
       WHERE host_user_id = $1 AND reference_id = 'go_live_60'`,
      [testUserAId]
    );
    assert(ledgerRes.length === 1, 'Immutable points_transactions row created');
    assert(ledgerRes[0].transaction_type === 'task_reward', 'points_transactions.transaction_type is "task_reward"');
    assert(ledgerRes[0].direction === 'credit', 'points_transactions.direction is "credit"');
    assert(parseInt(ledgerRes[0].points_amount, 10) === 150, 'points_transactions.points_amount is 150');
    assert(ledgerRes[0].status === 'completed', 'points_transactions.status is "completed"');

    // =================================================================
    // SECTION 6: DOUBLE CLAIM REJECTION
    // =================================================================
    console.log('\n--- Section 6: Double Claim Rejection ---');

    const reqClaimDouble = new NextRequest('http://localhost:3000/api/community/tasks/go_live_60/claim', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenA}`,
      },
    });
    const resClaimDouble = await taskClaimRoute.POST(reqClaimDouble, {
      params: Promise.resolve({ taskId: 'go_live_60' }),
    });
    const dataClaimDouble = await resClaimDouble.json();

    assert(resClaimDouble.status === 400, 'Duplicate reward claim attempt returns HTTP 400');
    assert(dataClaimDouble.success === false, 'Duplicate claim rejected with success: false');
    assert(dataClaimDouble.code === 'REWARD_ALREADY_CLAIMED', 'Error code is REWARD_ALREADY_CLAIMED');

    // Verify wallet diamond points remained untouched
    const checkWalletRes = await query(`SELECT diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [testUserAId]);
    assert(parseInt(checkWalletRes[0].diamond_points, 10) === preDiamondPoints + 150, 'Wallet diamond points unchanged on double claim');

    // =================================================================
    // SECTION 7: CREATOR RANKINGS ENGINE
    // =================================================================
    console.log('\n--- Section 7: Creator Rankings Engine ---');

    // 7A: Category: host (Daily, Weekly, Monthly)
    const reqRankDaily = new NextRequest('http://localhost:3000/api/community/rankings?category=host&period=daily&page=1&limit=10');
    const resRankDaily = await rankingsRoute.GET(reqRankDaily);
    const dataRankDaily = await resRankDaily.json();

    assert(resRankDaily.status === 200, 'GET /api/community/rankings (host daily) returns HTTP 200');
    assert(dataRankDaily.success === true, 'Rankings response success: true');
    assert(dataRankDaily.category === 'host', 'category is "host"');
    assert(dataRankDaily.period === 'daily', 'period is "daily"');
    assert(Array.isArray(dataRankDaily.rankings), 'Returns rankings array');
    assert(dataRankDaily.rankings.length >= 3, `Returned at least 3 broadcasters (got ${dataRankDaily.rankings.length})`);

    // Verify descending order of diamonds / score
    const topHost = dataRankDaily.rankings[0];
    const secondHost = dataRankDaily.rankings[1];
    assert(topHost.score >= secondHost.score, 'Rankings ordered strictly descending by score');
    assert(topHost.rank === 1, 'Top host has rank = 1');
    assert(secondHost.rank === 2, 'Second host has rank = 2');
    assert(Boolean(topHost.hostNickname), `Top host has nickname (${topHost.hostNickname})`);
    assert(Boolean(topHost.countryFlag), `Top host has country flag (${topHost.countryFlag})`);
    assert(typeof topHost.level === 'number', 'Top host has numeric level');

    // Verify Podium structure
    assert(dataRankDaily.podium !== null, 'Podium is populated when >= 3 ranks exist');
    assert(dataRankDaily.podium.first.userId === topHost.userId, 'Podium first matches rank 1');
    assert(dataRankDaily.podium.second.userId === secondHost.userId, 'Podium second matches rank 2');

    // 7B: Period: weekly and monthly
    const reqRankWeekly = new NextRequest('http://localhost:3000/api/community/rankings?category=host&period=weekly');
    const resRankWeekly = await rankingsRoute.GET(reqRankWeekly);
    const dataRankWeekly = await resRankWeekly.json();
    assert(resRankWeekly.status === 200 && dataRankWeekly.period === 'weekly', 'Weekly period rankings valid');

    const reqRankMonthly = new NextRequest('http://localhost:3000/api/community/rankings?category=host&period=monthly');
    const resRankMonthly = await rankingsRoute.GET(reqRankMonthly);
    const dataRankMonthly = await resRankMonthly.json();
    assert(resRankMonthly.status === 200 && dataRankMonthly.period === 'monthly', 'Monthly period rankings valid');

    // 7C: Category: wealth
    const reqRankWealth = new NextRequest('http://localhost:3000/api/community/rankings?category=wealth&page=1&limit=5');
    const resRankWealth = await rankingsRoute.GET(reqRankWealth);
    const dataRankWealth = await resRankWealth.json();
    assert(resRankWealth.status === 200, 'GET /api/community/rankings (wealth) returns HTTP 200');
    assert(dataRankWealth.category === 'wealth', 'category is "wealth"');
    assert(Array.isArray(dataRankWealth.rankings), 'Returns wealth rankings array');
    if (dataRankWealth.rankings.length > 0) {
      assert(dataRankWealth.rankings[0].coinsSpent !== undefined, 'Wealth ranking entry contains coinsSpent');
    }

    // 7D: Category: popularity
    const reqRankPop = new NextRequest('http://localhost:3000/api/community/rankings?category=popularity&page=1&limit=5');
    const resRankPop = await rankingsRoute.GET(reqRankPop);
    const dataRankPop = await resRankPop.json();
    assert(resRankPop.status === 200, 'GET /api/community/rankings (popularity) returns HTTP 200');
    assert(dataRankPop.category === 'popularity', 'category is "popularity"');
    assert(Array.isArray(dataRankPop.rankings), 'Returns popularity rankings array');
    if (dataRankPop.rankings.length > 0) {
      assert(dataRankPop.rankings[0].popularityScore !== undefined, 'Popularity ranking entry contains popularityScore');
    }

    // 7E: Pagination support
    const reqPage1 = new NextRequest('http://localhost:3000/api/community/rankings?category=host&page=1&limit=2');
    const dataPage1 = await (await rankingsRoute.GET(reqPage1)).json();
    const reqPage2 = new NextRequest('http://localhost:3000/api/community/rankings?category=host&page=2&limit=2');
    const dataPage2 = await (await rankingsRoute.GET(reqPage2)).json();

    assert(dataPage1.rankings.length === 2, 'Page 1 limit 2 returns 2 items');
    assert(dataPage1.rankings[0].rank === 1 && dataPage1.rankings[1].rank === 2, 'Page 1 ranks are 1 and 2');
    if (dataPage2.rankings.length > 0) {
      assert(dataPage2.rankings[0].rank === 3, 'Page 2 starts at rank 3');
    }

    // =================================================================
    // SECTION 8: SERVICE HELPER METHODS VERIFICATION
    // =================================================================
    console.log('\n--- Section 8: Community API Service Helpers ---');

    const svcTasks = await getCommunityDailyTasks(testUserBId);
    assert(svcTasks.tasks.length === 4, 'getCommunityDailyTasks returns 4 tasks');

    const svcProg = await updateCommunityTaskProgress(testUserBId, 'welcome_viewers_5', { absoluteProgress: 5 });
    assert(svcProg.isCompleted === true, 'updateCommunityTaskProgress marked welcome_viewers_5 completed');

    const svcClaim = await claimCommunityTaskReward(testUserBId, 'welcome_viewers_5');
    assert(svcClaim.success === true && svcClaim.rewardPoints === 100, 'claimCommunityTaskReward credited 100 points');

    // =================================================================
    // CLEANUP
    // =================================================================
    console.log('\n>>> Cleanup: Cleaning test records...');
    await query(`DELETE FROM popolive.points_transactions WHERE host_user_id IN ($1, $2, $3)`, [testUserAId, testUserBId, testUserCId]);
    await query(`DELETE FROM popolive.user_daily_task_progress WHERE user_id IN ($1::uuid, $2::uuid, $3::uuid)`, [testUserAId, testUserBId, testUserCId]);
    await query(`DELETE FROM popolive.user_host_task_levels WHERE user_id IN ($1::uuid, $2::uuid, $3::uuid)`, [testUserAId, testUserBId, testUserCId]);
    await query(`DELETE FROM popolive.user_wallets WHERE user_id IN ($1, $2, $3)`, [testUserAId, testUserBId, testUserCId]);
    await query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2, $3)`, [testUserAId, testUserBId, testUserCId]);
    await query(`DELETE FROM popolive.users WHERE id IN ($1, $2, $3)`, [testUserAId, testUserBId, testUserCId]);

  } catch (error) {
    console.error('Test execution failed with error:', error);
    testsFailed++;
  }

  console.log('\n===============================================================');
  console.log(`TEST RESULTS: ${testsPassed} PASSED, ${testsFailed} FAILED`);
  console.log('===============================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests();
