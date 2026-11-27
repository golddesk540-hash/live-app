const { Pool } = require('../apps/web/node_modules/pg');
const pool = new Pool({ connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads' });

async function main() {
  const cols = await pool.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'popolive' AND table_name = 'gift_catalog';`);
  console.table(cols.rows);
  const gifts = await pool.query(`SELECT * FROM popolive.gift_catalog LIMIT 5;`);
  console.log(gifts.rows);
  await pool.end();
}
main().catch(console.error);
