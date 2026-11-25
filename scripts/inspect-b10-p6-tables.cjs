const { query } = require('../apps/web/lib/db');

async function check() {
  const tables = ['account_closure_requests', 'closure_audit_records'];
  for (const t of tables) {
    const cols = await query(
      `SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'popolive' AND table_name = $1 ORDER BY ordinal_position`,
      [t]
    );
    console.log(`\nTable: popolive.${t}`);
    console.log(cols.map(c => `${c.column_name} (${c.data_type})`).join(', '));
  }
}

check().catch(console.error);
