const { Pool } = require('../apps/web/node_modules/pg');
const pool = new Pool({ connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads' });

async function main() {
  const con = await pool.query(`
    SELECT pg_get_constraintdef(oid) 
    FROM pg_constraint 
    WHERE conname = 'wallet_realtime_events_event_type_check';
  `);
  console.log('Constraint def:', con.rows[0]?.pg_get_constraintdef);
  await pool.end();
}
main().catch(console.error);
