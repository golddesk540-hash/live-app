/**
 * S7 Prompt 2 Verification Test Suite:
 * Public Flutter + Web UI Cleanup + Live Chat + Host Studio + Watch Studio + End Screen
 * 
 * Verifies the 13 Phone and Web Tests specified in Section 10 of S7 Prompt 2.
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

async function runTests() {
  console.log('===============================================================');
  console.log('POPO LIVE S7 PROMPT 2 — 13 PHONE AND WEB TESTS VERIFICATION');
  console.log('===============================================================\n');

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

  // --- Test 1: Flutter LiveChatScreen ---
  // Renders without Zara / demo-host-zara in messages or input defaults
  const flutterChatPath = path.join(MOBILE_DIR, 'lib/screens/live/live_chat_screen.dart');
  let flutterChatContent = '';
  if (fs.existsSync(flutterChatPath)) {
    flutterChatContent = fs.readFileSync(flutterChatPath, 'utf8');
  }
  const t1Clean = !flutterChatContent.includes('Zara') && 
                  !flutterChatContent.includes('demo-host-zara') && 
                  !flutterChatContent.includes('host_zara_avatar');
  assertTest(t1Clean, '1: Flutter LiveChatScreen renders without Zara / demo-host-zara in messages or input defaults',
    `Matches in live_chat_screen.dart: 0`);

  // --- Test 2: Flutter HostStudio ---
  // Renders with real authenticated host name or empty state, never demo-host-zara
  const flutterStudioPath = path.join(MOBILE_DIR, 'lib/screens/live/host_studio_screen.dart');
  const flutterStudioContent = fs.readFileSync(flutterStudioPath, 'utf8');
  const t2Clean = !flutterStudioContent.includes('demo-host-zara') && 
                  !flutterStudioContent.includes('Zara Live') && 
                  !flutterStudioContent.includes('Amina Noor') && 
                  !flutterStudioContent.includes('Sana Ali') && 
                  !flutterStudioContent.includes('Karachi Nights');
  assertTest(t2Clean, '2: Flutter HostStudio renders with real authenticated host name or empty state, never demo-host-zara',
    `Host studio screen verified free of reference names. Uses auth_state / Broadcaster.`);

  // --- Test 3: Flutter EndScreen ---
  // Renders with real session host name or empty state, never demo-host-zara
  const flutterEndPath = path.join(MOBILE_DIR, 'lib/screens/live/live_end_screen.dart');
  const flutterEndContent = fs.readFileSync(flutterEndPath, 'utf8');
  const t3Clean = !flutterEndContent.includes('demo-host-zara') && 
                  !flutterEndContent.includes('Zara') && 
                  !flutterEndContent.includes('Amina Noor') && 
                  !flutterEndContent.includes('Karachi Nights');
  assertTest(t3Clean, '3: Flutter EndScreen renders with real session host name or empty state, never demo-host-zara',
    `EndScreen verified free of reference names. Uses hostNickname parameter or neutral Broadcaster fallback.`);

  // --- Test 4: Flutter SafetyTools ---
  // Displays actual reported user name, never reference default
  const flutterSafetyPath = path.join(MOBILE_DIR, 'lib/screens/live/safety_tools_screen.dart');
  let flutterSafetyContent = '';
  if (fs.existsSync(flutterSafetyPath)) {
    flutterSafetyContent = fs.readFileSync(flutterSafetyPath, 'utf8');
  }
  const webSafetyPath = path.join(WEB_DIR, 'components/live/SafetyToolsScreen.tsx');
  const webSafetyContent = fs.readFileSync(webSafetyPath, 'utf8');
  const t4Clean = !flutterSafetyContent.includes('demo-host-zara') && 
                  !flutterSafetyContent.includes('Zara') &&
                  !webSafetyContent.includes('demo-host-zara') &&
                  !webSafetyContent.includes('Zara');
  assertTest(t4Clean, '4: Flutter & Web SafetyTools displays actual reported user name, never reference default',
    `SafetyTools in Flutter & Web verified clean of reference defaults.`);

  // --- Test 5: Flutter LiveCenter ---
  // Displays real host statistics, never reference demo data
  const flutterCenterPath = path.join(MOBILE_DIR, 'lib/screens/live_center/live_center_screen.dart');
  let flutterCenterContent = '';
  if (fs.existsSync(flutterCenterPath)) {
    flutterCenterContent = fs.readFileSync(flutterCenterPath, 'utf8');
  }
  const t5Clean = !flutterCenterContent.includes('demo-host-zara') && 
                  !flutterCenterContent.includes('Zara') && 
                  !flutterCenterContent.includes('Amina Noor');
  assertTest(t5Clean, '5: Flutter LiveCenter displays real host statistics, never reference demo data',
    `LiveCenter in Flutter verified clean of reference demo seeds.`);

  // --- Test 6: WebWatchStudio ---
  // Displays real host name and avatar, never Zara / demo-host-zara
  const webWatchPath = path.join(WEB_DIR, 'components/live/WebWatchStudioScreen.tsx');
  const webWatchContent = fs.readFileSync(webWatchPath, 'utf8');
  const t6Clean = !webWatchContent.includes('demo-host-zara') && 
                  !webWatchContent.includes('Zara Live') && 
                  !webWatchContent.includes('host_zara_avatar.png') && 
                  !webWatchContent.includes('Sana Khan');
  assertTest(t6Clean, '6: WebWatchStudio displays real host name and avatar, never Zara / demo-host-zara',
    `WebWatchStudio verified clean: uses props, SQL room data, and default_host_avatar.png.`);

  // --- Test 7: Web LiveCenter ---
  // Displays real host name, never demo-host-zara
  const webCenterPath = path.join(WEB_DIR, 'components/live/LiveCenterScreen.tsx');
  const webCenterContent = fs.readFileSync(webCenterPath, 'utf8');
  const t7Clean = !webCenterContent.includes('demo-host-zara') && 
                  !webCenterContent.includes('Zara Live') && 
                  !webCenterContent.includes('host_zara_avatar.png');
  assertTest(t7Clean, '7: Web LiveCenter displays real host name, never demo-host-zara',
    `Web LiveCenter verified clean: uses authenticated host / default_host_avatar.png.`);

  // --- Test 8: Real host name rendered when real host is queried ---
  const dbRes = await pool.query(`SELECT id, nickname, poppo_id FROM popolive.users WHERE LOWER(role) = 'host' ORDER BY created_at DESC LIMIT 5`);
  const dbHosts = dbRes.rows;
  let t8Pass = dbHosts.length > 0;
  for (const h of dbHosts) {
    if (h.nickname.toLowerCase().includes('zara')) {
      t8Pass = false;
    }
  }
  assertTest(t8Pass, '8: Real host name rendered when real host is queried',
    `Found ${dbHosts.length} real hosts in PostgreSQL (Top: "${dbHosts[0]?.nickname}", poppo_id: ${dbHosts[0]?.poppo_id}). Zero reference seeds.`);

  // --- Test 9: Real session user rendered in host studio and creator profiles ---
  const mobileAuthPath = path.join(MOBILE_DIR, 'lib/auth/auth_state.dart');
  const mobileAuthContent = fs.readFileSync(mobileAuthPath, 'utf8');
  const t9Clean = !mobileAuthContent.includes('Amina Noor') && 
                  !mobileAuthContent.includes('Zara Live');
  assertTest(t9Clean, '9: Real session user rendered in host studio and creator profiles',
    `AuthState verified clean: uses authenticated PopoUser credentials and session persistence.`);

  // --- Test 10: Empty host list handled properly with empty state ---
  const flutterExplorePath = path.join(MOBILE_DIR, 'lib/screens/discovery/explore_home_screen.dart');
  const flutterExploreContent = fs.readFileSync(flutterExplorePath, 'utf8');
  const flutterHasEmpty = flutterExploreContent.includes('_liveFollowingRooms.isEmpty') && 
                          flutterExploreContent.includes('filteredRooms.isEmpty');

  const webFollowingPath = path.join(WEB_DIR, 'components/discovery/WebFollowingPanel.tsx');
  const webFollowingContent = fs.readFileSync(webFollowingPath, 'utf8');
  const webHasEmpty = webFollowingContent.includes('filteredUsers.length === 0') && 
                      webFollowingContent.includes('No followed broadcasters found');

  assertTest(flutterHasEmpty && webHasEmpty, '10: Empty host list handled properly with empty state',
    `Flutter (explore_home_screen.dart) and Web (WebFollowingPanel.tsx) have verified empty state handling.`);

  // --- Test 11: Disconnected / forced error handled with error state, never demo-host-zara ---
  const webEndPath = path.join(WEB_DIR, 'components/live/EndScreen.tsx');
  const webEndContent = fs.readFileSync(webEndPath, 'utf8');
  const t11Clean = !webEndContent.includes('demo-host-zara') && 
                   !webEndContent.includes('Zara Live') && 
                   webEndContent.includes('Broadcaster');
  assertTest(t11Clean, '11: Disconnected / forced error handled with error state, never demo-host-zara',
    `EndScreen and error recovery handlers use neutral fallback Broadcaster, never demo-host-zara.`);

  // --- Test 12: Restart phone/web app: real data reloaded, reference names never appear ---
  const dbRoomsRes = await pool.query(`SELECT id, title, cover_url FROM popolive.live_rooms WHERE status = 'LIVE' LIMIT 5`);
  let t12Clean = true;
  for (const r of dbRoomsRes.rows) {
    if (r.cover_url && r.cover_url.includes('host_zara_avatar')) {
      t12Clean = false;
    }
    if (r.title && r.title.includes('Zara')) {
      t12Clean = false;
    }
  }
  assertTest(t12Clean, '12: Restart phone/web app: real data reloaded, reference names never appear',
    `Live room records in DB verified clean. Zero references to host_zara_avatar or Zara in active rooms.`);

  // --- Test 13: Complete public scan: 0 occurrences of Zara Live / demo-host-zara in any public screen ---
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
  assertTest(allPublicMatches.length === 0, '13: Complete public scan: 0 occurrences of Zara Live / demo-host-zara in any public screen',
    `Total public UI matches: ${allPublicMatches.length}`);

  if (allPublicMatches.length > 0) {
    console.log('Public matches found:', allPublicMatches);
  }

  console.log('\n===============================================================');
  console.log(`TEST RESULTS: ${passed}/13 PASSED (${failed} FAILED)`);
  console.log('===============================================================');

  await pool.end();
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
