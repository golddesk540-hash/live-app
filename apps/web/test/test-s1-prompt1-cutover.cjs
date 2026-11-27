const assert = require('assert');
const fs = require('fs');
const path = require('path');
function parseEnv(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const res = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      const k = trimmed.substring(0, idx).trim();
      const v = trimmed.substring(idx + 1).trim();
      res[k] = v;
    }
  }
  return res;
}

console.log('================================================================');
console.log('POPO LIVE S1 PROMPT 1: FLUTTER & WEB API FLAGS & CUTOVER SUITE');
console.log('================================================================\n');

let passed = 0;
let total = 0;

function check(desc, fn) {
  total++;
  try {
    fn();
    console.log(`  [PASS] Item ${total}: ${desc}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] Item ${total}: ${desc} -> ${err.message}`);
  }
}

// 1. Flutter ApiConfig inspection
const apiConfigPath = path.resolve(__dirname, '../../../apps/mobile/lib/api/api_config.dart');
const apiConfigContent = fs.readFileSync(apiConfigPath, 'utf8');

check('Flutter USE_LIVE_API defaults to true', () => {
  assert(apiConfigContent.includes("static bool useLiveApi = const bool.fromEnvironment('USE_LIVE_API', defaultValue: true);"));
});

check('Flutter USE_PARTY_API defaults to true', () => {
  assert(apiConfigContent.includes("static bool usePartyApi = const bool.fromEnvironment('USE_PARTY_API', defaultValue: true);"));
});

check('Flutter USE_FINAL_API defaults to true', () => {
  assert(apiConfigContent.includes("static bool useFinalApi = const bool.fromEnvironment('USE_FINAL_API', defaultValue: true);"));
});

// 2. Web .env.development inspection
const devEnvPath = path.resolve(__dirname, '../.env.development');
const devEnv = parseEnv(devEnvPath);

check('Web .env.development NEXT_PUBLIC_USE_LIVE_API is true', () => {
  assert.strictEqual(devEnv.NEXT_PUBLIC_USE_LIVE_API, 'true');
});

check('Web .env.development NEXT_PUBLIC_USE_PARTY_API & USE_PARTY_API are true', () => {
  assert.strictEqual(devEnv.NEXT_PUBLIC_USE_PARTY_API, 'true');
  assert.strictEqual(devEnv.USE_PARTY_API, 'true');
});

check('Web .env.development NEXT_PUBLIC_USE_FINAL_API is true', () => {
  assert.strictEqual(devEnv.NEXT_PUBLIC_USE_FINAL_API, 'true');
});

// 3. Web .env.staging inspection
const stagingEnvPath = path.resolve(__dirname, '../.env.staging');
const stagingEnv = parseEnv(stagingEnvPath);

check('Web .env.staging NEXT_PUBLIC_USE_LIVE_API is true', () => {
  assert.strictEqual(stagingEnv.NEXT_PUBLIC_USE_LIVE_API, 'true');
});

check('Web .env.staging NEXT_PUBLIC_USE_PARTY_API & USE_PARTY_API are true', () => {
  assert.strictEqual(stagingEnv.NEXT_PUBLIC_USE_PARTY_API, 'true');
  assert.strictEqual(stagingEnv.USE_PARTY_API, 'true');
});

check('Web .env.staging NEXT_PUBLIC_USE_FINAL_API is true', () => {
  assert.strictEqual(stagingEnv.NEXT_PUBLIC_USE_FINAL_API, 'true');
});

// 4. Web .env.production inspection
const prodEnvPath = path.resolve(__dirname, '../.env.production');
const prodEnv = parseEnv(prodEnvPath);

check('Web .env.production NEXT_PUBLIC_USE_LIVE_API is true', () => {
  assert.strictEqual(prodEnv.NEXT_PUBLIC_USE_LIVE_API, 'true');
});

check('Web .env.production NEXT_PUBLIC_USE_PARTY_API & USE_PARTY_API are true', () => {
  assert.strictEqual(prodEnv.NEXT_PUBLIC_USE_PARTY_API, 'true');
  assert.strictEqual(prodEnv.USE_PARTY_API, 'true');
});

check('Web .env.production NEXT_PUBLIC_USE_FINAL_API is true', () => {
  assert.strictEqual(prodEnv.NEXT_PUBLIC_USE_FINAL_API, 'true');
});

// 5. Client flags validation
const clientFlagsPath = path.resolve(__dirname, '../lib/clientFlags.ts');
const clientFlagsContent = fs.readFileSync(clientFlagsPath, 'utf8');

check('Client flags export USE_LIVE_API, USE_PARTY_API and USE_FINAL_API', () => {
  assert(clientFlagsContent.includes("export const USE_LIVE_API: boolean = process.env.NEXT_PUBLIC_USE_LIVE_API === 'true';"));
  assert(clientFlagsContent.includes("export const USE_PARTY_API: boolean = process.env.NEXT_PUBLIC_USE_PARTY_API === 'true';"));
  assert(clientFlagsContent.includes("export const USE_FINAL_API: boolean = process.env.NEXT_PUBLIC_USE_FINAL_API === 'true';"));
});

// 6. Security check - no database secrets in NEXT_PUBLIC_ variables
check('No secrets leaked into NEXT_PUBLIC_ in dev, staging, or prod', () => {
  for (const env of [devEnv, stagingEnv, prodEnv]) {
    for (const [key, val] of Object.entries(env)) {
      if (key.startsWith('NEXT_PUBLIC_')) {
        assert(!val.includes('password'), `${key} contains password`);
        assert(!val.includes('postgres://') && !val.includes('postgresql://'), `${key} contains database URL`);
        assert(!val.includes('secret') || key === 'NEXT_PUBLIC_APP_URL', `${key} contains secret keyword`);
      }
    }
  }
});

console.log('\n----------------------------------------------------------------');
console.log(`TOTAL S1 PROMPT 1 CHECKS: ${total} | PASSED: ${passed} | FAILED: ${total - passed}`);
console.log('----------------------------------------------------------------\n');

process.exit(total - passed === 0 ? 0 : 1);
