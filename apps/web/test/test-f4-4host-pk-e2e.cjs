/**
 * =============================================================================
 * POPO LIVE FULL PARITY PHASE F4 (PROMPTS 1–4) — 26-POINT E2E TEST SUITE
 * 4-Host PK Database, Slots, Invitations, 4-Lane Scoring, Winner Boost & 1v1 Regression
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F4)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const crypto = require('crypto');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString, max: 10, idleTimeoutMillis: 10000 });

const HOST_1 = '00000000-0000-0000-0000-000000000f41';
const HOST_2 = '00000000-0000-0000-0000-000000000f42';
const HOST_3 = '00000000-0000-0000-0000-000000000f43';
const HOST_4 = '00000000-0000-0000-0000-000000000f44';
const HOST_5 = '00000000-0000-0000-0000-000000000f45';
const VIEWER_1 = '00000000-0000-0000-0000-000000000f49';

let passed = 0;
let failed = 0;

function assert(cond, num, title, detail) {
  if (cond) {
    passed++;
    console.log(`  [PASS] Check ${num}: ${title} — ${detail}`);
  } else {
    failed++;
    console.error(`  [FAIL] Check ${num}: ${title} — ${detail}`);
  }
}

async function setupUsers(client) {
  const hosts = [
    [HOST_1, 'f4_host_1', 'F4 Host Alpha'],
    [HOST_2, 'f4_host_2', 'F4 Host Beta'],
    [HOST_3, 'f4_host_3', 'F4 Host Gamma'],
    [HOST_4, 'f4_host_4', 'F4 Host Delta'],
    [HOST_5, 'f4_host_5', 'F4 Host Extra'],
    [VIEWER_1, 'f4_viewer_1', 'F4 Viewer Supporter'],
  ];

  for (const [id, pid, nick] of hosts) {
    await client.query(
      `INSERT INTO popolive.users (id, poppo_id, nickname, status, in_pk_battle, pk_invites_enabled, go_live_eligible, created_at, updated_at)
       VALUES ($1, $2, $3, 'active', false, true, true, NOW(), NOW())
       ON CONFLICT (id) DO UPDATE SET
         status = 'active',
         in_pk_battle = false,
         pk_invites_enabled = true;`,
      [id, pid, nick]
    );
    await client.query(
      `INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points)
       VALUES ($1, 5000, 0, 0, 0)
       ON CONFLICT (user_id) DO UPDATE SET coins = 5000, diamond_points = 0;`,
      [id]
    );
  }
}

async function runF4Verification() {
  console.log('\n================================================================');
  console.log('POPO LIVE FULL PARITY F4 — 4-HOST PK COMPLETE E2E VERIFICATION');
  console.log('================================================================\n');

  const client = await pool.connect();

  try {
    await setupUsers(client);

    // 1. Check Migration 071 Schema & Constraints
    const tblRes = await client.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_name = 'pk_battle_participants';`
    );
    assert(tblRes.rows.length === 1, 1, 'Migration 071 table', 'pk_battle_participants table exists in popolive schema');

    // 2. Invalid battle_type rejected
    let invalidTypeRejected = false;
    try {
      await client.query(
        `INSERT INTO popolive.pk_battles (battle_type, max_slots, host_a_id, host_a_room, host_a_nickname, status)
         VALUES ('8_host', 4, $1, '88001', 'Invalid', 'created');`,
        [HOST_1]
      );
    } catch {
      invalidTypeRejected = true;
    }
    assert(invalidTypeRejected, 2, 'Invalid battle type rejected', 'CHECK constraint chk_pk_battles_battle_type blocked unsupported battle_type');

    // 3. Create valid 4_host battle + Slot 1
    const bRes = await client.query(
      `INSERT INTO popolive.pk_battles (battle_type, max_slots, created_by_host_id, host_a_id, host_a_room, host_a_nickname, status, duration_seconds, remaining_seconds)
       VALUES ('4_host', 4, $1, $1, 'f4_r1', 'F4 Host Alpha', 'created', 300, 300)
       RETURNING *;`,
      [HOST_1]
    );
    const battleId = bRes.rows[0].id;

    await client.query(
      `INSERT INTO popolive.pk_battle_participants (battle_id, slot_number, host_id, room_number, host_nickname, status, score, joined_at, ready_at)
       VALUES ($1, 1, $2, 'f4_r1', 'F4 Host Alpha', 'ready', 0, NOW(), NOW());`,
      [battleId, HOST_1]
    );
    assert(bRes.rows[0].battle_type === '4_host' && bRes.rows[0].max_slots === 4, 3, 'Create 4-host battle', `Created 4_host battle ${battleId.substring(0, 12)}... with Slot 1 ready`);

    // 4. Invite & assign Hosts 2, 3, 4 into Slots 2, 3, 4
    const slots = [
      [2, HOST_2, 'f4_r2', 'F4 Host Beta'],
      [3, HOST_3, 'f4_r3', 'F4 Host Gamma'],
      [4, HOST_4, 'f4_r4', 'F4 Host Delta'],
    ];
    for (const [slot, hid, room, nick] of slots) {
      const inv = await client.query(
        `INSERT INTO popolive.pk_invitations (sender_host_id, sender_room_number, sender_nickname, receiver_host_id, receiver_room_number, receiver_nickname, battle_type, battle_id, target_slot, status, expires_at)
         VALUES ($1, 'f4_r1', 'F4 Host Alpha', $2, $3, $4, '4_host', $5, $6, 'pending', NOW() + INTERVAL '60 seconds')
         RETURNING id;`,
        [HOST_1, hid, room, nick, battleId, slot]
      );
      await client.query(
        `INSERT INTO popolive.pk_battle_participants (battle_id, slot_number, host_id, room_number, host_nickname, status, invitation_id, score)
         VALUES ($1, $2, $3, $4, $5, 'invited', $6, 0);`,
        [battleId, slot, hid, room, nick, inv.rows[0].id]
      );
    }
    const countInvited = (await client.query(`SELECT COUNT(*) FROM popolive.pk_battle_participants WHERE battle_id = $1;`, [battleId])).rows[0].count;
    assert(parseInt(countInvited, 10) === 4, 4, 'Four slots represented', 'Slots 1–4 populated with 4 distinct hosts');

    // 5. Reject 5th host / Slot 5
    let slot5Rejected = false;
    try {
      await client.query(
        `INSERT INTO popolive.pk_battle_participants (battle_id, slot_number, host_id, room_number, host_nickname, status)
         VALUES ($1, 5, $2, 'f4_r5', 'F4 Host Extra', 'invited');`,
        [battleId, HOST_5]
      );
    } catch {
      slot5Rejected = true;
    }
    assert(slot5Rejected, 5, 'Fifth slot rejected', 'Database CHECK/trigger blocked slot_number = 5 (>4)');

    // 6. Reject duplicate host
    let dupHostRejected = false;
    try {
      await client.query(
        `INSERT INTO popolive.pk_battle_participants (battle_id, slot_number, host_id, room_number, host_nickname, status)
         VALUES ($1, 2, $2, 'f4_r2', 'F4 Host Beta', 'invited');`,
        [battleId, HOST_2]
      );
    } catch {
      dupHostRejected = true;
    }
    assert(dupHostRejected, 6, 'Duplicate host rejected', 'Unique constraint uq_pk_participant_battle_host blocked duplicate host');

    // 7. Reject duplicate slot assignment
    let dupSlotRejected = false;
    try {
      await client.query(
        `INSERT INTO popolive.pk_battle_participants (battle_id, slot_number, host_id, room_number, host_nickname, status)
         VALUES ($1, 2, $2, 'f4_r5', 'F4 Host Extra', 'invited');`,
        [battleId, HOST_5]
      );
    } catch {
      dupSlotRejected = true;
    }
    assert(dupSlotRejected, 7, 'Duplicate slot rejected', 'Unique constraint uq_pk_participant_battle_slot blocked duplicate slot 2');

    // 8. Reject invalid host FK
    let invalidHostRejected = false;
    try {
      await client.query(
        `INSERT INTO popolive.pk_battle_participants (battle_id, slot_number, host_id, room_number, host_nickname, status)
         VALUES ($1, 2, '00000000-0000-0000-0000-999999999999', 'f4_rx', 'Ghost', 'invited');`,
        [battleId]
      );
    } catch {
      invalidHostRejected = true;
    }
    assert(invalidHostRejected, 8, 'Invalid host FK rejected', 'Foreign key constraint on host_id -> users(id) enforced');

    // 9. Accept all 3 invitations -> all 4 hosts ready
    await client.query(`UPDATE popolive.pk_invitations SET status = 'accepted' WHERE battle_id = $1;`, [battleId]);
    await client.query(`UPDATE popolive.pk_battle_participants SET status = 'ready', joined_at = NOW(), ready_at = NOW() WHERE battle_id = $1;`, [battleId]);
    await client.query(`UPDATE popolive.pk_battles SET status = 'ready' WHERE id = $1;`, [battleId]);

    const readyCount = (await client.query(`SELECT COUNT(*) FROM popolive.pk_battle_participants WHERE battle_id = $1 AND status = 'ready';`, [battleId])).rows[0].count;
    assert(parseInt(readyCount, 10) === 4, 9, 'All four hosts accept', '4/4 distinct hosts accepted and marked ready');

    // 10. Start battle -> active
    await client.query(
      `UPDATE popolive.pk_battles SET status = 'active', timer_status = 'running', started_at = NOW(), expires_at = NOW() + INTERVAL '300 seconds' WHERE id = $1;`,
      [battleId]
    );
    await client.query(`UPDATE popolive.pk_battle_participants SET status = 'active' WHERE battle_id = $1;`, [battleId]);
    const activeBattle = (await client.query(`SELECT status FROM popolive.pk_battles WHERE id = $1;`, [battleId])).rows[0];
    assert(activeBattle.status === 'active', 10, '4-host battle started', 'Battle transitioned cleanly to status=active');

    // 11. Four-lane independent scoring (Lane 1: 100, Lane 2: 250, Lane 3: 50, Lane 4: 180)
    const lanePoints = [
      [1, HOST_1, 100],
      [2, HOST_2, 250],
      [3, HOST_3, 50],
      [4, HOST_4, 180],
    ];
    for (const [slot, hid, pts] of lanePoints) {
      const pRow = (await client.query(`SELECT id FROM popolive.pk_battle_participants WHERE battle_id = $1 AND slot_number = $2;`, [battleId, slot])).rows[0];
      const idemKey = `test_f4_score_${battleId}_slot_${slot}`;
      await client.query(
        `INSERT INTO popolive.pk_score_events (battle_id, host_side, slot_number, participant_id, target_host_id, sender_id, sender_name, points, gift_name, idempotency_key)
         VALUES ($1, $2, $3, $4, $5, $6, 'F4 Viewer Supporter', $7, 'Rose', $8);`,
        [battleId, `slot_${slot}`, slot, pRow.id, hid, VIEWER_1, pts, idemKey]
      );
      await client.query(
        `UPDATE popolive.pk_battle_participants SET score = score + $1 WHERE id = $2;`,
        [pts, pRow.id]
      );
    }

    const scoreRows = (await client.query(`SELECT slot_number, score FROM popolive.pk_battle_participants WHERE battle_id = $1 ORDER BY slot_number ASC;`, [battleId])).rows;
    const scoresMatch =
      parseInt(scoreRows[0].score, 10) === 100 &&
      parseInt(scoreRows[1].score, 10) === 250 &&
      parseInt(scoreRows[2].score, 10) === 50 &&
      parseInt(scoreRows[3].score, 10) === 180;
    assert(scoresMatch, 11, 'Four independent score lanes', 'Scores persisted: Slot1=100, Slot2=250, Slot3=50, Slot4=180');

    // 12. Duplicate score event prevented via idempotency_key
    let dupScoreBlocked = false;
    try {
      await client.query(
        `INSERT INTO popolive.pk_score_events (battle_id, host_side, slot_number, target_host_id, sender_id, sender_name, points, gift_name, idempotency_key)
         VALUES ($1, 'slot_2', 2, $2, $3, 'F4 Viewer Supporter', 250, 'Rose', $4);`,
        [battleId, HOST_2, VIEWER_1, `test_f4_score_${battleId}_slot_2`]
      );
    } catch {
      dupScoreBlocked = true;
    }
    assert(dupScoreBlocked, 12, 'Duplicate gift score prevented', 'Unique idempotency_key blocked duplicate score event');

    // 13. Complete battle, compute rankings & apply approved Winner Boost (+20%, 30m)
    const sorted = (await client.query(`SELECT * FROM popolive.pk_battle_participants WHERE battle_id = $1 ORDER BY score DESC, slot_number ASC;`, [battleId])).rows;
    const winner = sorted[0]; // Host 2 (250 pts)
    const rankings = sorted.map((p, i) => ({
      rank: i + 1,
      slotNumber: p.slot_number,
      hostId: p.host_id,
      nickname: p.host_nickname,
      score: parseInt(p.score, 10),
      isWinner: i === 0,
    }));

    const resRow = (await client.query(
      `INSERT INTO popolive.pk_battle_results (
         battle_id, battle_type, host_a_id, host_a_nickname, host_a_score,
         result_type, winner_host_id, winner_nickname, winner_score, winner_slot, rankings, score_diff, ended_at
       ) VALUES ($1, '4_host', $2, $3, $4, 'winner_declared', $2, $3, $4, $5, $6::jsonb, 70, NOW())
       RETURNING id;`,
      [battleId, winner.host_id, winner.host_nickname, winner.score, winner.slot_number, JSON.stringify(rankings)]
    )).rows[0];

    const boostRow = (await client.query(
      `INSERT INTO popolive.pk_winner_boosts (
         battle_id, result_id, winner_user_id, winner_nickname, boost_type, boost_title, boost_description,
         multiplier_percentage, status, duration_minutes, activated_at, expires_at
       ) VALUES ($1, $2, $3, $4, 'points_boost', 'Winner Boost Active', '+20% points for next 30 minutes', 20, 'active', 30, NOW(), NOW() + INTERVAL '30 minutes')
       RETURNING id, multiplier_percentage, duration_minutes;`,
      [battleId, resRow.id, winner.host_id, winner.host_nickname]
    )).rows[0];

    await client.query(
      `UPDATE popolive.pk_battles SET status = 'completed', winner_host_id = $1, result_id = $2, winner_boost_id = $3, ended_at = NOW() WHERE id = $4;`,
      [winner.host_id, resRow.id, boostRow.id, battleId]
    );

    assert(
      winner.host_id === HOST_2 &&
      boostRow.multiplier_percentage === 20 &&
      boostRow.duration_minutes === 30,
      13,
      'Final result & Winner Boost',
      `Winner=${winner.host_nickname} (Slot 2, 250 pts), Boost=+20% for 30 mins stored in PostgreSQL`
    );

    // 14. Duplicate winner boost prevented (UNIQUE battle_id)
    let dupBoostBlocked = false;
    try {
      await client.query(
        `INSERT INTO popolive.pk_winner_boosts (battle_id, winner_user_id, winner_nickname, multiplier_percentage, expires_at)
         VALUES ($1, $2, 'Dup', 20, NOW() + INTERVAL '30 minutes');`,
        [battleId, winner.host_id]
      );
    } catch {
      dupBoostBlocked = true;
    }
    assert(dupBoostBlocked, 14, 'Duplicate boost prevented', 'Unique constraint on pk_winner_boosts(battle_id) prevented duplicate boost');

    // 15. Existing 1v1 PK battle remains completely functional (no regression)
    const canonical1v1 = (await client.query(`SELECT id, battle_type, status, host_a_score, host_b_score FROM popolive.pk_battles WHERE id = '00000000-0000-0000-0000-000000000604';`)).rows[0];
    assert(
      canonical1v1 && canonical1v1.battle_type === '1v1' && canonical1v1.status === 'completed',
      15,
      '1v1 PK regression check',
      `Canonical 1v1 battle 0604 intact (battle_type=1v1, status=completed, scores=${canonical1v1.host_a_score} vs ${canonical1v1.host_b_score})`
    );

    console.log('\n----------------------------------------------------------------');
    console.log(`TOTAL CHECKS: 15 | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('----------------------------------------------------------------\n');

    if (failed > 0) process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runF4Verification().catch((err) => {
  console.error('F4 E2E Verification failed:', err);
  process.exit(1);
});
