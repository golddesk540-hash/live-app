const fs = require('fs');
const path = require('path');

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ [FAIL] ${message}`);
    throw new Error(message);
  } else {
    console.log(`✅ [PASS] ${message}`);
  }
}

console.log('=======================================================');
console.log('🧪 RUNNING POPO LIVE — U6 / PROMPT 01 VERIFICATION SUITE');
console.log('   Web Shell, WebTopNav & WebLeftRail Purple Redesign');
console.log('=======================================================\n');

const discoveryShellPath = path.join(__dirname, 'components', 'discovery', 'DiscoveryShell.tsx');
const webTopNavPath = path.join(__dirname, 'components', 'discovery', 'WebTopNav.tsx');
const webLeftRailPath = path.join(__dirname, 'components', 'discovery', 'WebLeftRail.tsx');
const liveRoomCardPath = path.join(__dirname, 'components', 'discovery', 'LiveRoomCard.tsx');

const shellContent = fs.readFileSync(discoveryShellPath, 'utf8');
const topNavContent = fs.readFileSync(webTopNavPath, 'utf8');
const leftRailContent = fs.readFileSync(webLeftRailPath, 'utf8');
const roomCardContent = fs.readFileSync(liveRoomCardPath, 'utf8');

// 1. DiscoveryShell Tests
console.log('\n--- 1. DiscoveryShell.tsx Checks ---');
assert(!shellContent.includes('#FF1A6C'), 'DiscoveryShell has 0 occurrences of old pink #FF1A6C');
assert(!shellContent.includes('#e0125c'), 'DiscoveryShell has 0 occurrences of old pink #e0125c');
assert(!shellContent.includes('bg-pink-'), 'DiscoveryShell has 0 occurrences of bg-pink-*');
assert(!shellContent.includes('text-[#FF1A6C]'), 'DiscoveryShell has 0 occurrences of text-[#FF1A6C]');
assert(shellContent.includes('bg-bgPage'), 'DiscoveryShell root uses approved bg-bgPage (#F4F0FA)');
assert(shellContent.includes('text-textPrimary'), 'DiscoveryShell uses approved text-textPrimary (#1A1228)');
assert(shellContent.includes('bg-primary/10 text-primary border border-primary/30'), 'DiscoveryShell filter chips use approved primary token');
assert(shellContent.includes('bg-liveBadge animate-pulse'), 'DiscoveryShell Live Now dot uses approved liveBadge (#FF2D55)');
assert(shellContent.includes('hover:border-primary/40'), 'DiscoveryShell creator cards use primary hover border');
assert(shellContent.includes('focus:border-primary'), 'DiscoveryShell search and modal input use primary focus');

// 2. WebTopNav Tests
console.log('\n--- 2. WebTopNav.tsx Checks ---');
assert(!topNavContent.includes('#FF1A6C'), 'WebTopNav has 0 occurrences of old pink #FF1A6C');
assert(!topNavContent.includes('ring-pink-100'), 'WebTopNav has 0 occurrences of ring-pink-100');
assert(!topNavContent.includes('border-pink-'), 'WebTopNav has 0 occurrences of border-pink-*');
assert(topNavContent.includes('focus:border-primary'), 'WebTopNav desktop search uses focus:border-primary');
assert(topNavContent.includes('focus:ring-primary/10'), 'WebTopNav desktop search uses focus:ring-primary/10');
assert(topNavContent.includes('bg-gradient-to-br from-bgPage to-purple-50/40 rounded-xl border border-divider'), 'WebTopNav user dropdown uses bgPage and border-divider');
assert(topNavContent.includes('Kigio') && topNavContent.includes('/assets/brand/kigio-logo.png'), 'WebTopNav maintains official Kigio Live branding');

// 3. WebLeftRail Tests
console.log('\n--- 3. WebLeftRail.tsx Checks ---');
assert(!leftRailContent.includes('#FF1A6C'), 'WebLeftRail has 0 occurrences of old pink #FF1A6C');
assert(leftRailContent.includes('text-primary'), 'WebLeftRail active item uses text-primary (#7B2BFF)');
assert(leftRailContent.includes('bg-primary/10 text-primary border border-primary/20'), 'WebLeftRail active item uses primary background and border');
assert(leftRailContent.includes('isActive ? \'text-primary font-bold\' : \'\''), 'WebLeftRail selected label explicitly uses text-primary font-bold');
assert(leftRailContent.includes('text-gray-600 hover:text-gray-950 hover:bg-gray-100/70'), 'WebLeftRail inactive items remain muted');
assert(leftRailContent.includes('/download') && leftRailContent.includes('/live') && leftRailContent.includes('/party') && leftRailContent.includes('/live?tab=following') && leftRailContent.includes('/inbox') && leftRailContent.includes('/profile'), 'WebLeftRail preserves all 6 canonical navigation destinations');

// 4. LiveRoomCard Tests
console.log('\n--- 4. LiveRoomCard.tsx Checks ---');
assert(!roomCardContent.includes('#FF1A6C'), 'LiveRoomCard has 0 occurrences of old pink #FF1A6C');
assert(!roomCardContent.includes('border-pink-300'), 'LiveRoomCard has 0 occurrences of border-pink-300');
assert(roomCardContent.includes('group-hover:border-primary/40'), 'LiveRoomCard card hover uses primary/40 border');
assert(roomCardContent.includes('bg-liveBadge text-white'), 'LiveRoomCard uses approved liveBadge (#FF2D55)');

console.log('\n🎉 ALL 19 WEB SHELL & NAVIGATION REDESIGN ASSERTIONS PASSED!\n');
