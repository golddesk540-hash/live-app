const http = require('http');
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

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const reqHeaders = {
      ...headers,
    };
    if (payload) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(
      {
        hostname: 'localhost',
        port: PORT,
        path,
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
          resolve({ status: res.statusCode, headers: res.headers, body: json });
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
    `INSERT INTO popolive.sessions (session_token, user_id, expires_at, is_revoked, created_at)
     VALUES ($1, $2, $3, false, NOW())`,
    [token, user.id, expiresAt]
  );
  return token;
}

async function runTests() {
  console.log('\n================================================================');
  console.log('POPO LIVE — B10 PROMPT 6: HELP, SETTINGS, BLOCK, CLOSE ACCOUNT TEST SUITE');
  console.log('================================================================\n');

  // Seed two distinct test users
  const ts = Date.now().toString().slice(-6);
  const userAId = 'a1060000-0000-0000-0000-000000000001';
  const userBId = 'b1060000-0000-0000-0000-000000000002';
  const poppoA = '991001';
  const poppoB = '991002';

  await pool.query(`DELETE FROM popolive.ticket_replies WHERE sender_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.support_tickets WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.user_blocks WHERE blocker_id IN ($1, $2) OR blocked_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.user_follows WHERE follower_id IN ($1, $2) OR following_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.user_notification_settings WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.user_privacy_settings WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.closure_audit_records WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.account_closure_requests WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.user_wallets WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.users WHERE id IN ($1, $2)`, [userAId, userBId]);

  // Insert Users
  await pool.query(`
    INSERT INTO popolive.users (id, poppo_id, nickname, email, status, birthdate, is_adult_verified, preferred_language, display_theme, stream_quality, created_at, updated_at)
    VALUES 
      ($1, $2, 'Alice_B10_QA', 'alice_b10@test.local', 'active', '1998-05-15', true, 'en', 'dark', '720p', NOW(), NOW()),
      ($3, $4, 'Bob_B10_QA', 'bob_b10@test.local', 'active', '1995-10-20', true, 'en', 'light', '1080p', NOW(), NOW())
  `, [userAId, poppoA, userBId, poppoB]);

  // Seed wallets
  await pool.query(`
    INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, total_received_points, created_at, updated_at)
    VALUES 
      ($1, 50000, 10000, 0, 0, NOW(), NOW()),
      ($2, 25000, 5000, 0, 0, NOW(), NOW())
  `, [userAId, userBId]);

  const tokenA = await createTestSession({ id: userAId });
  const tokenB = await createTestSession({ id: userBId });
  const authHeaderA = { Authorization: `Bearer ${tokenA}` };
  const authHeaderB = { Authorization: `Bearer ${tokenB}` };

  console.log('--- 1. HELP TICKETS ---');

  // 1.1 Unauthenticated requests rejected
  const unauthGetTickets = await request('GET', '/api/help/tickets');
  assert(unauthGetTickets.status === 401, 'GET /api/help/tickets rejects unauthenticated requests (HTTP 401)');

  const unauthPostTicket = await request('POST', '/api/help/tickets', {
    subject: 'Cannot login to account',
    description: 'Detailed description of the problem I am facing.',
    category: 'account_issues',
  });
  assert(unauthPostTicket.status === 401, 'POST /api/help/tickets rejects unauthenticated requests (HTTP 401)');

  // 1.2 Validation rules
  const shortSubject = await request('POST', '/api/help/tickets', {
    subject: 'Hi',
    description: 'Detailed description of the issue happening.',
    category: 'account_issues',
  }, authHeaderA);
  assert(shortSubject.status === 400, 'POST /api/help/tickets rejects short subject < 4 chars (HTTP 400)');

  const shortDesc = await request('POST', '/api/help/tickets', {
    subject: 'Legit Subject',
    description: 'Too short',
    category: 'account_issues',
  }, authHeaderA);
  assert(shortDesc.status === 400, 'POST /api/help/tickets rejects description < 10 chars (HTTP 400)');

  const invalidCat = await request('POST', '/api/help/tickets', {
    subject: 'Legit Subject',
    description: 'Detailed description of the issue happening on screen.',
    category: 'non_existent_category',
  }, authHeaderA);
  assert(invalidCat.status === 400, 'POST /api/help/tickets rejects invalid category (HTTP 400)');

  // 1.3 Create valid ticket
  const createRes = await request('POST', '/api/help/tickets', {
    subject: 'Recharge coin balance pending',
    description: 'I recharged 1000 coins but my wallet was not credited automatically.',
    category: 'payments_recharge',
  }, authHeaderA);
  assert(createRes.status === 200 && createRes.body.success === true, 'POST /api/help/tickets creates ticket successfully (HTTP 200)');
  assert(Boolean(createRes.body.ticketId), 'Ticket response contains ticketId');
  assert(Boolean(createRes.body.ticketNumber), 'Ticket response contains generated ticketNumber');
  const ticketIdA = createRes.body.ticketId;

  // 1.4 Verify persistence in PostgreSQL
  const dbTickets = await pool.query(`SELECT * FROM popolive.support_tickets WHERE id = $1`, [ticketIdA]);
  assert(dbTickets.rows.length === 1, 'Ticket persisted in PostgreSQL popolive.support_tickets');
  assert(dbTickets.rows[0].user_id === userAId, 'Ticket user_id matches authenticated session user');
  assert(dbTickets.rows[0].status === 'open', 'Ticket status initialized to open');
  assert(dbTickets.rows[0].category === 'payments_recharge', 'Ticket category stored accurately');

  // 1.5 Initial message persisted in ticket_replies
  const dbReplies = await pool.query(`SELECT * FROM popolive.ticket_replies WHERE ticket_id = $1`, [ticketIdA]);
  assert(dbReplies.rows.length >= 1, 'Initial description stored in popolive.ticket_replies');

  // 1.6 User list own tickets
  const listTickets = await request('GET', '/api/help/tickets', null, authHeaderA);
  assert(listTickets.status === 200, 'GET /api/help/tickets returns HTTP 200');
  assert(Array.isArray(listTickets.body.tickets), 'Response contains tickets array');
  assert(listTickets.body.tickets.some(t => t.id === ticketIdA), 'User tickets list contains created ticket');

  // 1.7 User B cannot list User A's tickets
  const listTicketsB = await request('GET', '/api/help/tickets', null, authHeaderB);
  assert(listTicketsB.status === 200 && listTicketsB.body.tickets.length === 0, 'User B tickets list is isolated (0 tickets)');

  // 1.8 User A can fetch ticket detail
  const detailA = await request('GET', `/api/help/tickets/${ticketIdA}`, null, authHeaderA);
  assert(detailA.status === 200 && detailA.body.success === true, 'User A can view own ticket detail (HTTP 200)');
  assert(detailA.body.ticket.subject === 'Recharge coin balance pending', 'Ticket detail contains subject');

  // 1.9 IDOR Protection: User B CANNOT fetch User A's ticket
  const detailB = await request('GET', `/api/help/tickets/${ticketIdA}`, null, authHeaderB);
  assert(detailB.status === 403, 'IDOR Protection: User B denied access to User A ticket (HTTP 403 Forbidden)');

  // 1.10 User A sends reply message
  const msgRes = await request('POST', `/api/help/tickets/${ticketIdA}/messages`, {
    message: 'Here is my transaction reference: TXN-998822.',
  }, authHeaderA);
  assert(msgRes.status === 200 && msgRes.body.success === true, 'User A can post reply message (HTTP 200)');

  const repliesAfter = await pool.query(`SELECT * FROM popolive.ticket_replies WHERE ticket_id = $1 ORDER BY created_at ASC`, [ticketIdA]);
  assert(repliesAfter.rows.length === 2, 'Two messages now recorded in ticket_replies');

  console.log('\n--- 2. USER SETTINGS ---');

  // 2.1 Unauthenticated requests rejected
  const unauthGetSettings = await request('GET', '/api/settings');
  assert(unauthGetSettings.status === 401, 'GET /api/settings rejects unauthenticated requests (HTTP 401)');

  const unauthPatchSettings = await request('PATCH', '/api/settings', { language: 'ur' });
  assert(unauthPatchSettings.status === 401, 'PATCH /api/settings rejects unauthenticated requests (HTTP 401)');

  // 2.2 Retrieve settings with defaults preserved
  const getSettingsA = await request('GET', '/api/settings', null, authHeaderA);
  assert(getSettingsA.status === 200 && getSettingsA.body.success === true, 'GET /api/settings returns settings successfully');
  assert(getSettingsA.body.settings.language === 'en', 'Default language returned');
  assert(getSettingsA.body.settings.displayTheme === 'dark' || getSettingsA.body.displayTheme === 'dark', 'Display theme returned');
  assert(Boolean(getSettingsA.body.settings.notifications), 'Notification preferences object present');
  assert(Boolean(getSettingsA.body.settings.privacy), 'Privacy settings object present');

  // 2.3 Update settings
  const patchRes = await request('PATCH', '/api/settings', {
    language: 'ur',
    displayTheme: 'light',
    streamQuality: '1080p',
    notifications: {
      accountNotifications: true,
      promotionalNotifications: true,
    },
    privacy: {
      birthdayVisibility: 'friends',
    },
  }, authHeaderA);
  assert(patchRes.status === 200 && patchRes.body.success === true, 'PATCH /api/settings updates settings successfully (HTTP 200)');

  // 2.4 Verify persistence in DB
  const userCheck = await pool.query(`SELECT preferred_language, display_theme, stream_quality FROM popolive.users WHERE id = $1`, [userAId]);
  assert(userCheck.rows[0].preferred_language === 'ur', 'Language updated in popolive.users to ur');
  assert(userCheck.rows[0].display_theme === 'light', 'Display theme updated in popolive.users to light');
  assert(userCheck.rows[0].stream_quality === '1080p', 'Stream quality updated in popolive.users to 1080p');

  const notifCheck = await pool.query(`SELECT promotional_notifications FROM popolive.user_notification_settings WHERE user_id = $1`, [userAId]);
  assert(notifCheck.rows[0]?.promotional_notifications === true, 'Notification settings updated in user_notification_settings');

  const privCheck = await pool.query(`SELECT birthday_visibility FROM popolive.user_privacy_settings WHERE user_id = $1`, [userAId]);
  assert(privCheck.rows[0]?.birthday_visibility === 'friends', 'Privacy settings updated in user_privacy_settings');

  // 2.5 User B settings unchanged
  const userBCheck = await pool.query(`SELECT preferred_language FROM popolive.users WHERE id = $1`, [userBId]);
  assert(userBCheck.rows[0].preferred_language === 'en', 'User B settings untouched by User A update');

  console.log('\n--- 3. BLOCK LIST ---');

  // 3.1 Initial blacklist is empty
  const initialBlacklist = await request('GET', '/api/users/me/blacklist', null, authHeaderA);
  assert(initialBlacklist.status === 200, 'GET /api/users/me/blacklist returns HTTP 200');
  assert(initialBlacklist.body.blockedUsers.length === 0, 'Initial blacklist count is 0');

  // 3.2 Prevent self-blocking
  const selfBlock = await request('POST', `/api/users/${userAId}/block`, null, authHeaderA);
  assert(selfBlock.status === 400, 'POST /api/users/[userId]/block rejects self-blocking with HTTP 400');

  // 3.3 Seed mutual follow
  await pool.query(`
    INSERT INTO popolive.user_follows (follower_id, following_id, created_at)
    VALUES ($1, $2, NOW()), ($2, $1, NOW())
    ON CONFLICT DO NOTHING
  `, [userAId, userBId]);

  const followBefore = await pool.query(`SELECT * FROM popolive.user_follows WHERE (follower_id = $1 AND following_id = $2) OR (follower_id = $2 AND following_id = $1)`, [userAId, userBId]);
  assert(followBefore.rows.length === 2, 'Mutual follows seeded between User A and User B');

  // 3.4 Block User B
  const blockRes = await request('POST', `/api/users/${userBId}/block`, null, authHeaderA);
  assert(blockRes.status === 200 && blockRes.body.blocked === true, 'POST /api/users/[userId]/block blocks target user successfully');

  // 3.5 Verify follow relationships severed
  const followAfter = await pool.query(`SELECT * FROM popolive.user_follows WHERE (follower_id = $1 AND following_id = $2) OR (follower_id = $2 AND following_id = $1)`, [userAId, userBId]);
  assert(followAfter.rows.length === 0, 'Mutual follows severed immediately upon blocking');

  // 3.6 Verify block persistence
  const blockDb = await pool.query(`SELECT * FROM popolive.user_blocks WHERE blocker_id = $1 AND blocked_id = $2`, [userAId, userBId]);
  assert(blockDb.rows.length === 1, 'Block relationship persisted in popolive.user_blocks');

  // 3.7 Blacklist retrieval shows blocked user
  const listAfterBlock = await request('GET', '/api/users/me/blacklist', null, authHeaderA);
  assert(listAfterBlock.status === 200 && listAfterBlock.body.blockedUsers.length === 1, 'Blacklist shows 1 blocked user');
  assert(listAfterBlock.body.blockedUsers[0].id === userBId, 'Blocked user ID matches User B');

  // 3.8 Idempotent duplicate block
  const dupBlock = await request('POST', `/api/users/${userBId}/block`, null, authHeaderA);
  assert(dupBlock.status === 200, 'Duplicate block handled cleanly and idempotently');

  // 3.9 Unblock User B
  const unblockRes = await request('DELETE', `/api/users/${userBId}/block`, null, authHeaderA);
  assert(unblockRes.status === 200 && unblockRes.body.blocked === false, 'DELETE /api/users/[userId]/block unblocks user successfully');

  const blockDbAfter = await pool.query(`SELECT * FROM popolive.user_blocks WHERE blocker_id = $1 AND blocked_id = $2`, [userAId, userBId]);
  assert(blockDbAfter.rows.length === 0, 'Block row removed from popolive.user_blocks');

  console.log('\n--- 4. CLOSE ACCOUNT ---');

  // 4.1 Unauthenticated close account rejected
  const unauthClose = await request('POST', '/api/account/closure');
  assert(unauthClose.status === 401, 'POST /api/account/closure rejects unauthenticated requests (HTTP 401)');

  // 4.2 Close User A account
  const closeRes = await request('POST', '/api/account/closure', {
    reason: 'Testing complete lifecycle and automated closure QA',
  }, authHeaderA);
  assert(closeRes.status === 200 && closeRes.body.closed === true, 'POST /api/account/closure completes successfully (HTTP 200)');
  assert(closeRes.body.status === 'closed', 'Response confirms account status is closed');

  // 4.3 Soft delete verification: status is 'closed' in users table
  const userAAfterClose = await pool.query(`SELECT status FROM popolive.users WHERE id = $1`, [userAId]);
  assert(userAAfterClose.rows[0].status === 'closed', 'User record soft-deleted: status is closed in popolive.users');

  // 4.4 Active sessions revoked
  const sessionsRevoked = await pool.query(`SELECT is_revoked FROM popolive.sessions WHERE user_id = $1`, [userAId]);
  assert(sessionsRevoked.rows.every(s => s.is_revoked === true), 'All active sessions for closed user revoked (is_revoked = true)');

  // 4.5 Audit trail recorded in account_closure_requests
  const closureReqDb = await pool.query(`SELECT * FROM popolive.account_closure_requests WHERE user_id = $1`, [userAId]);
  assert(closureReqDb.rows.length >= 1, 'Closure request recorded in popolive.account_closure_requests');
  assert(closureReqDb.rows[0].status === 'completed', 'Closure request marked as completed');

  // 4.6 Audit log recorded in closure_audit_records
  const auditLogDb = await pool.query(`SELECT * FROM popolive.closure_audit_records WHERE user_id = $1`, [userAId]);
  assert(auditLogDb.rows.length >= 1, 'Audit log recorded in popolive.closure_audit_records');

  // 4.7 FINANCIAL LEDGER SAFETY: Wallets and transaction records preserved!
  const walletIntact = await pool.query(`SELECT coins, diamond_points FROM popolive.user_wallets WHERE user_id = $1`, [userAId]);
  assert(walletIntact.rows.length === 1, 'CRITICAL: user_wallets record is NOT deleted');
  assert(walletIntact.rows[0].coins === 50000, 'CRITICAL: coin balance intact (50,000 coins preserved)');
  assert(walletIntact.rows[0].diamond_points === 10000, 'CRITICAL: diamond points intact (10,000 points preserved)');

  // Cleanup test users
  await pool.query(`DELETE FROM popolive.ticket_replies WHERE sender_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.support_tickets WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.user_blocks WHERE blocker_id IN ($1, $2) OR blocked_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.user_follows WHERE follower_id IN ($1, $2) OR following_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.user_notification_settings WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.user_privacy_settings WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.closure_audit_records WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.account_closure_requests WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.user_wallets WHERE user_id IN ($1, $2)`, [userAId, userBId]);
  await pool.query(`DELETE FROM popolive.users WHERE id IN ($1, $2)`, [userAId, userBId]);

  await pool.end();

  console.log('\n================================================================');
  console.log(`B10 PROMPT 6 SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  pool.end();
  process.exit(1);
});
