/**
 * test-purple-web-panels.cjs
 * Comprehensive verification for Popo Live Web Panels & GoLive Redirect Purple Redesign (U6 / Prompt 02)
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const files = [
  'components/discovery/WebPartyPanel.tsx',
  'components/discovery/WebMessagePanel.tsx',
  'components/discovery/WebFollowingPanel.tsx',
  'components/discovery/WebProfilePanel.tsx',
  'components/discovery/GoLiveRedirectSheet.tsx',
];

const bannedPatterns = [
  { regex: /#FF1A6C/i, name: 'Neon pink (#FF1A6C)' },
  { regex: /#e0125c/i, name: 'Dark pink (#e0125c)' },
  { regex: /#FF2E7E/i, name: 'Hot pink (#FF2E7E)' },
  { regex: /#FF4D8D/i, name: 'Soft pink (#FF4D8D)' },
  { regex: /\bpink-\d+/i, name: 'Tailwind pink-*' },
  { regex: /\brose-\d+/i, name: 'Tailwind rose-*' },
];

let totalAssertions = 0;

console.log('--- POPO LIVE U6-P2 WEB PANELS VERIFICATION SUITE ---\n');

// 1. Verify 0 banned legacy pink/rose tokens in all 5 target files
for (const relPath of files) {
  const fullPath = path.join(__dirname, relPath);
  assert(fs.existsSync(fullPath), `Target file must exist: ${relPath}`);
  totalAssertions++;

  const content = fs.readFileSync(fullPath, 'utf8');

  for (const banned of bannedPatterns) {
    const match = content.match(banned.regex);
    assert(!match, `File ${relPath} must NOT contain ${banned.name}, but found match.`);
    totalAssertions++;
  }
  console.log(`[PASS] ${relPath}: 0 banned pink/rose tokens found.`);
}

// 2. Component-specific token checks
const partyContent = fs.readFileSync(path.join(__dirname, 'components/discovery/WebPartyPanel.tsx'), 'utf8');
assert(partyContent.includes('bg-primary') || partyContent.includes('from-primary'), 'WebPartyPanel must use primary purple');
assert(partyContent.includes('seats') || partyContent.includes('seat'), 'WebPartyPanel must retain seats structure');
assert(partyContent.includes('Popo ID') || partyContent.includes('poppoId') || partyContent.includes('party'), 'WebPartyPanel must retain party functionality');
totalAssertions += 3;
console.log('[PASS] WebPartyPanel purple tokens & functionality verified.');

const messageContent = fs.readFileSync(path.join(__dirname, 'components/discovery/WebMessagePanel.tsx'), 'utf8');
assert(messageContent.includes('bg-primary') && messageContent.includes('text-primary'), 'WebMessagePanel must use primary purple tokens');
assert(messageContent.includes('hover:bg-primaryDeep'), 'WebMessagePanel must use primaryDeep hover states');
assert(messageContent.includes('activeConversation') || messageContent.includes('conversations'), 'WebMessagePanel must retain conversation structure');
totalAssertions += 3;
console.log('[PASS] WebMessagePanel purple tokens & messaging structure verified.');

const followingContent = fs.readFileSync(path.join(__dirname, 'components/discovery/WebFollowingPanel.tsx'), 'utf8');
assert(followingContent.includes('bg-primary') || followingContent.includes('text-primary'), 'WebFollowingPanel must use primary purple');
assert(followingContent.includes('following') || followingContent.includes('followed'), 'WebFollowingPanel must retain following logic');
totalAssertions += 2;
console.log('[PASS] WebFollowingPanel purple tokens & following logic verified.');

const profileContent = fs.readFileSync(path.join(__dirname, 'components/discovery/WebProfilePanel.tsx'), 'utf8');
assert(profileContent.includes('bg-primary') || profileContent.includes('text-primary'), 'WebProfilePanel must use primary purple');
assert(profileContent.includes('from-primary to-primaryDeep'), 'WebProfilePanel must use purple gradient');
assert(profileContent.includes('poppoId'), 'WebProfilePanel must display Popo ID');
assert(profileContent.includes('wallet') && profileContent.includes('honor'), 'WebProfilePanel must retain all subviews');
totalAssertions += 4;
console.log('[PASS] WebProfilePanel purple tokens & subviews verified.');

const goLiveContent = fs.readFileSync(path.join(__dirname, 'components/discovery/GoLiveRedirectSheet.tsx'), 'utf8');
assert(goLiveContent.includes('bg-white') || goLiveContent.includes('border'), 'GoLiveRedirectSheet must use clean surface');
assert(goLiveContent.includes('bg-cta-gradient') || goLiveContent.includes('bg-primary'), 'GoLiveRedirectSheet must use purple action styling');
assert(goLiveContent.includes('/download'), 'GoLiveRedirectSheet must preserve /download redirect link');
totalAssertions += 3;
console.log('[PASS] GoLiveRedirectSheet styling & download link verified.');

console.log(`\n========================================`);
console.log(`ALL CHECKS PASSED: ${totalAssertions}/${totalAssertions} assertions verified cleanly!`);
console.log(`========================================\n`);
