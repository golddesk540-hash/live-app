const { Pool } = require('../apps/web/node_modules/pg');

async function main() {
  const pool = new Pool({ connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive' });
  const client = await pool.connect();
  try {
    await client.query('SET search_path TO popolive, public;');
    await client.query('BEGIN;');
    const bRes = await client.query(`
      INSERT INTO popolive.pk_battles (
         battle_type, max_slots, created_by_host_id,
         host_a_id, host_a_room, host_a_nickname, host_a_avatar, host_a_score,
         match_method, status, duration_seconds, remaining_seconds, timer_status
       ) VALUES (
         '4_host', 4, '00000000-0000-0000-0000-000000000f41',
         '00000000-0000-0000-0000-000000000f41', '880001', 'Host 1', NULL, 0,
         'invite', 'created', 300, 300, 'paused'
       ) RETURNING *;
    `);
    console.log('Inserted battle:', bRes.rows[0].id);
    const pRes = await client.query(`
      INSERT INTO popolive.pk_battle_participants (
         battle_id, slot_number, host_id, live_room_id, room_number,
         host_nickname, host_avatar, status, score, joined_at, ready_at
       ) VALUES ($1, 1, '00000000-0000-0000-0000-000000000f41', NULL, '880001', 'Host 1', NULL, 'ready', 0, NOW(), NOW())
       RETURNING *;
    `, [bRes.rows[0].id]);
    console.log('Inserted participant:', pRes.rows[0]);
    await client.query('COMMIT;');

    const verify = await pool.query('SELECT * FROM popolive.pk_battle_participants WHERE battle_id = $1;', [bRes.rows[0].id]);
    console.log('Verified participant count:', verify.rows.length);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(console.error);
