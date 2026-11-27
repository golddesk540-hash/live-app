const path = require('path');
const fs = require('fs');
const envPath = path.resolve('apps/web/.env.development');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=');
      if (idx > 0) process.env[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    }
  }
}
const { Pool } = require(path.resolve('apps/web/node_modules/pg'));
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  const tables = [
    'lucky_gift_configs',
    'lucky_gift_odds_tiers',
    'lucky_gift_prize_pools',
    'lucky_gift_rolls',
    'lucky_gift_odds_history',
  ];
  for (const t of tables) {
    const res = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_schema = 'popolive' AND table_name = $1
    `, [t]);
    console.log(t, res.rows.map(r => r.column_name));
  }

  const rows = await pool.query(`SELECT * FROM popolive.lucky_gift_configs LIMIT 5;`);
  console.log('lucky_gift_configs sample:', rows.rows);

  await pool.end();
}
main().catch(console.error);
