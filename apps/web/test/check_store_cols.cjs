const { Pool } = require('/var/www/popo-live/apps/web/node_modules/pg');
const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive'
});

async function main() {
  const res = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_schema = 'popolive' AND table_name = 'store_distribution_config';");
  console.log('store_distribution_config columns:', res.rows.map(r => r.column_name));

  const rows = await pool.query("SELECT * FROM popolive.store_distribution_config;");
  console.log('store_distribution_config rows:', rows.rows);

  await pool.end();
}
main();
