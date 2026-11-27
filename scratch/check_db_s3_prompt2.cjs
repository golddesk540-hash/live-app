const path = require('path');
const { Pool } = require(path.resolve(__dirname, '../apps/web/node_modules/pg'));

const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
});

async function main() {
  const users = await pool.query("SELECT id, nickname, is_adult_verified, birthdate FROM popolive.users LIMIT 10");
  console.log('Users:', JSON.stringify(users.rows, null, 2));
  await pool.end();
}

main().catch(console.error);
