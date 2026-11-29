const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive',
});

async function audit() {
  const otps = await pool.query(
    'SELECT phone, attempts, verified, created_at, expires_at FROM popolive.otp_verifications ORDER BY created_at DESC LIMIT 5'
  );
  console.log('--- RECENT OTP RECORDS IN POSTGRESQL ---');
  console.table(otps.rows);

  const sess = await pool.query(
    'SELECT user_id, is_revoked, expires_at, created_at FROM popolive.sessions ORDER BY created_at DESC LIMIT 5'
  );
  console.log('--- RECENT SESSIONS IN POSTGRESQL ---');
  console.table(sess.rows);

  await pool.end();
}

audit().catch(console.error);
