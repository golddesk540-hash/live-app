const path = require('path');
const fs = require('fs');
const { Pool } = require(path.resolve(__dirname, '../apps/web/node_modules/pg'));

const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
});

async function main() {
  console.log('--- 1. SQUARE / COMMUNITY TABLES IN POSTGRESQL ---');
  const tablesRes = await pool.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'popolive' 
      AND (table_name LIKE '%square%' OR table_name LIKE '%post%' OR table_name LIKE '%feed%' OR table_name LIKE '%community%')
    ORDER BY table_name
  `);
  console.log('Matching tables:', tablesRes.rows.map(r => r.table_name));

  for (const row of tablesRes.rows) {
    const tableName = row.table_name;
    const colsRes = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = $1
      ORDER BY ordinal_position
    `, [tableName]);
    console.log(`\nTable [${tableName}]:`);
    colsRes.rows.forEach(c => {
      console.log(`  - ${c.column_name}: ${c.data_type} (nullable: ${c.is_nullable})`);
    });

    const indexesRes = await pool.query(`
      SELECT indexname, indexdef
      FROM pg_indexes
      WHERE schemaname = 'popolive' AND tablename = $1
    `, [tableName]);
    console.log(`  Indexes on [${tableName}]:`);
    indexesRes.rows.forEach(idx => {
      console.log(`    * ${idx.indexname}: ${idx.indexdef}`);
    });
  }

  await pool.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
