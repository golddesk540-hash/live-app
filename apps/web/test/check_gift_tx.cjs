const { Pool } = require('/var/www/popo-live/apps/web/node_modules/pg');
const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive'
});

async function main() {
  const res = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_schema = 'popolive' AND table_name = 'gift_transactions';");
  console.log('gift_transactions columns:', res.rows.map(r => r.column_name));

  const sample = await pool.query("SELECT * FROM popolive.gift_transactions ORDER BY created_at DESC LIMIT 3;");
  console.log('Sample rows:', sample.rows);

  await pool.end();
}
main();
