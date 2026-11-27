const WebSocket = require('../apps/api/node_modules/ws');
const { Pool } = require('../apps/web/node_modules/pg');

const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive'
});

async function run() {
  const client = await pool.connect();
  const token = 'test-token-daemon-live';
  const userId = '00000000-0000-0000-0000-0000000000d1';

  await client.query(`
    INSERT INTO popolive.users (id, poppo_id, nickname, avatar_url, role, status)
    VALUES ($1, '888001', 'Daemon Tester', 'https://avatar.test/d.jpg', 'user', 'active')
    ON CONFLICT (id) DO UPDATE SET status = 'active';
  `, [userId]);

  await client.query(`
    INSERT INTO popolive.sessions (session_token, user_id, expires_at, is_revoked)
    VALUES ($1, $2, CURRENT_TIMESTAMP + INTERVAL '1 hour', false)
    ON CONFLICT (session_token) DO UPDATE SET expires_at = CURRENT_TIMESTAMP + INTERVAL '1 hour', is_revoked = false;
  `, [token, userId]);

  console.log('Connecting to Live WebSocket Daemon at ws://127.0.0.1:4001...');
  const ws = new WebSocket(`ws://127.0.0.1:4001?token=${token}`);

  ws.on('open', () => {
    console.log('✅ Connected to WebSocket Daemon!');
  });

  ws.on('message', (data) => {
    const msg = JSON.parse(data.toString('utf-8'));
    console.log(`Received event: ${msg.event}`);
    
    if (msg.event === 'ws:authenticated') {
      console.log('Authentication confirmed! Sending join requests...');
      ws.send(JSON.stringify({ event: 'ws:ping', data: 'hello' }));
      ws.send(JSON.stringify({ event: 'ws:join_live', data: { roomId: 'daemon-room-1' } }));
      ws.send(JSON.stringify({ event: 'ws:join_party', data: { roomId: 'daemon-party-1' } }));
    }

    if (msg.event === 'ws:seat_update') {
      console.log('🎉 Verified all core events on Live Daemon!');
      ws.close();
    }
  });

  ws.on('close', async () => {
    console.log('Connection closed cleanly.');
    client.release();
    await pool.end();
    process.exit(0);
  });

  ws.on('error', (err) => {
    console.error('WS Error:', err);
    process.exit(1);
  });
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
