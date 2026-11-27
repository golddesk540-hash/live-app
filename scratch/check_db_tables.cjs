const { Pool } = require('pg');
const pool = new Pool({ connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive' });

async function run() {
  const res = await pool.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'popolive' 
      AND table_name ~ 'vip|store|bag|inventory|redeem|item|product|catalog|purchase'
    ORDER BY table_name;
  `);
  console.log('Tables matching:', res.rows.map(r => r.table_name));

  // Let's also inspect all tables in popolive to see everything
  const all = await pool.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'popolive'
    ORDER BY table_name;
  `);
  console.log('\nAll tables in popolive:', all.rows.map(r => r.table_name));

  await pool.end();
}

run().catch(console.error);
