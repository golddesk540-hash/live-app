const { Client } = require('../apps/web/node_modules/pg');

const client = new Client({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive'
});

async function run() {
  await client.connect();
  console.log('Connected to PostgreSQL.');

  const res = await client.query('SELECT count(*) FROM popolive.near_presence');
  console.log('near_presence count:', res.rows[0].count);

  const sample = await client.query('SELECT user_id, consent_enabled, latitude, longitude, coarse_geohash, city, country_code, last_seen_at FROM popolive.near_presence LIMIT 5');
  console.log('Sample rows:', sample.rows);

  // Check live rooms with active hosts
  const liveRooms = await client.query(`
    SELECT r.id, r.room_number, r.title, r.host_user_id, r.status, r.is_live, np.consent_enabled, np.coarse_geohash, np.city
    FROM popolive.live_rooms r
    LEFT JOIN popolive.near_presence np ON r.host_user_id = np.user_id
    WHERE r.status = 'live'
    LIMIT 5
  `);
  console.log('Live rooms joined with near_presence:', liveRooms.rows);

  await client.end();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
