const path = require('path');
// Set env before loading modules
process.env.DATABASE_URL = 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';
process.env.USE_PK_4HOST = 'true';

// We can load pkFourHost via TS or write a direct test
const { Pool } = require('../apps/web/node_modules/pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function runDirectTest() {
  const client = await pool.connect();
  try {
    await client.query('SET search_path TO popolive, public;');
    await client.query('BEGIN;');

    const creatorHostId = '00000000-0000-0000-0000-000000000f41';
    const roomNumber = 'test_room_' + Date.now();

    const battleRes = await client.query(
      `INSERT INTO popolive.pk_battles (
         battle_type, max_slots, created_by_host_id,
         host_a_id, host_a_room, host_a_nickname, host_a_avatar, host_a_score,
         match_method, status, duration_seconds, remaining_seconds, timer_status
       ) VALUES (
         '4_host', 4, $1,
         $1, $2, 'F4 Host Alpha', NULL, 0,
         'invite', 'created', 300, 300, 'paused'
       ) RETURNING *;`,
      [creatorHostId, roomNumber]
    );
    const battle = battleRes.rows[0];
    console.log('Battle row inserted:', battle.id);

    const partRes = await client.query(
      `INSERT INTO popolive.pk_battle_participants (
         battle_id, slot_number, host_id, live_room_id, room_number,
         host_nickname, host_avatar, status, score, joined_at, ready_at
       ) VALUES ($1, 1, $2, NULL, $3, 'F4 Host Alpha', NULL, 'ready', 0, NOW(), NOW())
       RETURNING *;`,
      [battle.id, creatorHostId, roomNumber]
    );
    console.log('Participant row inserted:', partRes.rows[0].id);

    // Emit event
    await client.query(
      `INSERT INTO popolive.wallet_realtime_events (user_id, event_type, payload)
       VALUES ($1, $2, $3::jsonb);`,
      [creatorHostId, 'ws:pk_4host_created', JSON.stringify({ battleId: battle.id, emittedAt: new Date().toISOString() })]
    );
    console.log('Realtime event inserted');

    await client.query('COMMIT;');
    console.log('COMMIT SUCCESSFUL!');

    const check = await pool.query('SELECT * FROM popolive.pk_battles WHERE id = $1;', [battle.id]);
    console.log('Battle verified in DB:', check.rows.length);
  } catch (err) {
    console.error('Error in transaction:', err);
    await client.query('ROLLBACK;');
  } finally {
    client.release();
    await pool.end();
  }
}

runDirectTest();
