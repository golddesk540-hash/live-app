const { Pool } = require('/var/www/popo-live/apps/web/node_modules/pg');
const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive'
});

async function main() {
  const res = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' ORDER BY table_name;");
  console.log(JSON.stringify(res.rows.map(r => r.table_name)));
  await pool.end();
}
main();
