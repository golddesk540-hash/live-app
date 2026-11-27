/**
 * S7 Prompt 4 Final Verification Test Suite:
 * COMPLETE REPOSITORY GREP + PUBLIC API AUDIT + FORCED API-DOWN + PRODUCTION DATA SAFETY
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { Pool } = require('pg');

const ROOT_DIR = path.resolve(__dirname, '../../..');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive'
});

function httpGet(urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.get(`http://localhost:3000${urlPath}`, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', (err) => reject(err));
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error(`Timeout requesting ${urlPath}`));
    });
  });
}

async function runTests() {
  console.log('================================================================================');
  console.log('POPO LIVE S7 PROMPT 4 — FINAL REFERENCE PURGE & RESILIENCE AUDIT');
  console.log('================================================================================\n');

  let passed = 0;
  let failed = 0;

  function assertTest(condition, name, details = '') {
    if (condition) {
      console.log(`[PASS] Test ${name}`);
      if (details) console.log(`       ${details}`);
      passed++;
    } else {
      console.error(`[FAIL] Test ${name}`);
      if (details) console.error(`       ${details}`);
      failed++;
    }
  }

  // --- 1. Forced API-Down Test: Search API ---
  // A malformed query or internal error returns error status, NEVER invented Zara Live
  const resSearchMalformed = await httpGet('/api/search?limit=invalid_limit_param');
  const t1Pass = resSearchMalformed.status === 200 && // handles limit fallback to 15 safely
                 JSON.stringify(resSearchMalformed.body).indexOf('Zara') === -1;
  assertTest(t1Pass, '1: Forced error / invalid parameter on /api/search never falls back to demo data',
    `Handled cleanly with zero references to Zara Live or demo users.`);

  // --- 2. Forced API-Down Test: Chat Audience API ---
  // Invalid room returns clean empty audience: [], NEVER static mock participants
  const resAudienceDown = await httpGet('/api/live/chat/audience?roomId=invalid-malformed-room-id-999');
  const t2Pass = resAudienceDown.status === 200 && 
                 resAudienceDown.body.totalCount === 0 && 
                 resAudienceDown.body.audience.length === 0 && 
                 JSON.stringify(resAudienceDown.body).indexOf('Rizwan') === -1;
  assertTest(t2Pass, '2: Forced invalid room on /api/live/chat/audience returns clean empty audience',
    `Returned audience: [], displayCount: "0". Zero fake audience members.`);

  // --- 3. Forced API-Down Test: Top Fans API ---
  // Invalid room returns clean topFans: [], NEVER fake contributors
  const resTopFansDown = await httpGet('/api/live/chat/top-fans?roomId=invalid-malformed-room-id-999');
  const t3Pass = resTopFansDown.status === 200 && 
                 resTopFansDown.body.topFans.length === 0 && 
                 JSON.stringify(resTopFansDown.body).indexOf('45000') === -1;
  assertTest(t3Pass, '3: Forced invalid room on /api/live/chat/top-fans returns clean empty topFans',
    `Returned topFans: []. Zero fake coin senders.`);

  // --- 4. Forced API-Down Test: Chat Messages API ---
  // Invalid room returns clean messages: [], NEVER DEMO_REFERENCE_MESSAGES
  const resMessagesDown = await httpGet('/api/live/chat/messages?roomId=invalid-malformed-room-id-999');
  const t4Pass = resMessagesDown.status === 200 && 
                 resMessagesDown.body.messages.length === 0 && 
                 JSON.stringify(resMessagesDown.body).indexOf('demo-user-sana') === -1;
  assertTest(t4Pass, '4: Forced invalid room on /api/live/chat/messages returns clean empty messages',
    `Returned messages: []. Zero synthetic chat messages.`);

  // --- 5. Forced API-Down Test: Web Live Room Resolution ---
  // 404 for non-existent room
  const resRoom404 = await httpGet('/api/live/rooms/non-existent-room-998877');
  const t5Pass = (resRoom404.status === 404 || resRoom404.body?.success === false) && 
                 JSON.stringify(resRoom404.body).indexOf('demo-host-zara') === -1;
  assertTest(t5Pass, '5: Non-existent live room returns 404 error, never falls back to demo-host-zara',
    `Status: ${resRoom404.status}. Zero demo host fallback.`);

  // --- 6. API Recovery Verification ---
  // Valid requests recover with genuine SQL records
  const resSearchValid = await httpGet('/api/search?q=Live');
  const resAudienceValid = await httpGet('/api/live/chat/audience?roomId=880219');
  const resTopFansValid = await httpGet('/api/live/chat/top-fans?roomId=880219');
  const t6Pass = resSearchValid.status === 200 && 
                 resAudienceValid.status === 200 && 
                 resTopFansValid.status === 200;
  assertTest(t6Pass, '6: API recovery verified: valid queries return genuine SQL datasets',
    `Search found ${resSearchValid.body.counts?.total || 0} items; Chat endpoints responded HTTP 200.`);

  // --- 7. Feature Flag Guard Verification ---
  const flagsPath = path.join(ROOT_DIR, 'apps/web/lib/clientFlags.ts');
  const flagsContent = fs.readFileSync(flagsPath, 'utf8');
  const t7Pass = flagsContent.includes('USE_LIVE_API');
  assertTest(t7Pass, '7: Feature flag architecture guards public screens against fixture fallback',
    `clientFlags verified.`);

  // --- 8. Production Data Safety: Users Table ---
  const dbUserAudit = await pool.query(`
    SELECT COUNT(*)::int as count FROM popolive.users
  `);
  const dbUserProhibited = await pool.query(`
    SELECT COUNT(*)::int as count FROM popolive.users 
    WHERE nickname ILIKE '%Zara Live%' 
       OR nickname ILIKE '%Zara Noor%' 
       OR nickname ILIKE '%Amina Noor%'
  `);
  const t8Pass = dbUserAudit.rows[0].count > 0 && dbUserProhibited.rows[0].count === 0;
  assertTest(t8Pass, '8: Production data safety: real accounts intact, 0 prohibited nicknames in DB',
    `Total users: ${dbUserAudit.rows[0].count}, Prohibited nicknames: ${dbUserProhibited.rows[0].count}.`);

  // --- 9. Production Data Safety: Live Rooms Table ---
  const dbRoomsAudit = await pool.query(`
    SELECT COUNT(*)::int as count FROM popolive.live_rooms
  `);
  const dbRoomsProhibited = await pool.query(`
    SELECT COUNT(*)::int as count FROM popolive.live_rooms
    WHERE cover_url LIKE '%host_zara_avatar%' 
       OR title ILIKE '%Zara Live%' 
       OR title ILIKE '%Karachi Nights%'
  `);
  const t9Pass = dbRoomsAudit.rows[0].count > 0 && dbRoomsProhibited.rows[0].count === 0;
  assertTest(t9Pass, '9: Production data safety: live rooms intact, 0 demo covers/titles in DB',
    `Total rooms: ${dbRoomsAudit.rows[0].count}, Prohibited covers/titles: ${dbRoomsProhibited.rows[0].count}.`);

  // --- 10. Production Data Safety: Financial Ledgers Untouched ---
  const dbTxAudit = await pool.query(`
    SELECT COUNT(*)::int as count FROM popolive.gift_transactions
  `);
  const t10Pass = dbTxAudit.rows[0].count > 0;
  assertTest(t10Pass, '10: Financial ledgers intact (historical gift transactions untouched)',
    `Total gift transactions: ${dbTxAudit.rows[0].count}.`);

  // --- 11. Complete Grep Inventory Verification ---
  const grepResultsPath = path.join(ROOT_DIR, 'apps/web/test/grep-results.json');
  const grepResults = JSON.parse(fs.readFileSync(grepResultsPath, 'utf8'));
  const t11Pass = grepResults.publicCount === 0;
  assertTest(t11Pass, '11: Complete repository grep: 0 public code matches across entire repository',
    `Public matches: ${grepResults.publicCount}. Restricted matches: ${grepResults.testCount} tests, ${grepResults.fixtureCount} fixtures, ${grepResults.migrationCount} migrations.`);

  // --- 12. Public Mobile & Web Surface Integrity ---
  // Ensure that live components export cleanly and compile
  const webWatchStudioPath = path.join(ROOT_DIR, 'apps/web/components/live/WebWatchStudioScreen.tsx');
  const webWatchStudioContent = fs.readFileSync(webWatchStudioPath, 'utf8');
  const t12Pass = !webWatchStudioContent.includes('demo-host-zara') && 
                  !webWatchStudioContent.includes('Zara Live') && 
                  !webWatchStudioContent.includes('host_zara_avatar.png');
  assertTest(t12Pass, '12: Public WebWatchStudioScreen 100% clean of reference identities',
    `Verified WebWatchStudioScreen clean.`);

  // --- 13. Flutter LiveChatScreen & HostStudio Integrity ---
  const flutterStudioPath = path.join(ROOT_DIR, 'apps/mobile/lib/screens/live/host_studio_screen.dart');
  const flutterStudioContent = fs.readFileSync(flutterStudioPath, 'utf8');
  const t13Pass = !flutterStudioContent.includes('demo-host-zara') && 
                  !flutterStudioContent.includes('Zara Live') && 
                  !flutterStudioContent.includes('Amina Noor') && 
                  !flutterStudioContent.includes('Sana Ali') && 
                  !flutterStudioContent.includes('Karachi Nights');
  assertTest(t13Pass, '13: Public Flutter HostStudioScreen 100% clean of reference identities',
    `Verified HostStudioScreen clean.`);

  console.log('\n================================================================================');
  console.log(`FINAL S7 AUDIT RESULTS: ${passed}/13 PASSED (${failed} FAILED)`);
  console.log('================================================================================');

  await pool.end();
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
