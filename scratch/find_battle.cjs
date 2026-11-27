const { Pool } = require('../apps/web/node_modules/pg');
const pool = new Pool({ connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive' });

async function main() {
  const b = await pool.query('SELECT * FROM popolive.pk_battles WHERE id = $1;', ['2643056e-8ad5-432a-aca4-676a7a9a9669']);
  console.log('Battle by ID:', b.rows);

  const all = await pool.query('SELECT id, created_at, status FROM popolive.pk_battles ORDER BY id LIMIT 20;');
  console.log('All battles:', all.rows);
  await pool.end();
}
main().catch(console.error);
