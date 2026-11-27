const { Client } = require('../apps/web/node_modules/pg');

const client = new Client({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive'
});

async function run() {
  await client.connect();
  console.log('Connected to PostgreSQL.');

  const partyRooms = await client.query('SELECT count(*) FROM popolive.party_rooms');
  const partySeats = await client.query('SELECT count(*) FROM popolive.party_seats');
  const partyAud = await client.query('SELECT count(*) FROM popolive.party_audience');
  console.log('party_rooms count:', partyRooms.rows[0].count);
  console.log('party_seats count:', partySeats.rows[0].count);
  console.log('party_audience count:', partyAud.rows[0].count);

  const follows = await client.query('SELECT count(*) FROM popolive.user_follows');
  console.log('user_follows count:', follows.rows[0].count);

  const tables = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema='popolive' AND (table_name LIKE '%visit%' OR table_name LIKE '%friend%' OR table_name LIKE '%follow%')");
  console.log('Relationship tables:', tables.rows.map(r => r.table_name));

  const sampleRooms = await client.query("SELECT id, room_number, title, host_nickname, country, is_live, status, current_members, max_seats FROM popolive.party_rooms WHERE status IN ('live', 'active') LIMIT 5");
  console.log('Active party rooms:', sampleRooms.rows);

  await client.end();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
