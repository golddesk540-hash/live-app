const path = require('path');
const fs = require('fs');

function loadEnvFile(filePath) {
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const idx = trimmed.indexOf('=');
        if (idx !== -1) {
          const key = trimmed.slice(0, idx).trim();
          const val = trimmed.slice(idx + 1).trim();
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
    }
  }
}

loadEnvFile(path.resolve(__dirname, '../apps/web/.env.local'));
loadEnvFile(path.resolve(__dirname, '../apps/web/.env.development'));

const { Pool } = require(path.resolve(__dirname, '../apps/web/node_modules/pg'));
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  options: '-c search_path=popolive,public',
});

async function check() {
  const client = await pool.connect();
  try {
    const res = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = 'coin_transactions'
      ORDER BY ordinal_position
    `);
    console.log('=== TABLE: popolive.coin_transactions ===');
    res.rows.forEach(r => console.log('  ' + r.column_name + ' : ' + r.data_type + (r.is_nullable === 'NO' ? ' NOT NULL' : '') + (r.column_default ? ' DEFAULT ' + r.column_default : '')));

    const sRes = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = 'store_purchases'
      ORDER BY ordinal_position
    `);
    console.log('=== TABLE: popolive.store_purchases ===');
    sRes.rows.forEach(r => console.log('  ' + r.column_name + ' : ' + r.data_type + (r.is_nullable === 'NO' ? ' NOT NULL' : '') + (r.column_default ? ' DEFAULT ' + r.column_default : '')));

    const invRes = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = 'user_store_inventory'
      ORDER BY ordinal_position
    `);
    console.log('=== TABLE: popolive.user_store_inventory ===');
    invRes.rows.forEach(r => console.log('  ' + r.column_name + ' : ' + r.data_type + (r.is_nullable === 'NO' ? ' NOT NULL' : '') + (r.column_default ? ' DEFAULT ' + r.column_default : '')));

    const samp = await client.query(`
      SELECT * FROM popolive.coin_transactions ORDER BY created_at DESC LIMIT 3
    `);
    console.log('=== SAMPLE coin_transactions ===', samp.rows);

  } catch (err) {
    console.error(err);
  } finally {
    client.release();
    pool.end();
  }
}
check();
