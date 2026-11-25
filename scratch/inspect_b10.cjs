const path = require('path');
const { Pool } = require(path.resolve(__dirname, '../apps/web/node_modules/pg'));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  options: '-c search_path=popolive,public',
});

async function main() {
  const client = await pool.connect();
  try {
    const fc = await client.query('SELECT id, name, host_id, badge_label, member_count FROM popolive.fan_clubs LIMIT 5');
    console.log('--- FAN CLUBS ---', fc.rows);

    const fcm = await client.query('SELECT id, club_id, user_id, role, joined_at FROM popolive.fan_club_members LIMIT 5');
    console.log('--- FAN CLUB MEMBERS ---', fcm.rows);

    const g = await client.query('SELECT id, host_id, guardian_user_id, guardian_tier, status, activated_at, expires_at FROM popolive.guardians LIMIT 5');
    console.log('--- GUARDIANS ---', g.rows);

    const uic = await client.query('SELECT user_id, invite_code FROM popolive.user_invite_codes LIMIT 5');
    console.log('--- USER INVITE CODES ---', uic.rows);

    const inv = await client.query('SELECT id, inviter_id, invitee_id, code_used, bonus_coins FROM popolive.invitations LIMIT 5');
    console.log('--- INVITATIONS ---', inv.rows);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
