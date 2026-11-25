const http = require('http');
const fs = require('fs');
const path = require('path');
const { Pool } = require('./apps/web/node_modules/pg');

const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
});

const PORT = 3000;
let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${message}`);
  }
}

function request(method, reqPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const reqHeaders = { ...headers };
    if (payload) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(
      {
        hostname: 'localhost',
        port: PORT,
        path: reqPath,
        method,
        headers: reqHeaders,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(data);
          } catch {
            json = data;
          }
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: json,
            location: res.headers.location,
          });
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function createTestSession(user) {
  const token = `test_token_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const expiresAt = new Date(Date.now() + 24 * 3600 * 1000);
  await pool.query(
    `INSERT INTO popolive.sessions (user_id, session_token, expires_at, is_revoked, created_at)
     VALUES ($1, $2, $3, false, NOW())`,
    [user.id, token, expiresAt]
  );
  return token;
}

async function runTests() {
  console.log('\n================================================================');
  console.log('POPO LIVE — B12 PROMPT 1: PUBLIC WEB SPLIT & THIN CLIENT ARCHITECTURE');
  console.log('================================================================\n');

  // Seed two test users: one ordinary user, one staff user
  const userOrdId = 'c1200000-0000-0000-0000-000000000001';
  const userStaffId = 'c1200000-0000-0000-0000-000000000002';

  await pool.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2)`, [userOrdId, userStaffId]);
  await pool.query(`DELETE FROM popolive.users WHERE id IN ($1, $2)`, [userOrdId, userStaffId]);

  await pool.query(`
    INSERT INTO popolive.users (id, poppo_id, nickname, email, status, is_staff, role, birthdate, is_adult_verified, created_at, updated_at)
    VALUES 
      ($1, '992001', 'NormalUser_B12', 'normal@test.local', 'active', false, 'user', '1998-05-15', true, NOW(), NOW()),
      ($2, '992002', 'StaffUser_B12', 'staff@test.local', 'active', true, 'admin', '1990-01-01', true, NOW(), NOW())
  `, [userOrdId, userStaffId]);

  const tokenOrd = await createTestSession({ id: userOrdId });
  const tokenStaff = await createTestSession({ id: userStaffId });
  const cookieOrd = { Cookie: `poppo_session=${tokenOrd}` };
  const cookieStaff = { Cookie: `poppo_session=${tokenStaff}` };

  console.log('--- 1. PUBLIC ADMIN SEPARATION IN CODEBASE ---');

  // 1.1 Verify no public components contain href to /admin
  function searchPublicFilesForAdmin(dir, hits = []) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory() && e.name !== 'node_modules' && e.name !== '.next') {
        searchPublicFilesForAdmin(full, hits);
      } else if (e.isFile() && e.name.endsWith('.tsx')) {
        // Exclude staff and admin internal components
        if (
          !full.includes('components\\admin') &&
          !full.includes('components/admin') &&
          !full.includes('app\\admin') &&
          !full.includes('app/admin') &&
          !full.includes('components\\staff') &&
          !full.includes('components/staff') &&
          !full.includes('app\\staff') &&
          !full.includes('app/staff') &&
          !e.name.startsWith('Admin')
        ) {
          const c = fs.readFileSync(full, 'utf8');
          if (c.includes('href="/admin') || c.includes("href='/admin") || c.includes('href={`/admin')) {
            hits.push(full);
          }
        }
      }
    }
    return hits;
  }

  const publicAdminHits = searchPublicFilesForAdmin(path.join(__dirname, 'apps/web'));
  assert(publicAdminHits.length === 0, `Zero links to /admin in public components (Found ${publicAdminHits.length})`);
  if (publicAdminHits.length > 0) {
    publicAdminHits.forEach(h => console.error('    Admin link in:', h));
  }

  // 1.2 Verify public navigation headers do not render admin links
  const navbarContent = fs.readFileSync(path.join(__dirname, 'apps/web/components/homepage/Navbar.tsx'), 'utf8');
  assert(!navbarContent.includes('/admin'), 'Homepage Navbar has no /admin link');

  const webTopNavContent = fs.readFileSync(path.join(__dirname, 'apps/web/components/discovery/WebTopNav.tsx'), 'utf8');
  assert(!webTopNavContent.includes('/admin'), 'Discovery WebTopNav has no /admin link');

  const marketingNavContent = fs.readFileSync(path.join(__dirname, 'apps/web/components/navigation/MarketingNav.tsx'), 'utf8');
  assert(!marketingNavContent.includes('/admin'), 'MarketingNav has no /admin link');

  // 1.3 Verify public navigation sidebars / rails do not render admin links
  const webLeftRailContent = fs.readFileSync(path.join(__dirname, 'apps/web/components/discovery/WebLeftRail.tsx'), 'utf8');
  assert(!webLeftRailContent.includes('/admin'), 'Discovery WebLeftRail has no /admin link');

  const mobileNavContent = fs.readFileSync(path.join(__dirname, 'apps/web/components/navigation/MobileNavigation.tsx'), 'utf8');
  assert(!mobileNavContent.includes('/admin'), 'MobileNavigation has no /admin link');

  const webMobileNavContent = fs.readFileSync(path.join(__dirname, 'apps/web/components/discovery/WebMobileNav.tsx'), 'utf8');
  assert(!webMobileNavContent.includes('/admin'), 'WebMobileNav has no /admin link');

  // 1.4 Verify footers do not render admin links
  const footerContent = fs.readFileSync(path.join(__dirname, 'apps/web/components/homepage/Footer.tsx'), 'utf8');
  assert(!footerContent.includes('/admin'), 'Homepage Footer has no /admin link');

  console.log('\n--- 2. STAFF ROUTE AUTHORIZATION & ACCESS CONTROL ---');

  // 2.1 Unauthenticated requests to /admin redirected to /login
  const unauthAdmin = await request('GET', '/admin');
  assert(
    unauthAdmin.status === 307 || unauthAdmin.status === 302 || unauthAdmin.status === 308,
    `Unauthenticated GET /admin redirected (Status: ${unauthAdmin.status})`
  );
  assert(unauthAdmin.location && unauthAdmin.location.includes('/login'), 'Redirect target is /login');

  // 2.2 Normal user denied access to /admin (redirected to /login)
  const normalUserAdmin = await request('GET', '/admin', null, cookieOrd);
  assert(
    normalUserAdmin.status === 307 || normalUserAdmin.status === 302 || normalUserAdmin.status === 308,
    `Ordinary user GET /admin blocked and redirected (Status: ${normalUserAdmin.status})`
  );
  assert(normalUserAdmin.location && normalUserAdmin.location.includes('/login'), 'Ordinary user redirected to /login');

  // 2.3 Normal user denied access to /admin/finance
  const normalUserFinance = await request('GET', '/admin/finance', null, cookieOrd);
  assert(
    normalUserFinance.status === 307 || normalUserFinance.status === 302 || normalUserFinance.status === 308,
    `Ordinary user GET /admin/finance blocked and redirected (Status: ${normalUserFinance.status})`
  );

  // 2.4 Normal user denied access to /admin/gifts
  const normalUserGifts = await request('GET', '/admin/gifts', null, cookieOrd);
  assert(
    normalUserGifts.status === 307 || normalUserGifts.status === 302 || normalUserGifts.status === 308,
    `Ordinary user GET /admin/gifts blocked and redirected (Status: ${normalUserGifts.status})`
  );

  // 2.5 Normal user denied access to /staff
  const normalUserStaff = await request('GET', '/staff', null, cookieOrd);
  assert(
    normalUserStaff.status === 307 || normalUserStaff.status === 302 || normalUserStaff.status === 308,
    `Ordinary user GET /staff blocked and redirected (Status: ${normalUserStaff.status})`
  );

  // 2.6 Staff user permitted to access /admin
  const staffAdmin = await request('GET', '/admin', null, cookieStaff);
  assert(
    staffAdmin.status === 200,
    `Staff user GET /admin permitted (HTTP 200)`
  );

  // 2.7 Staff user permitted to access /admin/gifts
  const staffGifts = await request('GET', '/admin/gifts', null, cookieStaff);
  assert(
    staffGifts.status === 200,
    `Staff user GET /admin/gifts permitted (HTTP 200)`
  );

  // 2.8 Staff user permitted to access /admin/finance
  const staffFinance = await request('GET', '/admin/finance', null, cookieStaff);
  assert(
    staffFinance.status === 200,
    `Staff user GET /admin/finance permitted (HTTP 200)`
  );

  // 2.9 Staff user permitted to access /staff
  const staffStaff = await request('GET', '/staff', null, cookieStaff);
  assert(
    staffStaff.status === 200,
    `Staff user GET /staff permitted (HTTP 200)`
  );

  console.log('\n--- 3. PUBLIC ROUTE VERIFICATION (THIN CLIENT PRESERVATION) ---');

  // 3.1 Marketing pages open
  const homeRes = await request('GET', '/');
  assert(homeRes.status === 200, 'Marketing / (Home landing page) returns HTTP 200');

  const aboutRes = await request('GET', '/about');
  assert(aboutRes.status === 200, 'Marketing /about returns HTTP 200');

  const downloadRes = await request('GET', '/download');
  assert(downloadRes.status === 200, 'Marketing /download returns HTTP 200');

  const newsRes = await request('GET', '/news');
  assert(newsRes.status === 200, 'Marketing /news returns HTTP 200');

  const contactRes = await request('GET', '/contact');
  assert(contactRes.status === 200, 'Marketing /contact returns HTTP 200');

  // 3.2 Policies open
  const policiesRes = await request('GET', '/policies');
  assert(policiesRes.status === 200, 'Policies hub /policies returns HTTP 200');

  const termsRes = await request('GET', '/policies/terms');
  assert(termsRes.status === 200, 'Policy /policies/terms returns HTTP 200');

  const privacyRes = await request('GET', '/policies/privacy');
  assert(privacyRes.status === 200, 'Policy /policies/privacy returns HTTP 200');

  const commGuidelinesRes = await request('GET', '/policies/community-guidelines');
  assert(commGuidelinesRes.status === 200, 'Policy /policies/community-guidelines returns HTTP 200');

  const refundsRes = await request('GET', '/policies/refunds');
  assert(refundsRes.status === 200, 'Policy /policies/refunds returns HTTP 200');

  const cookiesRes = await request('GET', '/policies/cookies');
  assert(cookiesRes.status === 200, 'Policy /policies/cookies returns HTTP 200');

  const safetyRes = await request('GET', '/safety');
  assert(safetyRes.status === 200, 'Policy /safety returns HTTP 200');

  // 3.3 Get Coins open
  const rechargeRes = await request('GET', '/recharge');
  assert(rechargeRes.status === 200, 'Get Coins /recharge returns HTTP 200');

  // 3.4 Mobile-only native app redirects properly direct to /download?from=app
  const topupRes = await request('GET', '/topup');
  assert(topupRes.status === 307 && topupRes.location && topupRes.location.includes('/download'), 'Mobile-only /topup correctly redirects to /download?from=app');

  const walletRes = await request('GET', '/wallet');
  assert(walletRes.status === 307 && walletRes.location && walletRes.location.includes('/download'), 'Mobile-only /wallet correctly redirects to /download?from=app');

  const squareRes = await request('GET', '/square');
  assert(squareRes.status === 307 && squareRes.location && squareRes.location.includes('/download'), 'Mobile-only /square correctly redirects to /download?from=app');

  const blacklistRes = await request('GET', '/settings/blacklist');
  assert(blacklistRes.status === 307 && blacklistRes.location && blacklistRes.location.includes('/download'), 'Mobile-only /settings/blacklist correctly redirects to /download?from=app');

  // 3.5 Light Live Watch works
  const liveRes = await request('GET', '/live');
  assert(liveRes.status === 200, 'Live discovery /live returns HTTP 200');

  const liveWatchRes = await request('GET', '/live/watch');
  assert(liveWatchRes.status === 200, 'Live watch /live/watch returns HTTP 200');

  // 3.6 Party panels work
  const partyRes = await request('GET', '/party');
  assert(partyRes.status === 200, 'Party /party returns HTTP 200');

  const partyWebRes = await request('GET', '/party/web');
  assert(partyWebRes.status === 200, 'Party web /party/web returns HTTP 200');

  // 3.7 Following panels work
  const followingRes = await request('GET', '/following');
  assert(followingRes.status === 200, 'Following /following returns HTTP 200');

  // 3.8 Message panels work
  const inboxRes = await request('GET', '/inbox');
  assert(inboxRes.status === 200, 'Message inbox /inbox returns HTTP 200');

  // 3.9 Profile panels work
  const profileRes = await request('GET', '/profile');
  assert(profileRes.status === 200, 'Profile /profile returns HTTP 200');

  const helpRes = await request('GET', '/help');
  assert(helpRes.status === 200, 'Help Center /help returns HTTP 200');

  const settingsRes = await request('GET', '/settings');
  assert(settingsRes.status === 200, 'Settings /settings returns HTTP 200');

  console.log('\n--- 4. BACKEND API REUSE & ARCHITECTURE INTEGRATION ---');

  // 4.1 Backend API routes return JSON and connect to PostgreSQL
  const liveRoomsApi = await request('GET', '/api/live/rooms?limit=5');
  assert(liveRoomsApi.status === 200 && liveRoomsApi.body.success === true, 'GET /api/live/rooms returns real PostgreSQL rooms');

  const partyRoomsApi = await request('GET', '/api/party/rooms?limit=5');
  assert(partyRoomsApi.status === 200 && partyRoomsApi.body.success === true, 'GET /api/party/rooms returns real PostgreSQL party rooms');

  const helpTopicsApi = await request('GET', '/api/help/topics');
  assert(helpTopicsApi.status === 200 && helpTopicsApi.body.success === true, 'GET /api/help/topics returns real help topics');

  const settingsApi = await request('GET', '/api/settings', null, { Authorization: `Bearer ${tokenOrd}` });
  assert(settingsApi.status === 200 && settingsApi.body.success === true, 'GET /api/settings returns authenticated settings from PostgreSQL');

  const blacklistApi = await request('GET', '/api/users/me/blacklist', null, { Authorization: `Bearer ${tokenOrd}` });
  assert(blacklistApi.status === 200 && blacklistApi.body.success === true, 'GET /api/users/me/blacklist returns PostgreSQL blacklist');

  // 4.2 Rejection of unauthenticated calls across private APIs
  const unauthSettings = await request('GET', '/api/settings');
  assert(unauthSettings.status === 401, 'GET /api/settings correctly rejects unauthenticated call with HTTP 401');

  const unauthBlacklist = await request('GET', '/api/users/me/blacklist');
  assert(unauthBlacklist.status === 401, 'GET /api/users/me/blacklist correctly rejects unauthenticated call with HTTP 401');

  const unauthClosure = await request('POST', '/api/account/closure');
  assert(unauthClosure.status === 401, 'POST /api/account/closure correctly rejects unauthenticated call with HTTP 401');

  // Cleanup test users
  await pool.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2)`, [userOrdId, userStaffId]);
  await pool.query(`DELETE FROM popolive.users WHERE id IN ($1, $2)`, [userOrdId, userStaffId]);
  await pool.end();

  console.log('\n================================================================');
  console.log(`B12 PROMPT 1 SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test error:', err);
  pool.end();
  process.exit(1);
});
