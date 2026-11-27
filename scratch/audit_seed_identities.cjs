const { Client } = require('../apps/web/node_modules/pg');
const client = new Client({ connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive' });

async function run() {
  await client.connect();
  const u = await client.query("SELECT id, nickname, email, poppo_id FROM popolive.users WHERE nickname ILIKE '%zara%' OR email ILIKE '%zara%'");
  console.log('Database users matching %zara%:', u.rows);

  const r = await client.query("SELECT id, title, room_number FROM popolive.live_rooms WHERE title ILIKE '%zara%'");
  console.log('Database rooms matching %zara%:', r.rows);

  // Search for approved original identities: Amina Noor, Karachi Nights, Sana
  const approved = await client.query("SELECT id, nickname, email, poppo_id FROM popolive.users WHERE nickname ILIKE '%Amina%' OR nickname ILIKE '%Karachi%' OR nickname ILIKE '%Sana%'");
  console.log('Approved original identities found:', approved.rows);

  // Query store_distribution_config
  const storeConfig = await client.query("SELECT id, huawei_decision, direct_apk_decision, huawei_appgallery_url, direct_apk_approved_version, is_active FROM popolive.store_distribution_config WHERE is_active = true");
  console.log('Active Store Distribution Config:', storeConfig.rows);

  await client.end();
}

run().catch(console.error);
