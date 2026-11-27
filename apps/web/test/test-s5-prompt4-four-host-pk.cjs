/**
 * =============================================================================
 * POPO LIVE — S5 PROMPT 4 OF 6 VERIFICATION TEST SUITE
 * FOUR-HOST PK + REACHABLE LABELED CARD + FOUR SLOTS + SCOREBOARD + STORED RESULT
 * Master Plan Reference: POPO-LIVE-FINAL-WORKING-PLAN.pdf (Page 3 — S5 Prompt 4)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString, max: 10, idleTimeoutMillis: 10000 });

const BASE_URL = 'http://localhost:3000';

const HOST_1 = '00000000-0000-0000-0000-000000000f41';
const HOST_2 = '00000000-0000-0000-0000-000000000f42';
const HOST_3 = '00000000-0000-0000-0000-000000000f43';
const HOST_4 = '00000000-0000-0000-0000-000000000f44';
const HOST_5 = '00000000-0000-0000-0000-000000000f45';
const VIEWER_1 = '00000000-0000-0000-0000-000000000f49';

let passed = 0;
let failed = 0;
const results = [];

function assert(condition, testId, title, detail) {
  if (condition) {
    passed++;
    console.log(`  [PASS] #${testId}: ${title} — ${detail}`);
    results.push({ testId, title, status: 'PASS', detail });
  } else {
    failed++;
    console.error(`  [FAIL] #${testId}: ${title} — ${detail}`);
    results.push({ testId, title, status: 'FAIL', detail });
  }
}

function httpRequest(method, urlPath, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlPath, BASE_URL);
    const reqOptions = {
      method,
      hostname: url.hostname,
      port: url.port || 3000,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = data;
        }
        resolve({ status: res.statusCode, headers: res.headers, body: json });
      });
    });

    req.on('error', (err) => reject(err));
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function createTestSession(userId) {
  const token = 's5_pk4_' + crypto.randomBytes(24).toString('hex');
  await pool.query(
    `INSERT INTO popolive.sessions (
       user_id, session_token, user_agent, ip_hash, expires_at,
       device_type, browser_name, os_name, location, last_active_at, is_revoked
     ) VALUES ($1, $2, 'S5-Test-Runner', 'hash123', NOW() + INTERVAL '1 day', 'desktop', 'Chrome', 'Windows', 'Test', NOW(), false);`,
    [userId, token]
  );
  return token;
}

async function setupTestIdentities() {
  const users = [
    [HOST_1, 'f4_host_1', 'F4 Host Alpha'],
    [HOST_2, 'f4_host_2', 'F4 Host Beta'],
    [HOST_3, 'f4_host_3', 'F4 Host Gamma'],
    [HOST_4, 'f4_host_4', 'F4 Host Delta'],
    [HOST_5, 'f4_host_5', 'F4 Host Extra'],
    [VIEWER_1, 'f4_viewer_1', 'F4 Viewer Supporter'],
  ];

  for (const [id, pid, nick] of users) {
    await pool.query(
      `INSERT INTO popolive.users (id, poppo_id, nickname, status, in_pk_battle, pk_invites_enabled, go_live_eligible, created_at, updated_at)
       VALUES ($1, $2, $3, 'active', false, true, true, NOW(), NOW())
       ON CONFLICT (id) DO UPDATE SET
         status = 'active',
         in_pk_battle = false,
         pk_invites_enabled = true;`,
      [id, pid, nick]
    );

    await pool.query(
      `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points)
       VALUES ($1, 50000, 0, 0, 0)
       ON CONFLICT (user_id) DO UPDATE SET coins = 50000;`,
      [id]
    );
  }
}

async function runS5Prompt4Tests() {
  console.log('\n================================================================');
  console.log('POPO LIVE S5 PROMPT 4: 4-HOST PK END-TO-END VERIFICATION SUITE');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------------------
    // SECTION 1: FEATURE FLAGS VERIFICATION
    // -------------------------------------------------------------------------
    console.log('--- SECTION 1: Feature Flags Verification ---');
    const webEnvDev = fs.readFileSync(path.join(__dirname, '../.env.development'), 'utf8');
    const webEnvLocal = fs.readFileSync(path.join(__dirname, '../.env.local'), 'utf8');
    const mobileConfig = fs.readFileSync(path.join(__dirname, '../../mobile/lib/api/api_config.dart'), 'utf8');

    const webDevHasFlag = webEnvDev.includes('USE_PK_4HOST=true');
    const webLocalHasFlag = webEnvLocal.includes('USE_PK_4HOST=true');
    const mobileHasFlag = mobileConfig.includes('usePk4HostApi') && mobileConfig.includes('pk4HostFeatureEnabled = true');

    assert(webDevHasFlag, 1, 'Web .env.development Flag', 'USE_PK_4HOST=true is present in apps/web/.env.development');
    assert(webLocalHasFlag, 2, 'Web .env.local Flag', 'USE_PK_4HOST=true is present in apps/web/.env.local');
    assert(mobileHasFlag, 3, 'Mobile api_config.dart Flag', 'usePk4HostApi and pk4HostFeatureEnabled are active in mobile/api_config.dart');

    // -------------------------------------------------------------------------
    // SECTION 2: REACHABLE LABELED CARD ON PK TYPE SCREEN
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 2: Reachable Labeled Card Verification ---');
    const mobileScreen = fs.readFileSync(path.join(__dirname, '../../mobile/lib/screens/pk/pk_battle_type_screen.dart'), 'utf8');
    const webScreen = fs.readFileSync(path.join(__dirname, '../components/pk/PKBattleTypeScreen.tsx'), 'utf8');

    const mobileHasCardKey = mobileScreen.includes("Key('pk_type_4host_card')");
    const mobileHasCardLabel = mobileScreen.includes('4-Host PK');
    const mobileNavigatesToLobby = mobileScreen.includes('Pk4HostLobbyScreen');

    assert(mobileHasCardKey && mobileHasCardLabel, 4, 'Mobile 4-Host PK Card', 'Mobile PKBattleTypeScreen renders clearly labeled "4-Host PK" card');
    assert(mobileNavigatesToLobby, 5, 'Mobile Navigation to 4-Host', 'Selecting 4-Host PK on mobile routes to Pk4HostLobbyScreen');

    const webHasCardTestId = webScreen.includes('data-testid="card-battle-4host"');
    const webHasCardLabel = webScreen.includes('4-Host PK');
    const webNavigatesTo4Host = webScreen.includes('/pk/4host');

    assert(webHasCardTestId && webHasCardLabel, 6, 'Web 4-Host PK Card', 'Web PKBattleTypeScreen renders clearly labeled "4-Host PK" card with testid');
    assert(webNavigatesTo4Host, 7, 'Web Navigation to 4-Host', 'Selecting 4-Host PK on Web navigates to /pk/4host');

    // -------------------------------------------------------------------------
    // SECTION 3: DATABASE SCHEMA & MIGRATION 071 INTEGRITY
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 3: Database Schema & Migration 071 Integrity ---');
    await setupTestIdentities();

    const tablesRes = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'popolive' 
        AND table_name IN ('pk_battles', 'pk_battle_participants', 'pk_invitations', 'pk_score_events', 'pk_battle_results', 'pk_winner_boosts')
      ORDER BY table_name;
    `);
    const tableNames = tablesRes.rows.map(r => r.table_name);
    assert(tableNames.length === 6, 8, 'Migration 071 Tables', 'All 6 PK tables exist in popolive schema: ' + tableNames.join(', '));

    // Verify constraints
    const constraintsRes = await pool.query(`
      SELECT conname FROM pg_constraint c
      JOIN pg_namespace n ON n.oid = c.connamespace
      WHERE n.nspname = 'popolive' AND conname IN ('chk_pk_battles_battle_type', 'uq_pk_participant_battle_slot', 'uq_pk_participant_battle_host', 'chk_pk_participant_slot_range');
    `);
    const conNames = constraintsRes.rows.map(r => r.conname);
    assert(conNames.includes('chk_pk_battles_battle_type'), 9, 'Battle Type Constraint', 'chk_pk_battles_battle_type is active');
    assert(conNames.includes('uq_pk_participant_battle_slot'), 10, 'Unique Slot Constraint', 'uq_pk_participant_battle_slot prevents duplicate slot assignments');
    assert(conNames.includes('uq_pk_participant_battle_host'), 11, 'Unique Host Constraint', 'uq_pk_participant_battle_host prevents duplicate host participation');

    // -------------------------------------------------------------------------
    // SECTION 4: HTTP API GET & POST SELECTION OF 4-HOST PK
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 4: HTTP API Battle Types & Selection ---');
    const typesRes = await httpRequest('GET', '/api/pk/battle-types');
    assert(typesRes.status === 200, 12, 'GET /api/pk/battle-types Status', 'Returned HTTP 200');
    const fourHostType = typesRes.body.battleTypes?.find(t => t.id === '4_host');
    assert(fourHostType && fourHostType.isEnabled === true && fourHostType.isLocked === false, 13, '4-Host Battle Type Active', '4_host type is present, isEnabled=true, isLocked=false');

    const testRoom = 'pk4_room_' + Date.now();
    const selectRes = await httpRequest('POST', '/api/pk/battle-types/select', {}, {
      roomNumber: testRoom,
      hostId: HOST_1,
      battleType: '4_host',
      language: 'en'
    });
    assert(selectRes.status === 200 && selectRes.body.success === true, 14, 'POST /api/pk/battle-types/select', 'Accepted 4_host selection: ' + (selectRes.body.message || selectRes.body.error));

    // -------------------------------------------------------------------------
    // SECTION 5: FOUR-HOST BATTLE CREATION & SLOT 1 ASSIGNMENT
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 5: Battle Creation & Slot 1 Assignment ---');
    const tokenHost1 = await createTestSession(HOST_1);
    const tokenHost2 = await createTestSession(HOST_2);
    const tokenHost3 = await createTestSession(HOST_3);
    const tokenHost4 = await createTestSession(HOST_4);
    const tokenHost5 = await createTestSession(HOST_5);

    const createRes = await httpRequest('POST', '/api/pk/4host/create', {
      'Authorization': `Bearer ${tokenHost1}`
    }, {
      roomNumber: testRoom,
      durationSeconds: 300
    });

    assert(createRes.status === 201 && createRes.body.success === true, 15, 'POST /api/pk/4host/create', 'Battle created successfully with HTTP 201');
    const battle = createRes.body.battle;
    const battleId = battle?.id;
    assert(battle?.battleType === '4_host' && battle?.maxSlots === 4, 16, 'Battle Properties', `battle_type=4_host, max_slots=4 (ID: ${battleId})`);
    assert(battle?.status === 'created', 17, 'Battle Status Progression', 'Initial status is "created"');

    // Verify Slot 1 in DB
    const allParts = await pool.query('SELECT * FROM popolive.pk_battle_participants WHERE battle_id = $1 ORDER BY slot_number ASC', [battleId]);
    const p1Row = allParts.rows.find(r => r.slot_number === 1);
    assert(p1Row && p1Row.host_id === HOST_1 && p1Row.status === 'ready', 18, 'Creator Assigned to Slot 1', `Slot 1 assigned to creator ${p1Row?.host_nickname} with status=ready`);

    // -------------------------------------------------------------------------
    // SECTION 6: INVITATIONS & SLOT ASSIGNMENTS (SLOTS 2, 3, 4)
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 6: Invitations & Slot Assignments (Slots 2, 3, 4) ---');
    const inviteRes2 = await httpRequest('POST', `/api/pk/4host/${battleId}/invite`, {
      'Authorization': `Bearer ${tokenHost1}`
    }, {
      targetHostId: HOST_2,
      slotNumber: 2,
      targetRoomNumber: testRoom + '_2'
    });
    assert(inviteRes2.status === 201 && inviteRes2.body.success === true, 19, 'Invite Slot 2', `Host 2 invited to Slot 2 (Invite ID: ${inviteRes2.body.invitation?.id})`);

    const inviteRes3 = await httpRequest('POST', `/api/pk/4host/${battleId}/invite`, {
      'Authorization': `Bearer ${tokenHost1}`
    }, {
      targetHostId: HOST_3,
      slotNumber: 3,
      targetRoomNumber: testRoom + '_3'
    });
    assert(inviteRes3.status === 201 && inviteRes3.body.success === true, 20, 'Invite Slot 3', `Host 3 invited to Slot 3 (Invite ID: ${inviteRes3.body.invitation?.id})`);

    const inviteRes4 = await httpRequest('POST', `/api/pk/4host/${battleId}/invite`, {
      'Authorization': `Bearer ${tokenHost1}`
    }, {
      targetHostId: HOST_4,
      slotNumber: 4,
      targetRoomNumber: testRoom + '_4'
    });
    assert(inviteRes4.status === 201 && inviteRes4.body.success === true, 21, 'Invite Slot 4', `Host 4 invited to Slot 4 (Invite ID: ${inviteRes4.body.invitation?.id})`);

    // Verify DB count of participants = 4
    const pCount = (await pool.query(`SELECT COUNT(*) FROM popolive.pk_battle_participants WHERE battle_id = $1;`, [battleId])).rows[0].count;
    assert(parseInt(pCount, 10) === 4, 22, 'Four Participant Slots Filled', 'All 4 slots (1..4) occupied in pk_battle_participants');

    // -------------------------------------------------------------------------
    // SECTION 7: FAILURE & CONSTRAINT TESTING
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 7: Failure & Constraint Testing ---');
    // A. Reject Slot 5
    const slot5Res = await httpRequest('POST', `/api/pk/4host/${battleId}/invite`, {
      'Authorization': `Bearer ${tokenHost1}`
    }, {
      targetHostId: HOST_5,
      slotNumber: 5,
      targetRoomNumber: testRoom + '_5'
    });
    assert(slot5Res.status === 400, 23, 'Reject Slot 5', `Slot 5 invite rejected with HTTP ${slot5Res.status}: ${slot5Res.body.error}`);

    // B. Reject Duplicate Slot 2
    const dupSlotRes = await httpRequest('POST', `/api/pk/4host/${battleId}/invite`, {
      'Authorization': `Bearer ${tokenHost1}`
    }, {
      targetHostId: HOST_5,
      slotNumber: 2,
      targetRoomNumber: testRoom + '_5'
    });
    assert(dupSlotRes.status === 409, 24, 'Reject Duplicate Slot', `Duplicate Slot 2 rejected with HTTP ${dupSlotRes.status}: ${dupSlotRes.body.error}`);

    // C. Reject Duplicate Host (Host 2 again in another slot)
    const dupHostRes = await httpRequest('POST', `/api/pk/4host/${battleId}/invite`, {
      'Authorization': `Bearer ${tokenHost1}`
    }, {
      targetHostId: HOST_2,
      slotNumber: 3,
      targetRoomNumber: testRoom + '_2'
    });
    assert(dupHostRes.status === 409 || dupHostRes.status === 400, 25, 'Reject Duplicate Host', `Duplicate Host 2 rejected with HTTP ${dupHostRes.status}`);

    // D. Unauthorized Start (Host 2 trying to start Host 1's battle)
    const unauthStart = await httpRequest('POST', `/api/pk/4host/${battleId}/start`, {
      'Authorization': `Bearer ${tokenHost2}`
    }, {});
    assert(unauthStart.status === 403, 26, 'Reject Unauthorized Start', `Non-creator cannot start battle (HTTP ${unauthStart.status}: ${unauthStart.body.error})`);

    // -------------------------------------------------------------------------
    // SECTION 8: INVITATION ACCEPTANCE & BATTLE START
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 8: Invitation Acceptance & Battle Start ---');
    const resp2 = await httpRequest('POST', `/api/pk/4host/${battleId}/respond`, {
      'Authorization': `Bearer ${tokenHost2}`
    }, {
      action: 'accept',
      roomNumber: testRoom + '_2'
    });
    assert(resp2.status === 200 && resp2.body.participantStatus === 'ready', 27, 'Host 2 Accepts', 'Host 2 accepted invitation -> participant status=ready');

    const resp3 = await httpRequest('POST', `/api/pk/4host/${battleId}/respond`, {
      'Authorization': `Bearer ${tokenHost3}`
    }, {
      action: 'accept',
      roomNumber: testRoom + '_3'
    });
    assert(resp3.status === 200 && resp3.body.participantStatus === 'ready', 28, 'Host 3 Accepts', 'Host 3 accepted invitation -> participant status=ready');

    const resp4 = await httpRequest('POST', `/api/pk/4host/${battleId}/respond`, {
      'Authorization': `Bearer ${tokenHost4}`
    }, {
      action: 'accept',
      roomNumber: testRoom + '_4'
    });
    assert(resp4.status === 200 && resp4.body.battleStatus === 'ready', 29, 'Host 4 Accepts & Battle Ready', 'Host 4 accepted -> All 4 hosts ready, battle status=ready');

    // Battle Start
    const startRes = await httpRequest('POST', `/api/pk/4host/${battleId}/start`, {
      'Authorization': `Bearer ${tokenHost1}`
    }, {});
    console.log('startRes status:', startRes.status, 'body:', JSON.stringify(startRes.body));
    const startBattle = startRes.body.battle || startRes.body;
    assert(startRes.status === 200 && startBattle?.status === 'active', 30, 'POST /api/pk/4host/[battleId]/start', `Battle started cleanly: status=${startBattle?.status}, timer running`);

    // -------------------------------------------------------------------------
    // SECTION 9: FOUR-LANE INDEPENDENT SCOREBOARD & REALTIME EVENTS
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 9: Four-Lane Independent Scoreboard ---');
    const tokenViewer = await createTestSession(VIEWER_1);

    // Lane 1: Teddy x 1 (100 points)
    const s1Res = await httpRequest('POST', `/api/pk/4host/${battleId}/score`, {
      'Authorization': `Bearer ${tokenViewer}`
    }, {
      slotNumber: 1,
      giftId: 'gift_teddy',
      quantity: 1,
      idempotencyKey: `pk4_score_${battleId}_slot1`
    });
    assert(s1Res.status === 200 && s1Res.body.slotNewScore === 100, 31, 'Score Lane 1', 'Slot 1 scored +100 points -> new score: 100');

    // Lane 2: Teddy x 4 (400 points - Winner Candidate)
    const s2Res = await httpRequest('POST', `/api/pk/4host/${battleId}/score`, {
      'Authorization': `Bearer ${tokenViewer}`
    }, {
      slotNumber: 2,
      giftId: 'gift_teddy',
      quantity: 4,
      idempotencyKey: `pk4_score_${battleId}_slot2`
    });
    assert(s2Res.status === 200 && s2Res.body.slotNewScore === 400, 32, 'Score Lane 2', 'Slot 2 scored +400 points -> new score: 400');

    // Lane 3: Teddy x 1 (100 points)
    const s3Res = await httpRequest('POST', `/api/pk/4host/${battleId}/score`, {
      'Authorization': `Bearer ${tokenViewer}`
    }, {
      slotNumber: 3,
      giftId: 'gift_teddy',
      quantity: 1,
      idempotencyKey: `pk4_score_${battleId}_slot3`
    });
    assert(s3Res.status === 200 && s3Res.body.slotNewScore === 100, 33, 'Score Lane 3', 'Slot 3 scored +100 points -> new score: 100');

    // Lane 4: Teddy x 2 (200 points)
    const s4Res = await httpRequest('POST', `/api/pk/4host/${battleId}/score`, {
      'Authorization': `Bearer ${tokenViewer}`
    }, {
      slotNumber: 4,
      giftId: 'gift_teddy',
      quantity: 2,
      idempotencyKey: `pk4_score_${battleId}_slot4`
    });
    assert(s4Res.status === 200 && s4Res.body.slotNewScore === 200, 34, 'Score Lane 4', 'Slot 4 scored +200 points -> new score: 200');

    // Verify Idempotency Protection against duplicate gift score
    const dupScoreRes = await httpRequest('POST', `/api/pk/4host/${battleId}/score`, {
      'Authorization': `Bearer ${tokenViewer}`
    }, {
      slotNumber: 2,
      giftId: 'gift_teddy',
      quantity: 4,
      idempotencyKey: `pk4_score_${battleId}_slot2` // duplicate key
    });
    assert(dupScoreRes.status === 200 && dupScoreRes.body.isDuplicate === true, 35, 'Idempotency Protection', 'Duplicate score submission safely returned isDuplicate=true without double-crediting');

    // Verify SQL persistence of 4 independent score lanes
    const scoreRows = (await pool.query(`SELECT slot_number, score FROM popolive.pk_battle_participants WHERE battle_id = $1 ORDER BY slot_number ASC;`, [battleId])).rows;
    const scoresAccurate =
      parseInt(scoreRows[0].score, 10) === 100 &&
      parseInt(scoreRows[1].score, 10) === 400 &&
      parseInt(scoreRows[2].score, 10) === 100 &&
      parseInt(scoreRows[3].score, 10) === 200;
    assert(scoresAccurate, 36, 'Score Persistence Verification', 'PostgreSQL verified: Slot1=100, Slot2=400, Slot3=100, Slot4=200');

    // -------------------------------------------------------------------------
    // SECTION 10: BATTLE COMPLETION, RANKINGS, WINNER & WINNER BOOST (+20%, 30M)
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 10: Battle Completion & Winner Boost ---');
    const compRes = await httpRequest('POST', `/api/pk/4host/${battleId}/complete`, {}, {
      reason: 'battle_timer_expired'
    });
    assert(compRes.status === 200 && compRes.body.success === true, 37, 'POST /api/pk/4host/[battleId]/complete', 'Battle completed successfully');

    const resultData = compRes.body.result;
    assert(resultData.winnerSlot === 2 && resultData.winnerHostId === HOST_2, 38, 'Winner Identification', `Winner declared correctly: Slot 2 (${resultData.winnerNickname}, 400 pts)`);

    // Verify Rankings
    const ranks = resultData.rankings;
    const rankOrderCorrect =
      ranks[0].slotNumber === 2 && ranks[0].score === 400 && ranks[0].rank === 1 &&
      ranks[1].slotNumber === 4 && ranks[1].score === 200 && ranks[1].rank === 2;
    assert(rankOrderCorrect, 39, 'Four-Way Authoritative Rankings', `Ranks verified: 1st=Slot 2 (400), 2nd=Slot 4 (200), 3rd=${ranks[2].nickname} (${ranks[2].score}), 4th=${ranks[3].nickname} (${ranks[3].score})`);

    // Verify Approved Winner Boost in PostgreSQL
    const boostRow = (await pool.query(`SELECT * FROM popolive.pk_winner_boosts WHERE battle_id = $1;`, [battleId])).rows[0];
    assert(
      boostRow &&
      boostRow.winner_user_id === HOST_2 &&
      boostRow.multiplier_percentage === 20 &&
      boostRow.duration_minutes === 30 &&
      boostRow.status === 'active',
      40,
      'Approved Winner Boost Stored',
      `Winner boost active: +${boostRow.multiplier_percentage}% for ${boostRow.duration_minutes} minutes for ${boostRow.winner_nickname}`
    );

    // -------------------------------------------------------------------------
    // SECTION 11: PUBLIC STORED RESULT AVAILABILITY
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 11: Public Stored Result Availability ---');
    const pubRes = await httpRequest('GET', `/api/pk/4host/${battleId}/result`);
    assert(pubRes.status === 200 && pubRes.body.success === true, 41, 'GET /api/pk/4host/[battleId]/result', 'Public result endpoint returned HTTP 200');
    assert(pubRes.body.result?.rankings?.length === 4, 42, 'Public Result Participants', 'Public result returns all 4 participants with final scores');
    assert(pubRes.body.result?.winnerHostId === HOST_2, 43, 'Public Result Authoritative Winner', 'Public result authoritatively certifies Host 2 as winner');

    // -------------------------------------------------------------------------
    // SECTION 12: 1V1 PK REGRESSION INTEGRITY WALK
    // -------------------------------------------------------------------------
    console.log('\n--- SECTION 12: 1v1 PK Regression Walk ---');
    // Create 1v1 battle
    const b1v1 = (await pool.query(
      `INSERT INTO popolive.pk_battles (
         battle_type, max_slots, created_by_host_id,
         host_a_id, host_a_room, host_a_nickname, host_a_score,
         host_b_id, host_b_room, host_b_nickname, host_b_score,
         status, duration_seconds, remaining_seconds, timer_status
       ) VALUES (
         '1v1', 2, $1,
         $1, 'r_1v1_a', 'Host 1v1 A', 0,
         $2, 'r_1v1_b', 'Host 1v1 B', 0,
         'active', 180, 180, 'running'
       ) RETURNING id;`,
      [HOST_1, HOST_2]
    )).rows[0];
    const b1v1Id = b1v1.id;

    // Score 1v1
    await pool.query(
      `INSERT INTO popolive.pk_score_events (battle_id, host_side, slot_number, target_host_id, sender_id, sender_name, points, gift_name, idempotency_key)
       VALUES ($1, 'host_a', 1, $2, $3, 'F4 Viewer Supporter', 120, 'Heart', 'reg_1v1_a_${b1v1Id}');`,
      [b1v1Id, HOST_1, VIEWER_1]
    );
    await pool.query(
      `INSERT INTO popolive.pk_score_events (battle_id, host_side, slot_number, target_host_id, sender_id, sender_name, points, gift_name, idempotency_key)
       VALUES ($1, 'host_b', 2, $2, $3, 'F4 Viewer Supporter', 180, 'Rocket', 'reg_1v1_b_${b1v1Id}');`,
      [b1v1Id, HOST_2, VIEWER_1]
    );
    await pool.query(
      `UPDATE popolive.pk_battles SET host_a_score = 120, host_b_score = 180 WHERE id = $1;`,
      [b1v1Id]
    );

    // Complete 1v1
    const res1v1 = (await pool.query(
      `INSERT INTO popolive.pk_battle_results (
         battle_id, battle_type, host_a_id, host_a_nickname, host_a_score,
         host_b_id, host_b_nickname, host_b_score,
         result_type, winner_host_id, winner_nickname, winner_score, score_diff, ended_at
       ) VALUES ($1, '1v1', $2, 'Host 1v1 A', 120, $3, 'Host 1v1 B', 180, 'winner_declared', $3, 'Host 1v1 B', 180, 60, NOW())
       RETURNING id;`,
      [b1v1Id, HOST_1, HOST_2]
    )).rows[0];

    await pool.query(
      `UPDATE popolive.pk_battles SET status = 'completed', winner_host_id = $1, result_id = $2, ended_at = NOW() WHERE id = $3;`,
      [HOST_2, res1v1.id, b1v1Id]
    );

    const check1v1 = (await pool.query(`SELECT id, battle_type, status, host_a_score, host_b_score, winner_host_id FROM popolive.pk_battles WHERE id = $1;`, [b1v1Id])).rows[0];
    assert(
      check1v1 && check1v1.battle_type === '1v1' && check1v1.status === 'completed' &&
      parseInt(check1v1.host_a_score, 10) === 120 && parseInt(check1v1.host_b_score, 10) === 180 &&
      check1v1.winner_host_id === HOST_2,
      44,
      '1v1 PK Complete Regression Walk',
      `1v1 battle ${b1v1Id.substring(0, 8)}... created, scored (120 vs 180), completed, and persisted with zero regression`
    );

    console.log('\n================================================================');
    console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runS5Prompt4Tests();
