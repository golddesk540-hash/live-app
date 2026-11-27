const http = require('http');
const path = require('path');
const { Pool } = require(path.resolve(__dirname, '../apps/web/node_modules/pg'));
const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive'
});

async function main() {
  const staff = (await pool.query("SELECT * FROM popolive.users WHERE id = 'c1200000-0000-0000-0000-000000000002';")).rows[0];
  console.log('Staff in DB:', staff.id, staff.nickname, staff.role, staff.is_staff);

  const token = `sess_adm_chk_${Date.now()}`;
  await pool.query(
    "INSERT INTO popolive.sessions (id, user_id, session_token, is_revoked, expires_at, created_at) VALUES (gen_random_uuid(), $1, $2, false, NOW() + INTERVAL '1 day', NOW())",
    [staff.id, token]
  );

  function req(url, method = 'GET', body = null) {
    return new Promise(resolve => {
      const r = http.request({
        hostname: 'localhost',
        port: 3000,
        path: url,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `poppo_session=${token}; session_token=${token}`,
          'Authorization': `Bearer ${token}`
        }
      }, res => {
        let d = '';
        res.on('data', c => d += c);
        res.on('end', () => resolve({ status: res.statusCode, data: d }));
      });
      if (body) r.write(JSON.stringify(body));
      r.end();
    });
  }

  const pRes = await req('/api/admin/gifts/lucky/pause-all', 'POST', {});
  console.log('pause-all response:', pRes.status, pRes.data);

  const actRes = await req('/api/admin/gifts/lucky/activity');
  console.log('activity response:', actRes.status, actRes.data);

  await pool.end();
}

main().catch(err => {
  console.error(err);
  pool.end();
});
