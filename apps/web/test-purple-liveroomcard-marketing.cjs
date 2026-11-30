/**
 * test-purple-liveroomcard-marketing.cjs
 * Comprehensive verification for Popo Live Web Live Room Cards & Marketing Button Consistency (U6 / Prompt 03)
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const files = [
  'components/discovery/LiveRoomCard.tsx',
  'app/page.tsx',
  'components/poppo/PoppoHeader.tsx',
];

let totalAssertions = 0;

console.log('--- POPO LIVE U6-P3 LIVEROOMCARD & MARKETING BUTTONS VERIFICATION SUITE ---\n');

// 1. Verify files exist
for (const relPath of files) {
  const fullPath = path.join(__dirname, relPath);
  assert(fs.existsSync(fullPath), `Target file must exist: ${relPath}`);
  totalAssertions++;
}
console.log('[PASS] All 3 target files exist on disk.');

// 2. LiveRoomCard.tsx checks
const cardPath = path.join(__dirname, 'components/discovery/LiveRoomCard.tsx');
const cardContent = fs.readFileSync(cardPath, 'utf8');

// 2a. Zero banned legacy pinks
const bannedInCard = [/#FF1A6C/i, /#e0125c/i, /\bpink-\d+/i, /\brose-\d+/i];
for (const b of bannedInCard) {
  assert(!cardContent.match(b), `LiveRoomCard must not contain banned pink: ${b}`);
  totalAssertions++;
}
console.log('[PASS] LiveRoomCard contains 0 banned pink or rose tokens.');

// 2b. Approved purple styling and tokens
assert(cardContent.includes('group-hover:border-primary'), 'LiveRoomCard must have purple hover border');
assert(cardContent.includes('group-hover:shadow-primary/10'), 'LiveRoomCard must have subtle purple shadow glow on hover');
assert(cardContent.includes('group-hover:text-primary'), 'LiveRoomCard host name must highlight purple on card hover');
assert(cardContent.includes('border-divider'), 'LiveRoomCard must use approved divider border');
assert(cardContent.includes('text-textPrimary'), 'LiveRoomCard must use approved textPrimary token');
assert(cardContent.includes('text-textSecondary'), 'LiveRoomCard must use approved textSecondary token');
totalAssertions += 6;
console.log('[PASS] LiveRoomCard uses approved purple and typography tokens.');

// 2c. Keyboard focus states & accessibility
assert(cardContent.includes('focus-visible:ring-2 focus-visible:ring-primary'), 'LiveRoomCard must have purple focus-visible ring');
assert(cardContent.includes('role="button"'), 'LiveRoomCard must have role="button"');
assert(cardContent.includes('tabIndex={0}'), 'LiveRoomCard must have tabIndex={0} for keyboard navigation');
assert(cardContent.includes("e.key === 'Enter'") && cardContent.includes("e.key === ' '"), 'LiveRoomCard must handle Enter and Space keys');
totalAssertions += 4;
console.log('[PASS] LiveRoomCard keyboard accessibility & focus states verified.');

// 2d. CRITICAL REQUIREMENT: Host name position UNDER the card/image container
const cardContainerIndex = cardContent.indexOf('PORTRAIT CARD CONTAINER');
const hostBelowIndex = cardContent.indexOf('HOST INFORMATION & ROOM TITLE BELOW THE CARD');
const hostNameRenderIndex = cardContent.lastIndexOf('{hostName}');

assert(cardContainerIndex !== -1, 'Must have portrait card container comment');
assert(hostBelowIndex !== -1, 'Must have host info below card comment');
assert(hostBelowIndex > cardContainerIndex, 'Host information must be structured AFTER the portrait card container');
assert(hostNameRenderIndex > hostBelowIndex, 'Host name render must occur inside the below-card section');
totalAssertions += 4;
console.log('[PASS] CRITICAL REQUIREMENT VERIFIED: Host name remains UNDER the LiveRoomCard image/card.');

// 2e. Preserved properties & navigation
assert(cardContent.includes('liveBadge'), 'LiveRoomCard must preserve live badge');
assert(cardContent.includes('viewerDisplay'), 'LiveRoomCard must preserve viewer display');
assert(cardContent.includes('MoreVertical'), 'LiveRoomCard must preserve 3-dots action menu');
assert(cardContent.includes('targetUrl') && cardContent.includes('/live/room/'), 'LiveRoomCard must preserve /live/room/ destination');
totalAssertions += 4;
console.log('[PASS] LiveRoomCard structure, room ID, and navigation preserved.');

// 3. Marketing Homepage (app/page.tsx)
const pagePath = path.join(__dirname, 'app/page.tsx');
const pageContent = fs.readFileSync(pagePath, 'utf8');

// 3a. Primary marketing button "Explore Live Streams"
assert(pageContent.includes('bg-cta-gradient'), 'Marketing page Explore button must use approved purple cta-gradient');
assert(pageContent.includes('shadow-purple-500/20'), 'Marketing page Explore button must have purple shadow glow');
assert(pageContent.includes('focus-visible:ring-primary'), 'Marketing page Explore button must have purple focus ring');
totalAssertions += 3;
console.log('[PASS] Marketing homepage primary CTA uses approved purple cta-gradient and focus ring.');

// 3b. "Get Coins To Send" button on gift cards
assert(pageContent.includes('Get Coins To Send'), 'Marketing page must preserve "Get Coins To Send" label');
assert(pageContent.includes('bg-primary/10') && pageContent.includes('text-primary'), 'Get Coins To Send button must use purple styling');
assert(pageContent.includes('hover:bg-primary') && pageContent.includes('hover:text-white'), 'Get Coins To Send button must have purple hover state');
totalAssertions += 3;
console.log('[PASS] Marketing homepage Get Coins button uses approved purple styling and hover state.');

// 3c. Coin Top Up CTA Banner
assert(pageContent.includes('from-primary via-purple-700 to-primaryDeep'), 'Coin Top Up banner must use approved purple gradient');
assert(pageContent.includes('Go To Recharge →'), 'Must preserve Go To Recharge link label');
totalAssertions += 2;
console.log('[PASS] Coin Top Up CTA banner uses approved purple gradient.');

// 3d. Gift category tab pills
assert(pageContent.includes('bg-primary text-white shadow-xs'), 'Active gift category tab must use approved primary purple');
totalAssertions += 1;
console.log('[PASS] Gift category tabs use approved primary purple styling.');

// 3e. Marketing structure preserved
assert(pageContent.includes('PoppoHeader'), 'Marketing page must retain PoppoHeader');
assert(pageContent.includes('PoppoFooter'), 'Marketing page must retain PoppoFooter');
assert(pageContent.includes('DownloadAppSection'), 'Marketing page must retain DownloadAppSection');
assert(pageContent.includes('FROM') && pageContent.includes('STRANGERS'), 'Marketing hero section must remain intact');
totalAssertions += 4;
console.log('[PASS] Marketing homepage hero, sections, and architecture strictly preserved.');

// 4. PoppoHeader (components/poppo/PoppoHeader.tsx)
const headerPath = path.join(__dirname, 'components/poppo/PoppoHeader.tsx');
const headerContent = fs.readFileSync(headerPath, 'utf8');

// 4a. Header Get Coins button
assert(headerContent.includes('Get Coins'), 'PoppoHeader must retain Get Coins link');
assert(headerContent.includes('bg-primary/10') || headerContent.includes('bg-primary'), 'PoppoHeader Get Coins must use purple styling');
assert(headerContent.includes('focus-visible:ring-primary'), 'PoppoHeader Get Coins must have purple focus ring');
totalAssertions += 3;
console.log('[PASS] PoppoHeader Get Coins link uses approved purple styling.');

// 4b. Header Log In CTA button
assert(headerContent.includes('bg-primary hover:bg-primaryDeep'), 'PoppoHeader Log In button must use purple primary and primaryDeep hover');
assert(headerContent.includes('focus-visible:ring-primary'), 'PoppoHeader Log In button must have purple focus ring');
totalAssertions += 2;
console.log('[PASS] PoppoHeader Log In primary button uses approved purple styling and focus states.');

console.log(`\n========================================`);
console.log(`ALL CHECKS PASSED: ${totalAssertions}/${totalAssertions} assertions verified cleanly!`);
console.log(`========================================\n`);
