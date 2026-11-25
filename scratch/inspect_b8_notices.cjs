const path = require('path');
const { Pool } = require(path.resolve(__dirname, '../apps/web/node_modules/pg'));

const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  options: '-c search_path=popolive,public',
});

async function inspect() {
  const tables = await pool.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'popolive' 
      AND (table_name LIKE '%notice%' OR table_name LIKE '%thread%' OR table_name LIKE '%inbox%' OR table_name LIKE '%message%' OR table_name LIKE '%read%')
    ORDER BY table_name
  `);
  console.log('Matching tables:', tables.rows.map(r => r.table_name));

  for (const t of tables.rows) {
    const cols = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = $1
      ORDER BY ordinal_position
    `, [t.table_name]);
    console.log(`\nTable ${t.table_name}:`);
    cols.rows.forEach(c => console.log(`  ${c.column_name}: ${c.data_type} (nullable: ${c.is_nullable}, default: ${c.column_default})`));
  }

  // Also check existing indexes on notice tables
  const indexes = await pool.query(`
    SELECT tablename, indexname, indexdef
    FROM pg_indexes
    WHERE schemaname = 'popolive' AND (tablename LIKE '%notice%' OR tablename LIKE '%message%')
    ORDER BY tablename, indexname
  `);
  console.log('\nIndexes:');
  indexes.rows.forEach(i => console.log(`  ${i.tablename}.${i.indexname}: ${i.indexdef}`));

  await pool.end();
}

inspect().catch(e => {
  console.error(e);
  pool.end();
});
