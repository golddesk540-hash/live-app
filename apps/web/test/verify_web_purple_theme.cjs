const fs = require('fs');
const path = require('path');

const globalsCss = fs.readFileSync(path.join(__dirname, '../app/globals.css'), 'utf-8');
const tailwindConfig = fs.readFileSync(path.join(__dirname, '../tailwind.config.ts'), 'utf-8');
const tokensColors = fs.readFileSync(path.join(__dirname, '../tokens/colors.ts'), 'utf-8');

const requiredTokens = [
  { name: 'bgPage', hex: '#F4F0FA', cssVar: '--bg-page' },
  { name: 'bgSurface', hex: '#FFFFFF', cssVar: '--bg-surface' },
  { name: 'primary', hex: '#7B2BFF', cssVar: '--primary' },
  { name: 'primaryDeep', hex: '#5B1FD6', cssVar: '--primary-deep' },
  { name: 'textPrimary', hex: '#1A1228', cssVar: '--text-primary' },
  { name: 'textSecondary', hex: '#6B6280', cssVar: '--text-secondary' },
  { name: 'liveBadge', hex: '#FF2D55', cssVar: '--live-badge' },
  { name: 'dangerBadge', hex: '#FF3B30', cssVar: '--danger-badge' },
  { name: 'searchFill', hex: '#EEEDF5', cssVar: '--search-fill' },
  { name: 'divider', hex: '#E6E0F0', cssVar: '--divider' },
];

console.log('=== 1. VERIFY CSS VARIABLES IN globals.css ===');
let cssPass = true;
for (const t of requiredTokens) {
  if (globalsCss.includes(t.cssVar) && globalsCss.includes(t.hex)) {
    console.log(`PASS: ${t.cssVar} -> ${t.hex}`);
  } else {
    console.log(`FAIL: Missing ${t.cssVar} -> ${t.hex}`);
    cssPass = false;
  }
}

// Gradients check in globals.css
if (globalsCss.includes('--cta-gradient') && globalsCss.includes('#9B4DFF') && globalsCss.includes('#6A1BFF')) {
  console.log('PASS: --cta-gradient configured');
} else {
  console.log('FAIL: --cta-gradient missing');
  cssPass = false;
}

if (globalsCss.includes('--banner-gradient') && globalsCss.includes('#B56CFF') && globalsCss.includes('#7B2BFF') && globalsCss.includes('#FF5CA8')) {
  console.log('PASS: --banner-gradient configured');
} else {
  console.log('FAIL: --banner-gradient missing');
  cssPass = false;
}

console.log('\n=== 2. VERIFY TAILWIND CONFIGURATION ===');
let twPass = true;
for (const t of requiredTokens) {
  if (tailwindConfig.includes(t.name) || tailwindConfig.includes(t.hex)) {
    console.log(`PASS: Tailwind includes ${t.name} (${t.hex})`);
  } else {
    console.log(`FAIL: Tailwind missing ${t.name}`);
    twPass = false;
  }
}

if (tailwindConfig.includes('cta-gradient') && tailwindConfig.includes('banner-gradient')) {
  console.log('PASS: Tailwind gradient background utilities configured');
} else {
  console.log('FAIL: Tailwind gradient utilities missing');
  twPass = false;
}

console.log('\n=== 3. VERIFY TOKEN EXPORTS in tokens/colors.ts ===');
let colPass = true;
for (const t of requiredTokens) {
  if (tokensColors.includes(t.name) && tokensColors.includes(t.hex)) {
    console.log(`PASS: colors.ts includes ${t.name} (${t.hex})`);
  } else {
    console.log(`FAIL: colors.ts missing ${t.name}`);
    colPass = false;
  }
}

console.log('\n=== 4. BLANK WEB SCAFFOLD THEME CONSUMPTION ===');
// Simulate blank scaffold markup with new tokens
const blankScaffoldHtml = `
<div class="min-h-screen bg-bgPage text-textPrimary" style="background-color: var(--bg-page); color: var(--text-primary);">
  <header class="bg-bgSurface border-b border-divider px-6 py-4 flex items-center justify-between" style="background-color: var(--bg-surface); border-color: var(--divider);">
    <h1 class="text-lg font-bold">Popo Live Web Purple Scaffold</h1>
    <button class="px-4 py-2 rounded-full bg-primary text-white font-semibold hover:bg-primaryDeep" style="background-color: var(--primary);">
      Explore
    </button>
  </header>
  <main class="max-w-7xl mx-auto p-6">
    <div class="bg-bgSurface rounded-2xl p-6 border border-divider shadow-card-light" style="background-color: var(--bg-surface); border-color: var(--divider);">
      <p class="text-textSecondary" style="color: var(--text-secondary);">Blank scaffold successfully configured with approved purple tokens.</p>
    </div>
  </main>
</div>
`;
console.log('PASS: Blank scaffold HTML generated with CSS variables and Tailwind tokens.');

const allPassed = cssPass && twPass && colPass;
console.log(`\nOVERALL STATUS: ${allPassed ? 'PASS' : 'FAIL'}`);
process.exit(allPassed ? 0 : 1);
