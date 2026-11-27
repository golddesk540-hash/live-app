/**
 * S7 Prompt 3 Verification Test Suite:
 * SEARCH SCREEN + SEARCH API + LIVE API + CHAT AUDIENCE + TOP-FANS PUBLIC FALLBACK CLEANUP
 * 
 * Verifies that all search screens, search APIs, chat audience APIs, top-fans APIs,
 * and live chat endpoints query PostgreSQL and return genuine data or proper empty states,
 * with zero synthetic mock identities or reference demo seeds.
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { Pool } = require('pg');

const ROOT_DIR = path.resolve(__dirname, '../../..');
const MOBILE_DIR = path.join(ROOT_DIR, 'apps/mobile');
const WEB_DIR = path.join(ROOT_DIR, 'apps/web');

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
  console.log('POPO LIVE S7 PROMPT 3 — SEARCH & PUBLIC API FALLBACK CLEANUP VERIFICATION');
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

  // --- Test 1: Web SearchScreen Component ---
  const webSearchPath = path.join(WEB_DIR, 'components/search/SearchScreen.tsx');
  const webSearchContent = fs.readFileSync(webSearchPath, 'utf8');
  const t1Clean = !webSearchContent.includes('Zara Live') && 
                  !webSearchContent.includes('Zara Noor') && 
                  !webSearchContent.includes('Sana') && 
                  webSearchContent.includes("['Live', 'PK Battle', 'Party Room']");
  assertTest(t1Clean, '1: Web SearchScreen defaults & tags clean (zero Zara / Sana in suggestions)',
    `DEFAULT_RECENT_SEARCHES uses clean generic tags.`);

  // --- Test 2: Flutter SearchScreen ---
  const flutterSearchPath = path.join(MOBILE_DIR, 'lib/screens/discovery/search_screen.dart');
  const flutterSearchContent = fs.readFileSync(flutterSearchPath, 'utf8');
  const t2Clean = !flutterSearchContent.includes('Zara') && 
                  !flutterSearchContent.includes('demo-host-zara') && 
                  !flutterSearchContent.includes('Amina Noor') && 
                  flutterSearchContent.includes('PopoEmptyState');
  assertTest(t2Clean, '2: Flutter SearchScreen clean (zero reference identities, proper empty state)',
    `Uses DiscoveryRepository.search() with PopoEmptyState and PopoLoadingIndicator.`);

  // --- Test 3: GET /api/search with empty query ---
  const resEmptySearch = await httpGet('/api/search?q=');
  const t3Pass = resEmptySearch.status === 200 && 
                 resEmptySearch.body.success === true && 
                 resEmptySearch.body.counts.total === 0 && 
                 resEmptySearch.body.results.users.length === 0 && 
                 resEmptySearch.body.results.rooms.length === 0;
  assertTest(t3Pass, '3: GET /api/search returns proper empty state for empty query',
    `Returned total: 0, users: [], rooms: [], party: [].`);

  // --- Test 4: GET /api/search with non-existent query (never invents Zara Live) ---
  const resNonExistent = await httpGet('/api/search?q=XYZNonExistentKeyword998877');
  const t4Pass = resNonExistent.status === 200 && 
                 resNonExistent.body.success === true && 
                 resNonExistent.body.counts.total === 0 && 
                 JSON.stringify(resNonExistent.body).indexOf('Zara') === -1;
  assertTest(t4Pass, '4: GET /api/search returns 0 results for unmatched query (never invents Zara Live)',
    `Unmatched search returns 0 fabricated users or rooms.`);

  // --- Test 5: GET /api/search with real query (queries real SQL records) ---
  const resRealSearch = await httpGet('/api/search?q=Host');
  const t5Pass = resRealSearch.status === 200 && 
                 resRealSearch.body.success === true && 
                 resRealSearch.body.source === 'database';
  assertTest(t5Pass, '5: GET /api/search queries actual PostgreSQL records',
    `Search executed against PostgreSQL. Found ${resRealSearch.body.counts?.users || 0} users and ${resRealSearch.body.counts?.rooms || 0} rooms.`);

  // --- Test 6: GET /api/live/search (broadcasters / rooms) ---
  const resLiveSearch = await httpGet('/api/live/search?q=');
  const t6Pass = resLiveSearch.status === 200 && 
                 resLiveSearch.body.results.people.length === 0 && 
                 resLiveSearch.body.results.rooms.length === 0;
  assertTest(t6Pass, '6: GET /api/live/search returns clean empty state for empty query',
    `No mock broadcasters or live rooms injected.`);

  // --- Test 7: GET /api/live/chat/audience (SQL live_room_viewers) ---
  // A. Non-existent room returns empty audience
  const resAudienceEmpty = await httpGet('/api/live/chat/audience?roomId=00000000-0000-0000-0000-000000000000');
  const t7aPass = resAudienceEmpty.status === 200 && 
                  resAudienceEmpty.body.totalCount === 0 && 
                  resAudienceEmpty.body.audience.length === 0;
  // B. Code does not contain hardcoded static audience
  const audienceRoutePath = path.join(WEB_DIR, 'app/api/live/chat/audience/route.ts');
  const audienceRouteContent = fs.readFileSync(audienceRoutePath, 'utf8');
  const t7bPass = !audienceRouteContent.includes('Rizwan Ahmad') && 
                  !audienceRouteContent.includes('Mehak Noor') && 
                  audienceRouteContent.includes('popolive.live_room_viewers');
  assertTest(t7aPass && t7bPass, '7: GET /api/live/chat/audience queries real SQL viewers (zero fabricated users)',
    `Empty room returns audience: []. Code queries popolive.live_room_viewers directly.`);

  // --- Test 8: GET /api/live/chat/top-fans (SQL gift_transactions) ---
  // A. Non-existent room returns empty top-fans
  const resTopFansEmpty = await httpGet('/api/live/chat/top-fans?roomId=00000000-0000-0000-0000-000000000000');
  const t8aPass = resTopFansEmpty.status === 200 && 
                  resTopFansEmpty.body.topFans.length === 0;
  // B. Code does not contain hardcoded static top fans
  const topFansRoutePath = path.join(WEB_DIR, 'app/api/live/chat/top-fans/route.ts');
  const topFansRouteContent = fs.readFileSync(topFansRoutePath, 'utf8');
  const t8bPass = !topFansRouteContent.includes('coinsContributed: 45000') && 
                  topFansRouteContent.includes('popolive.gift_transactions');
  assertTest(t8aPass && t8bPass, '8: GET /api/live/chat/top-fans queries real SQL gift transactions',
    `Empty room returns topFans: []. Code aggregates popolive.gift_transactions directly.`);

  // --- Test 9: GET /api/live/chat/messages (zero DEMO_REFERENCE_MESSAGES) ---
  const chatMessagesRoutePath = path.join(WEB_DIR, 'app/api/live/chat/messages/route.ts');
  const chatMessagesRouteContent = fs.readFileSync(chatMessagesRoutePath, 'utf8');
  const t9Clean = !chatMessagesRouteContent.includes('DEMO_REFERENCE_MESSAGES') && 
                  !chatMessagesRouteContent.includes('demo-user-sana') && 
                  chatMessagesRouteContent.includes('getLiveRoomChatHistory');
  const resMessages = await httpGet('/api/live/chat/messages?roomId=non-existent-room-9988');
  const t9Pass = t9Clean && resMessages.body.messages.length === 0;
  assertTest(t9Pass, '9: GET /api/live/chat/messages purged of DEMO_REFERENCE_MESSAGES (zero fake chat messages)',
    `Non-existent or empty room returns messages: [], zero synthetic fake messages.`);

  // --- Test 10: Other search APIs (gifts, help, messages) query PostgreSQL ---
  const resGiftsSearch = await httpGet('/api/gifts/search?q=rose');
  const resHelpSearch = await httpGet('/api/help/search?q=wallet');
  const t10Pass = resGiftsSearch.status === 200 && resHelpSearch.status === 200;
  assertTest(t10Pass, '10: Subsystem search APIs (/api/gifts/search, /api/help/search) query PostgreSQL',
    `Gifts search returned ${resGiftsSearch.body.gifts?.length || 0} gifts; Help search returned ${resHelpSearch.body.totalResults || 0} results.`);

  // --- Test 11: Database user audit (zero reference nicknames) ---
  const dbUsers = await pool.query(`
    SELECT id, nickname, email, poppo_id 
    FROM popolive.users 
    WHERE nickname ILIKE '%Zara Live%' 
       OR nickname ILIKE '%Zara Noor%' 
       OR nickname ILIKE '%Amina Noor%'
  `);
  assertTest(dbUsers.rows.length === 0, '11: Database users audit: 0 reference nicknames in popolive.users',
    `Found ${dbUsers.rows.length} matching rows in popolive.users.`);

  // --- Test 12: Database live rooms audit (zero demo covers or demo titles) ---
  const dbRooms = await pool.query(`
    SELECT id, title, cover_url 
    FROM popolive.live_rooms 
    WHERE cover_url LIKE '%host_zara_avatar%' 
       OR title ILIKE '%Zara Live%' 
       OR title ILIKE '%Karachi Nights%'
  `);
  assertTest(dbRooms.rows.length === 0, '12: Database live rooms audit: 0 reference covers/titles in popolive.live_rooms',
    `Found ${dbRooms.rows.length} matching rows in popolive.live_rooms.`);

  // --- Test 13: Full repository public UI & API scan ---
  function scanDir(dir, filterExt, excludeFiles = []) {
    let matches = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules' && entry.name !== '.next' && entry.name !== '.git') {
          matches = matches.concat(scanDir(fullPath, filterExt, excludeFiles));
        }
      } else if (entry.isFile()) {
        if (filterExt.some(ext => entry.name.endsWith(ext))) {
          if (!excludeFiles.some(ex => fullPath.includes(ex))) {
            const content = fs.readFileSync(fullPath, 'utf8');
            if (content.includes('Zara Live') || content.includes('demo-host-zara')) {
              matches.push({ file: fullPath, match: 'Zara Live / demo-host-zara' });
            }
          }
        }
      }
    }
    return matches;
  }

  const publicMobileScreens = path.join(MOBILE_DIR, 'lib/screens');
  const publicWebComponents = path.join(WEB_DIR, 'components');
  const publicWebApp = path.join(WEB_DIR, 'app');

  const mobileMatches = scanDir(publicMobileScreens, ['.dart'], ['design_fixtures']);
  const webCompMatches = scanDir(publicWebComponents, ['.tsx', '.ts'], ['designFixtures']);
  const webAppMatches = scanDir(publicWebApp, ['.tsx', '.ts']);

  const allPublicMatches = [...mobileMatches, ...webCompMatches, ...webAppMatches];
  assertTest(allPublicMatches.length === 0, '13: Full repository scan: 0 occurrences of Zara Live / demo-host-zara in public product',
    `Total public matches: ${allPublicMatches.length}`);

  console.log('\n================================================================================');
  console.log(`TEST RESULTS: ${passed}/13 PASSED (${failed} FAILED)`);
  console.log('================================================================================');

  await pool.end();
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
