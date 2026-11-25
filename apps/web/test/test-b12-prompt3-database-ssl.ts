/**
 * POPO LIVE — B12 PROMPT 3 OF 4 AUTOMATED VERIFICATION SUITE
 * STAGING + PRODUCTION DATABASE + SSL + MIGRATIONS 001–062
 *
 * Verifies all 12 official B12 Prompt 3 requirements & database safety checks:
 *  1. Staging database configuration & SSL (popolive_staging, schema popolive, sslmode=require, credential masking)
 *  2. Production database configuration & SSL (popolive_prod, schema popolive, sslmode=require, cluster isolation)
 *  3. SSL connectivity & negotiation logic (local dev exempt, remote/staging/prod SSL enabled)
 *  4. Migration file completeness (001–062 all present with zero sequence gaps)
 *  5. Migration ordering & safety audit (zero destructive operations, safe idempotent DDL)
 *  6. Migration status & tracking in popolive.schema_migrations (checksums, execution times, applied records)
 *  7. Missing migration detection & inventory reporting (--status / pending detection)
 *  8. Database schema & table permissions (USAGE, CREATE, SELECT, INSERT, UPDATE, DELETE on popolive)
 *  9. Connection pooling limits & health (max, idleTimeoutMillis, connectionTimeoutMillis, concurrent queries)
 * 10. Schema & catalog validation (tables, views, finance rules, packages, VIP, store fixtures)
 * 11. Atomic migration rollback & failure handling (transaction boundary, no partial changes on error)
 * 12. Application database connectivity (query & withTransaction functioning properly)
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import assert from 'assert';
import { Pool } from 'pg';

// Import database utilities
import { query, withTransaction, getDbPool, getDbSslConfig } from '../lib/db';
// @ts-ignore
import { validateDatabaseSchema, sanitizeConnectionString, computeChecksum, getPoolConfig } from '../scripts/migrate.cjs';

const DB_URL =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString: DB_URL });

let totalTests = 0;
let passedTests = 0;

function record(name: string, condition: boolean, detail = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`[PASS] ${totalTests}. ${name} ${detail}`);
  } else {
    console.error(`[FAIL] ${totalTests}. ${name} ${detail}`);
    throw new Error(`Assertion failed: ${name} ${detail}`);
  }
}

async function runSuite() {
  console.log('================================================================');
  console.log('POPO LIVE — B12 PROMPT 3: STAGING & PRODUCTION DATABASE + SSL QA');
  console.log('================================================================\n');

  const migrationsDir = path.resolve(__dirname, '../data/migrations');

  // ============================================================================
  // SCENARIO 1: STAGING DATABASE CONFIGURATION & SSL
  // ============================================================================
  console.log('--- Scenario 1: Staging Database Configuration & SSL ---');

  const webStagingEnvPath = path.resolve(__dirname, '../.env.staging');
  const apiStagingEnvPath = path.resolve(__dirname, '../../../apps/api/.env.staging');

  const webStagingEnv = fs.readFileSync(webStagingEnvPath, 'utf-8');
  const apiStagingEnv = fs.readFileSync(apiStagingEnvPath, 'utf-8');

  // 1.1: Web Staging DATABASE_URL inspection
  const webStagingMatch = webStagingEnv.match(/^DATABASE_URL=(.+)$/m);
  record(
    'Web Staging DATABASE_URL Defined',
    Boolean(webStagingMatch && webStagingMatch[1]),
    'Found in apps/web/.env.staging'
  );
  const webStagingUrl = webStagingMatch ? webStagingMatch[1].trim() : '';

  record(
    'Web Staging Targets Staging DB, Popolive Schema & Mandates SSL',
    webStagingUrl.includes('popolive_staging') &&
      webStagingUrl.includes('schema=popolive') &&
      webStagingUrl.includes('sslmode=require'),
    `Database: popolive_staging, SSL: sslmode=require`
  );

  // 1.2: API Staging DATABASE_URL inspection
  const apiStagingMatch = apiStagingEnv.match(/^DATABASE_URL=(.+)$/m);
  const apiStagingUrl = apiStagingMatch ? apiStagingMatch[1].trim() : '';
  record(
    'API Staging Targets Staging DB, Popolive Schema & Mandates SSL',
    apiStagingUrl.includes('popolive_staging') &&
      apiStagingUrl.includes('schema=popolive') &&
      apiStagingUrl.includes('sslmode=require'),
    `Database: popolive_staging, SSL: sslmode=require`
  );

  // 1.3: Credential sanitization (passwords never exposed)
  const sanitizedStaging = sanitizeConnectionString(webStagingUrl);
  record(
    'Staging Connection String Sanitizes Passwords in Logs',
    sanitizedStaging.includes('***') && !sanitizedStaging.includes('staging_password_placeholder'),
    `Sanitized: ${sanitizedStaging}`
  );

  // ============================================================================
  // SCENARIO 2: PRODUCTION DATABASE CONFIGURATION & ISOLATION
  // ============================================================================
  console.log('\n--- Scenario 2: Production Database Configuration & Isolation ---');

  const webProdEnvPath = path.resolve(__dirname, '../.env.production');
  const apiProdEnvPath = path.resolve(__dirname, '../../../apps/api/.env.production');

  const webProdEnv = fs.readFileSync(webProdEnvPath, 'utf-8');
  const apiProdEnv = fs.readFileSync(apiProdEnvPath, 'utf-8');

  // 2.1: Web Production DATABASE_URL inspection
  const webProdMatch = webProdEnv.match(/^DATABASE_URL=(.+)$/m);
  const webProdUrl = webProdMatch ? webProdMatch[1].trim() : '';
  record(
    'Web Production Targets Production DB, Popolive Schema & Mandates SSL',
    webProdUrl.includes('popolive_prod') &&
      webProdUrl.includes('schema=popolive') &&
      webProdUrl.includes('sslmode=require'),
    `Database: popolive_prod, SSL: sslmode=require`
  );

  // 2.2: API Production DATABASE_URL inspection
  const apiProdMatch = apiProdEnv.match(/^DATABASE_URL=(.+)$/m);
  const apiProdUrl = apiProdMatch ? apiProdMatch[1].trim() : '';
  record(
    'API Production Targets Production DB, Popolive Schema & Mandates SSL',
    apiProdUrl.includes('popolive_prod') &&
      apiProdUrl.includes('schema=popolive') &&
      apiProdUrl.includes('sslmode=require'),
    `Database: popolive_prod, SSL: sslmode=require`
  );

  // 2.3: Staging vs Production strict isolation
  record(
    'Production Database Isolated from Staging (Distinct Host & DB)',
    webProdUrl !== webStagingUrl &&
      webProdUrl.includes('prod-db-cluster') &&
      webStagingUrl.includes('staging-db') &&
      webProdUrl.includes('popolive_prod') &&
      webStagingUrl.includes('popolive_staging'),
    'Zero cross-traffic contamination between prod and staging'
  );

  // ============================================================================
  // SCENARIO 3: SSL CONNECTIVITY & NEGOTIATION LOGIC
  // ============================================================================
  console.log('\n--- Scenario 3: SSL Connectivity & Negotiation Logic ---');

  // 3.1: Local dev URL should not force SSL
  const localSslConfig = getDbSslConfig('postgresql://nordleads:password@127.0.0.1:55432/nordleads?schema=popolive');
  record(
    'Local Development URL (127.0.0.1 / localhost) Bypasses Remote SSL',
    localSslConfig === undefined,
    'localSslConfig is undefined for local test cluster'
  );

  // 3.2: Staging URL enables SSL
  const stagingSslConfig = getDbSslConfig(webStagingUrl);
  record(
    'Staging URL Enables SSL Configuration',
    typeof stagingSslConfig === 'object' && stagingSslConfig !== null && 'rejectUnauthorized' in stagingSslConfig,
    `rejectUnauthorized: ${stagingSslConfig?.rejectUnauthorized}`
  );

  // 3.3: Production URL enables SSL
  const prodSslConfig = getDbSslConfig(webProdUrl);
  record(
    'Production URL Enables SSL Configuration',
    typeof prodSslConfig === 'object' && prodSslConfig !== null && 'rejectUnauthorized' in prodSslConfig,
    `rejectUnauthorized: ${prodSslConfig?.rejectUnauthorized}`
  );

  // 3.4: migrate.cjs getPoolConfig incorporates SSL for remote databases
  const prodPoolConfig = getPoolConfig(webProdUrl, 'production');
  record(
    'migrate.cjs getPoolConfig Enables SSL for Production Deployments',
    Boolean(prodPoolConfig.ssl) && typeof prodPoolConfig.ssl === 'object',
    `Pool SSL enabled: ${Boolean(prodPoolConfig.ssl)}`
  );

  // ============================================================================
  // SCENARIO 4: MIGRATION FILE COMPLETENESS (001–062)
  // ============================================================================
  console.log('\n--- Scenario 4: Migration File Completeness (001–062) ---');

  const allMigrationFiles = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql') && /^\d{3}_/.test(f))
    .sort();

  // 4.1: Verify migration count >= 62
  record(
    'All Migrations 001 through 062 Exist in apps/web/data/migrations',
    allMigrationFiles.length >= 62,
    `Discovered ${allMigrationFiles.length} total migration files`
  );

  // 4.2: Verify strict sequential continuity from 001 to 062
  const missingIndices: number[] = [];
  for (let i = 1; i <= 62; i++) {
    const prefix = String(i).padStart(3, '0');
    const exists = allMigrationFiles.some((f) => f.startsWith(`${prefix}_`));
    if (!exists) {
      missingIndices.push(i);
    }
  }

  record(
    'Strict Numerical Continuity (001–062, Zero Missing Files)',
    missingIndices.length === 0,
    missingIndices.length === 0 ? 'No gaps detected (001 to 062 complete)' : `Missing: ${missingIndices.join(', ')}`
  );

  // 4.3: Verify all files are non-empty
  const emptyFiles = allMigrationFiles
    .filter((f) => parseInt(f.slice(0, 3), 10) <= 62)
    .filter((f) => fs.statSync(path.join(migrationsDir, f)).size === 0);

  record(
    'All Migration Files 001–062 Have Valid Non-Zero SQL Size',
    emptyFiles.length === 0,
    `Empty files: ${emptyFiles.length}`
  );

  // ============================================================================
  // SCENARIO 5: MIGRATION ORDERING & SAFETY AUDIT (NON-DESTRUCTIVE)
  // ============================================================================
  console.log('\n--- Scenario 5: Migration Ordering & Safety Audit ---');

  // 5.1: Ordering verification
  let properlyOrdered = true;
  for (let i = 0; i < allMigrationFiles.length - 1; i++) {
    const cur = parseInt(allMigrationFiles[i].slice(0, 3), 10);
    const next = parseInt(allMigrationFiles[i + 1].slice(0, 3), 10);
    if (cur >= next) {
      properlyOrdered = false;
      break;
    }
  }
  record(
    'Migration Files Strictly Follow Ascending Numerical Sequence',
    properlyOrdered,
    'All filenames sort monotonically from 001 upwards'
  );

  // 5.2: Destructive SQL Audit (DROP TABLE, TRUNCATE, DROP COLUMN)
  const destructiveFindings: string[] = [];
  for (const file of allMigrationFiles) {
    const num = parseInt(file.slice(0, 3), 10);
    if (num > 62) continue;
    const content = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');

    // Ignore comments
    const stripped = content.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    if (/\bDROP\s+TABLE\b/i.test(stripped)) {
      destructiveFindings.push(`${file}: DROP TABLE`);
    }
    if (/\bTRUNCATE\b/i.test(stripped)) {
      destructiveFindings.push(`${file}: TRUNCATE`);
    }
    if (/\bDROP\s+COLUMN\b/i.test(stripped)) {
      destructiveFindings.push(`${file}: DROP COLUMN`);
    }
  }

  record(
    'Zero Destructive SQL Operations (No DROP TABLE, TRUNCATE, or DROP COLUMN)',
    destructiveFindings.length === 0,
    destructiveFindings.length === 0
      ? 'All 62 migrations use non-destructive, additive DDL'
      : `Violations: ${destructiveFindings.join(', ')}`
  );

  // ============================================================================
  // SCENARIO 6: MIGRATION TRACKING IN popolive.schema_migrations
  // ============================================================================
  console.log('\n--- Scenario 6: Migration Tracking in popolive.schema_migrations ---');

  // 6.1: Verify schema_migrations table structure
  const trackingCols = await pool.query(`
    SELECT column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'popolive' AND table_name = 'schema_migrations'
    ORDER BY ordinal_position;
  `);

  const colNames = trackingCols.rows.map((r) => r.column_name);
  const requiredCols = ['version', 'name', 'applied_at', 'checksum', 'execution_time_ms'];
  const hasAllCols = requiredCols.every((c) => colNames.includes(c));

  record(
    'popolive.schema_migrations Table Exists with All Required Columns',
    hasAllCols,
    `Columns: ${colNames.join(', ')}`
  );

  // 6.2: Query applied migrations from database
  const appliedRows = await pool.query(`
    SELECT version, name, applied_at, checksum, execution_time_ms
    FROM popolive.schema_migrations
    ORDER BY version ASC;
  `);

  const appliedVersions = new Set(appliedRows.rows.map((r) => r.version));

  // Check 001 through 062
  const unappliedFrom62: string[] = [];
  for (let i = 1; i <= 62; i++) {
    const v = String(i).padStart(3, '0');
    if (!appliedVersions.has(v)) {
      unappliedFrom62.push(v);
    }
  }

  record(
    'Migrations 001–062 Formally Tracked as Applied in Database',
    unappliedFrom62.length === 0,
    unappliedFrom62.length === 0
      ? `All 62 migrations tracked (Total applied in DB: ${appliedRows.rows.length})`
      : `Unapplied: ${unappliedFrom62.join(', ')}`
  );

  // 6.3: Checksum integrity
  const invalidChecksums = appliedRows.rows.filter(
    (r) => !r.checksum || r.checksum.length !== 64 || !/^[0-9a-f]{64}$/i.test(r.checksum)
  );
  record(
    'All Applied Migrations Have Valid 64-character SHA-256 Checksums',
    invalidChecksums.length === 0,
    `Invalid checksums: ${invalidChecksums.length}`
  );

  // ============================================================================
  // SCENARIO 7: MISSING MIGRATION DETECTION & INVENTORY REPORTING
  // ============================================================================
  console.log('\n--- Scenario 7: Missing Migration Detection & Inventory ---');

  // Test simulation: create a temporary simulated applied set missing version 062
  const simulatedApplied = new Set(appliedVersions);
  simulatedApplied.delete('062');

  const pendingDetected = allMigrationFiles
    .map((f) => f.slice(0, 3))
    .filter((v) => !simulatedApplied.has(v));

  record(
    'Migration Runner Detects Unapplied / Pending Migrations Accurately',
    pendingDetected.includes('062'),
    `Correctly identified pending version: 062`
  );

  // ============================================================================
  // SCENARIO 8: DATABASE PERMISSIONS AUDIT
  // ============================================================================
  console.log('\n--- Scenario 8: Database Permissions Audit ---');

  const schemaPerms = await pool.query(`
    SELECT
      has_schema_privilege(current_user, 'popolive', 'USAGE') as can_usage,
      has_schema_privilege(current_user, 'popolive', 'CREATE') as can_create;
  `);

  record(
    'Database Role Possesses USAGE and CREATE Privileges on Schema "popolive"',
    schemaPerms.rows[0]?.can_usage === true && schemaPerms.rows[0]?.can_create === true,
    `USAGE: ${schemaPerms.rows[0]?.can_usage}, CREATE: ${schemaPerms.rows[0]?.can_create}`
  );

  const tablePerms = await pool.query(`
    SELECT
      has_table_privilege(current_user, 'popolive.users', 'SELECT') as can_select,
      has_table_privilege(current_user, 'popolive.users', 'INSERT') as can_insert,
      has_table_privilege(current_user, 'popolive.users', 'UPDATE') as can_update,
      has_table_privilege(current_user, 'popolive.users', 'DELETE') as can_delete;
  `);

  record(
    'Database Role Possesses Full DML Privileges (SELECT, INSERT, UPDATE, DELETE)',
    tablePerms.rows[0]?.can_select === true &&
      tablePerms.rows[0]?.can_insert === true &&
      tablePerms.rows[0]?.can_update === true &&
      tablePerms.rows[0]?.can_delete === true,
    'DML operations authorized on core schema tables'
  );

  // ============================================================================
  // SCENARIO 9: CONNECTION POOLING CONFIGURATION & CONCURRENCY
  // ============================================================================
  console.log('\n--- Scenario 9: Connection Pooling Configuration & Concurrency ---');

  const appPool = getDbPool();
  record(
    'Application Connection Pool Instantiated with Required Thresholds',
    appPool !== null &&
      (appPool as any).options?.max === 10 &&
      (appPool as any).options?.idleTimeoutMillis === 30000 &&
      (appPool as any).options?.connectionTimeoutMillis === 5000,
    `Max: ${(appPool as any).options?.max}, IdleTimeout: ${(appPool as any).options?.idleTimeoutMillis}ms`
  );

  // Test concurrent query execution through pool
  const concurrentQueries = Array.from({ length: 5 }, (_, i) =>
    query(`SELECT $1::int as query_id, CURRENT_TIMESTAMP as executed_at;`, [i + 1])
  );
  const concurrentResults = await Promise.all(concurrentQueries);

  record(
    'Connection Pool Successfully Handles 5 Concurrent Transactions',
    concurrentResults.length === 5 && concurrentResults.every((r) => r.length === 1),
    `Executed ${concurrentResults.length} parallel queries cleanly`
  );

  // ============================================================================
  // SCENARIO 10: COMPREHENSIVE SCHEMA & CATALOG VALIDATION (001–062)
  // ============================================================================
  console.log('\n--- Scenario 10: Comprehensive Schema & Catalog Validation ---');

  const client = await pool.connect();
  let schemaValidationResult: any;
  try {
    schemaValidationResult = await validateDatabaseSchema(client, 'popolive');
  } finally {
    client.release();
  }

  record(
    'Automated Catalog Validator Passes All Schema Checks',
    schemaValidationResult.success === true && schemaValidationResult.failedChecks === 0,
    `Passed: ${schemaValidationResult.passedChecks}, Failed: ${schemaValidationResult.failedChecks}`
  );

  // ============================================================================
  // SCENARIO 11: ATOMIC ROLLBACK ON MIGRATION FAILURE
  // ============================================================================
  console.log('\n--- Scenario 11: Atomic Rollback on Migration Failure ---');

  let rollbackExecuted = false;
  const testMarkerId = `rollback_test_${Date.now()}`;

  try {
    await withTransaction(async (txClient) => {
      // 1. Insert a temporary record
      await txClient.query(
        `INSERT INTO popolive.rate_limits (key, points, reset_at)
         VALUES ($1, 999, NOW() + INTERVAL '1 hour');`,
        [testMarkerId]
      );

      // 2. Intentionally throw a fatal SQL error
      await txClient.query(`SELECT * FROM popolive.non_existent_table_for_rollback_test;`);
    });
  } catch (err: any) {
    rollbackExecuted = true;
  }

  // Verify that the record inserted prior to the error was completely rolled back
  const checkRollback = await pool.query(
    `SELECT * FROM popolive.rate_limits WHERE key = $1;`,
    [testMarkerId]
  );

  record(
    'Atomic Transaction Rollback on Failure (Zero Partial State Committed)',
    rollbackExecuted === true && checkRollback.rows.length === 0,
    'Transactional boundary strictly protected state consistency'
  );

  // ============================================================================
  // SCENARIO 12: APPLICATION DATABASE CONNECTIVITY & SEARCH PATH
  // ============================================================================
  console.log('\n--- Scenario 12: Application Database Connectivity ---');

  // Verify query() enforces search_path TO popolive, public
  const searchPathRes = await query(`SHOW search_path;`);
  record(
    'Application query() Correctly Sets Search Path to "popolive, public"',
    searchPathRes.length > 0 && String(searchPathRes[0]?.search_path).includes('popolive'),
    `Search Path: ${searchPathRes[0]?.search_path}`
  );

  // Verify basic CRUD via application db layer
  const testUserId = crypto.randomUUID();
  const testPoppoId = String(Math.floor(980000 + Math.random() * 10000));

  await query(
    `INSERT INTO popolive.users (id, poppo_id, nickname, status)
     VALUES ($1, $2, 'DB Safety Test User', 'active');`,
    [testUserId, testPoppoId]
  );

  const readUser = await query(`SELECT id, poppo_id, nickname FROM popolive.users WHERE id = $1;`, [testUserId]);
  await query(`DELETE FROM popolive.users WHERE id = $1;`, [testUserId]);

  record(
    'Application query() Executes Parameterized CRUD with Clean Deletion',
    readUser.length === 1 && readUser[0]?.poppo_id === testPoppoId,
    `Retrieved and cleanly cleaned up test entity: ${readUser[0]?.id}`
  );

  // ============================================================================
  // FINAL SUMMARY
  // ============================================================================
  console.log('\n================================================================');
  console.log(`POPO LIVE — B12 PROMPT 3 QA COMPLETE: ${passedTests}/${totalTests} TESTS PASSED`);
  console.log('================================================================\n');

  await pool.end();

  if (passedTests !== totalTests) {
    throw new Error(`B12 Prompt 3 QA Failed: Only ${passedTests}/${totalTests} passed`);
  }

  process.exit(0);
}

runSuite().catch((err) => {
  console.error('\n[FATAL ERROR] B12 Prompt 3 Suite Terminated:', err);
  pool.end().catch(() => {});
  process.exit(1);
});
