const { Pool } = require('../apps/web/node_modules/pg');
const pool = new Pool({ connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive' });

async function main() {
  const battles = await pool.query('SELECT id, battle_type, status, created_at FROM popolive.pk_battles ORDER BY created_at DESC LIMIT 5;');
  console.log('Latest battles:');
  console.table(battles.rows);

  const parts = await pool.query('SELECT id, battle_id, slot_number, host_id, host_nickname, status FROM popolive.pk_battle_participants ORDER BY created_at DESC LIMIT 5;');
  console.log('Latest participants:');
  console.table(parts.rows);

  await pool.end();
}

main().catch(console.error);
