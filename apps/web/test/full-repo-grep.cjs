const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '../../..');

const SEARCH_TERMS = [
  'Zara Live',
  'Zara Noor',
  'demo-host-zara',
  'host_zara_avatar',
  'Sana Ali',
  'Sana Khan',
  'Amina Noor',
  'Karachi Nights'
];

const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.next',
  '.git',
  '.system_generated',
  'dist',
  'build',
  'releases'
]);

const ALLOWED_EXTENSIONS = new Set([
  '.dart',
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.cjs',
  '.mjs',
  '.json',
  '.yaml',
  '.yml',
  '.sql',
  '.md'
]);

let matches = [];

function scan(currentPath) {
  try {
    const stat = fs.statSync(currentPath);
    if (stat.isDirectory()) {
      const base = path.basename(currentPath);
      if (EXCLUDED_DIRS.has(base)) return;
      const entries = fs.readdirSync(currentPath);
      for (const entry of entries) {
        scan(path.join(currentPath, entry));
      }
    } else if (stat.isFile()) {
      const ext = path.extname(currentPath);
      if (!ALLOWED_EXTENSIONS.has(ext)) return;

      const content = fs.readFileSync(currentPath, 'utf8');
      const lines = content.split('\n');

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        for (const term of SEARCH_TERMS) {
          if (line.toLowerCase().includes(term.toLowerCase())) {
            const relPath = path.relative(ROOT_DIR, currentPath).replace(/\\/g, '/');
            matches.push({
              file: relPath,
              line: i + 1,
              term,
              snippet: line.trim()
            });
            break; // report once per line
          }
        }
      }
    }
  } catch (e) {
    // ignore unreadable files
  }
}

console.log('Scanning repository from:', ROOT_DIR);
scan(ROOT_DIR);

console.log(`Total occurrences found across repository: ${matches.length}`);

// Categorize matches
const publicMatches = [];
const adminMatches = [];
const testMatches = [];
const fixtureMatches = [];
const migrationMatches = [];
const scratchMatches = [];
const docOrReportMatches = [];

matches.forEach(m => {
  const f = m.file.toLowerCase();
  if (f.endsWith('.md')) {
    docOrReportMatches.push(m);
  } else if (f.startsWith('scratch/')) {
    scratchMatches.push(m);
  } else if (f.includes('/migrations/')) {
    migrationMatches.push(m);
  } else if (f.includes('/test/') || f.includes('/tests/') || f.includes('test-') || f.includes('test_') || f.includes('.test.') || f.includes('.spec.') || f.includes('screenshots')) {
    testMatches.push(m);
  } else if (f.includes('design_fixtures.dart') || f.includes('designfixtures.ts')) {
    fixtureMatches.push(m);
  } else if (f.includes('/admin/') || f.includes('admin') || f.includes('mock')) {
    adminMatches.push(m);
  } else {
    publicMatches.push(m);
  }
});

console.log('\n--- BREAKDOWN ---');
console.log(`1. Public Code Matches:         ${publicMatches.length}`);
console.log(`2. Admin Mocks & Internal Code: ${adminMatches.length}`);
console.log(`3. Test Suites & Verification:  ${testMatches.length}`);
console.log(`4. Offline DesignFixtures:      ${fixtureMatches.length}`);
console.log(`5. Database Migrations (SQL):   ${migrationMatches.length}`);
console.log(`6. Scratch Scripts:             ${scratchMatches.length}`);
console.log(`7. Markdown Reports & Docs:     ${docOrReportMatches.length}`);

if (publicMatches.length > 0) {
  console.log('\n[CRITICAL WARNING] Remaining Public Code Matches:');
  publicMatches.forEach(m => {
    console.log(`  - ${m.file}:${m.line} (${m.term}): ${m.snippet.slice(0, 80)}`);
  });
} else {
  console.log('\n[SUCCESS] 0 PUBLIC CODE MATCHES REMAINING IN THE REPOSITORY!');
}

// Write the inventory out for use in master checklist
fs.writeFileSync(
  path.join(ROOT_DIR, 'apps/web/test/grep-results.json'),
  JSON.stringify({
    total: matches.length,
    publicCount: publicMatches.length,
    adminCount: adminMatches.length,
    testCount: testMatches.length,
    fixtureCount: fixtureMatches.length,
    migrationCount: migrationMatches.length,
    scratchCount: scratchMatches.length,
    docCount: docOrReportMatches.length,
    publicMatches,
    adminMatches,
    testMatches,
    fixtureMatches,
    migrationMatches,
    scratchMatches,
    docOrReportMatches
  }, null, 2)
);
