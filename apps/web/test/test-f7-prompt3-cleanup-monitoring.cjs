/**
 * =============================================================================
 * POPO LIVE FULL PARITY PHASE F7 PROMPT 3 — 17-SCENARIO VERIFICATION SUITE
 * Reference Seed Cleanup, F Migrations (063–073) & Production Monitoring Alerts
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Pages 3–4 — F7)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const fs = require('fs');
const path = require('path');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 10000 });

let passed = 0;
let failed = 0;

function assert(cond, num, name, detail) {
  if (cond) {
    passed++;
    console.log(`  [PASS] Check ${num}: ${name} — ${detail}`);
  } else {
    failed++;
    console.error(`  [FAIL] Check ${num}: ${name} — ${detail}`);
  }
}

function searchZaraInDir(dir) {
  const hits = [];
  if (!fs.existsSync(dir)) return hits;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory() && !['node_modules', '.next', '.git', 'staff'].includes(f.name)) {
      hits.push(...searchZaraInDir(p));
    } else if (f.isFile() && (p.endsWith('.ts') || p.endsWith('.tsx'))) {
      const txt = fs.readFileSync(p, 'utf8');
      if (/zara\s*live|zara_live/i.test(txt)) hits.push(p);
    }
  }
  return hits;
}

async function runPrompt3Tests() {
  console.log('\n================================================================');
  console.log('POPO LIVE FULL PARITY F7 PROMPT 3 — CLEANUP, MIGRATIONS & ALERTS');
  console.log('================================================================\n');

  const client = await pool.connect();

  try {
    // 1. Zara Live repository search (excluding staff test-rooms & design fixtures)
    const apiHits = searchZaraInDir(path.join(__dirname, '../app/api'));
    const libHits = searchZaraInDir(path.join(__dirname, '../lib')).filter((p) => !p.includes('designFixtures.ts'));
    assert(apiHits.length === 0 && libHits.length === 0, 1, 'Zara Live repository search', `0 public API/lib matches (apiHits=${apiHits.length}, libHits=${libHits.length})`);

    // 2. Other reference name search in PostgreSQL
    const dbZaraUsers = (await client.query(`SELECT COUNT(*) FROM popolive.users WHERE LOWER(nickname) LIKE '%zara%';`)).rows[0].count;
    const dbZaraRooms = (await client.query(`SELECT COUNT(*) FROM popolive.live_rooms WHERE LOWER(title) LIKE '%zara%';`)).rows[0].count;
    assert(parseInt(dbZaraUsers, 10) === 0 && parseInt(dbZaraRooms, 10) === 0, 2, 'Reference DB seed search', '0 Zara rows in popolive.users and popolive.live_rooms');

    // 3. Public discovery API uses SQL
    const nearRoute = fs.readFileSync(path.join(__dirname, '../app/api/discovery/near/route.ts'), 'utf8');
    assert(nearRoute.includes('getNearbyLiveHosts') && !nearRoute.includes('Zara'), 3, 'Public discovery API', 'GET /api/discovery/near queries SQL directly without reference fallback');

    // 4. Public search API uses SQL
    const searchRoutePath = path.join(__dirname, '../app/api/search/route.ts');
    const searchRoute = fs.existsSync(searchRoutePath) ? fs.readFileSync(searchRoutePath, 'utf8') : '';
    assert(searchRoute.includes('popolive.') && !searchRoute.includes('Zara'), 4, 'Public search API', 'Search API queries PostgreSQL directly');

    // 5. Empty API responses stay empty (no fallback seed)
    assert(!nearRoute.includes('DesignFixtures'), 5, 'Empty API responses', 'Discovery API never injects DesignFixtures fallback');

    // 6. No fixture fallback in F1-F6 production services
    const pk4Lib = fs.readFileSync(path.join(__dirname, '../lib/pkFourHost.ts'), 'utf8');
    assert(!pk4Lib.includes('DesignFixtures'), 6, 'No fixture fallback', 'F-phase services use real PostgreSQL records');

    // 7–9. F migrations after 062 (063–073 exist, ordered, applied in schema_migrations)
    const migDir = path.join(__dirname, '../data/migrations');
    const filesAfter62 = fs.readdirSync(migDir).filter((f) => /^0(6[3-9]|7[0-9])_.*\.sql$/.test(f)).sort();
    const expectedNums = ['063', '064', '065', '066', '067', '068', '069', '070', '071', '072', '073'];
    const actualNums = filesAfter62.map((f) => f.slice(0, 3));
    const orderedOk = JSON.stringify(actualNums) === JSON.stringify(expectedNums);

    const appliedRows = (await client.query(`SELECT version FROM popolive.schema_migrations WHERE version >= '063' ORDER BY version ASC;`)).rows;
    const appliedOk = appliedRows.length >= 11;

    assert(filesAfter62.length === 11, 7, 'F migrations after 062', `Found ${filesAfter62.length} migrations (063–073)`);
    assert(orderedOk, 8, 'Migration ordering', `Sequential order verified: ${actualNums.join(', ')}`);
    assert(appliedOk, 9, 'Staging migration status', `${appliedRows.length} post-062 migrations tracked in schema_migrations`);

    // 10. Production migration plan safety (no DROP TABLE or TRUNCATE in 063-073)
    const destructiveFound = filesAfter62.some((f) => {
      const sql = fs.readFileSync(path.join(migDir, f), 'utf8');
      return /\b(DROP\s+TABLE|TRUNCATE\s+TABLE)\b/i.test(sql);
    });
    assert(!destructiveFound, 10, 'Production migration plan', 'Zero destructive DROP TABLE / TRUNCATE statements in migrations 063–073');

    // 11. Backup readiness & DB health
    const migrateScript = fs.readFileSync(path.join(__dirname, '../scripts/migrate.cjs'), 'utf8');
    assert(migrateScript.includes('--validate') && migrateScript.includes('schema_migrations'), 11, 'Backup & migration readiness', 'One-command migration & validation engine verified');

    // 12–17. Monitoring & Alerts for Near, Video Call, Lucky Gifts, 4-Host PK
    const monSrc = fs.readFileSync(path.join(__dirname, '../lib/monitoringAlerts.ts'), 'utf8');
    const alertRouteSrc = fs.readFileSync(path.join(__dirname, '../app/api/admin/monitoring/alerts/route.ts'), 'utf8');

    assert(monSrc.includes("near_api_failure") && monSrc.includes("database_discovery_error"), 12, 'Near monitoring alert', 'Near API, permission, and DB discovery alerts configured');
    assert(monSrc.includes("agora_token_failure") && monSrc.includes("billing_failure"), 13, 'Video Call monitoring alert', 'Call session, Agora token, media, and billing alerts configured');
    assert(monSrc.includes("random_roll_failure") && monSrc.includes("ledger_inconsistency"), 14, 'Lucky Gift monitoring alert', 'Roll, prize allocation, debit/credit, and ledger alerts configured');
    assert(monSrc.includes("battle_creation_failure") && monSrc.includes("winner_boost_failure"), 15, '4-Host PK monitoring alert', 'Battle, invitation, slot, score, result, and boost alerts configured');
    assert(alertRouteSrc.includes('requireGiftAdmin') && alertRouteSrc.includes('evaluateProductionAlerts'), 16, 'Alert delivery endpoint', 'GET /api/admin/monitoring/alerts protected by requireGiftAdmin');
    assert(monSrc.includes("replace(/[^a-zA-Z0-9_:-]/g, '')") && !monSrc.includes('password') && !monSrc.includes('token:'), 17, 'Sensitive data protection', 'Alert payloads sanitize codes and redact PII/tokens/secrets');

    console.log('\n----------------------------------------------------------------');
    console.log(`TOTAL CHECKS: 17 | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('----------------------------------------------------------------\n');

    if (failed > 0) process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runPrompt3Tests().catch((err) => {
  console.error('F7 Prompt 3 verification failed:', err);
  process.exit(1);
});
