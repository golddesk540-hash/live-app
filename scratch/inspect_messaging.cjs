const path = require('path');
const { Pool } = require(path.resolve(__dirname, '../apps/web/node_modules/pg'));

const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  options: '-c search_path=popolive,public'
});

async function inspect() {
  const tables = await pool.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'popolive' 
      AND (table_name LIKE '%message%' 
        OR table_name LIKE '%inbox%' 
        OR table_name LIKE '%conversation%' 
        OR table_name LIKE '%chat%'
        OR table_name LIKE '%direct%')
    ORDER BY table_name;
  `);
  console.log('--- MESSAGING TABLES ---');
  console.log(tables.rows.map(r => r.table_name));

  for (const row of tables.rows) {
    const cols = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = $1
      ORDER BY ordinal_position;
    `, [row.table_name]);
    console.log(`\nCOLUMNS FOR ${row.table_name}:`);
    console.log(cols.rows.map(c => `${c.column_name} (${c.data_type})`).join(', '));
  }

  // Check foreign keys and indexes
  const fks = await pool.query(`
    SELECT
      tc.table_name, 
      kcu.column_name, 
      ccu.table_name AS foreign_table_name,
      ccu.column_name AS foreign_column_name 
    FROM information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
    WHERE tc.constraint_type = 'FOREIGN KEY' 
      AND tc.table_schema = 'popolive'
      AND (tc.table_name LIKE '%message%' 
        OR tc.table_name LIKE '%inbox%' 
        OR tc.table_name LIKE '%conversation%' 
        OR tc.table_name LIKE '%direct%');
  `);
  console.log('\n--- FOREIGN KEYS ---');
  for (const fk of fks.rows) {
    console.log(`${fk.table_name}.${fk.column_name} -> ${fk.foreign_table_name}.${fk.foreign_column_name}`);
  }

  await pool.end();
}

inspect().catch(err => {
  console.error(err);
  process.exit(1);
});
