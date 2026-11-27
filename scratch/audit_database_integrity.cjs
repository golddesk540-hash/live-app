const { Client } = require('../apps/web/node_modules/pg');
const client = new Client({ connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive' });

async function run() {
  await client.connect();
  const tables = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_type = 'BASE TABLE' ORDER BY table_name ASC");
  console.log('Total tables in popolive schema:', tables.rows.length);
  console.log(tables.rows.map(r => r.table_name).join(', '));

  // Check counts of key operational tables
  const counts = {};
  for (const t of ['users', 'sessions', 'live_rooms', 'party_rooms', 'party_seats', 'direct_messages', 'gift_transactions', 'user_wallets', 'coin_transactions', 'points_transactions', 'agent_earnings', 'near_presence', 'video_call_sessions', 'lucky_gift_rolls', 'pk_battle_sessions', 'store_distribution_config']) {
    try {
      const res = await client.query(`SELECT count(*)::int as c FROM popolive.${t}`);
      counts[t] = res.rows[0].c;
    } catch (e) {
      counts[t] = 'ERROR: ' + e.message;
    }
  }
  console.log('\n--- KEY TABLE ROW COUNTS ---');
  console.log(JSON.stringify(counts, null, 2));

  await client.end();
}

run().catch(console.error);
