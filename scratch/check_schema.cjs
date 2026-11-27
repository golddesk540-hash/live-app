const { Pool } = require('../apps/web/node_modules/pg');
const pool = new Pool({ connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive' });

async function main() {
  const cols = await pool.query(`
    SELECT column_name, data_type, column_default 
    FROM information_schema.columns 
    WHERE table_schema = 'popolive' AND table_name = 'pk_battles';
  `);
  console.table(cols.rows);

  const battles = await pool.query(`SELECT id, battle_type, status, created_at FROM popolive.pk_battles WHERE battle_type = '4_host';`);
  console.log('All 4_host battles in pk_battles:');
  console.table(battles.rows);

  await pool.end();
}
main().catch(console.error);
