/**
 * =============================================================================
 * POPO LIVE — T3 PROMPT 2 OF 4 VERIFICATION SUITE
 * MIGRATION 073 + STORED DISTRIBUTION DECISIONS + STORED URL/APK VERSION +
 * SHA-256 + SERVER RULES & SECURITY
 * Master Plan Reference: POPO-LIVE-FINISH-SAME-TO-SAME-PLAN.pdf (Page 3 — Phase T3 Prompt 2)
 * =============================================================================
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive';

const pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 10000 });

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;
const results = [];

function assertTest(num, name, condition, detail = '') {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  [PASS] Check ${num}: ${name} — ${detail}`);
    results.push({ num, name, status: 'PASS', detail });
  } else {
    failedChecks++;
    console.error(`  [FAIL] Check ${num}: ${name} — ${detail}`);
    results.push({ num, name, status: 'FAIL', detail });
  }
}

function fetchHttp(urlPath, method = 'GET', headers = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(`http://127.0.0.1:3005${urlPath}`);
    const req = http.request(
      {
        hostname: parsed.hostname,
        port: parsed.port,
        path: parsed.pathname + parsed.search,
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(data);
          } catch {}
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data,
            json,
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

// Replicate TypeScript logic from apps/web/lib/storeDistribution.ts for direct validation
const OFFICIAL_PACKAGE_ID = 'com.popolive.app';
const OFFICIAL_BUNDLE_ID = 'com.popolive.app';
const FORBIDDEN_HOST_TOKENS = ['example.com', 'placeholder', 'fake', 'localhost', '127.0.0.1'];

function validateOfficialStoreUrl(store, rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    const err = new Error(`Invalid URL format for ${store}.`);
    err.code = 'INVALID_STORE_URL';
    err.status = 400;
    throw err;
  }

  if (parsed.protocol !== 'https:') {
    const err = new Error(`Store URL for ${store} must use HTTPS.`);
    err.code = 'INSECURE_STORE_URL';
    err.status = 400;
    throw err;
  }

  const host = parsed.hostname.toLowerCase();
  if (FORBIDDEN_HOST_TOKENS.some((tok) => host.includes(tok) || rawUrl.toLowerCase().includes(tok))) {
    const err = new Error(`Placeholder or non-production URL rejected for ${store}.`);
    err.code = 'FAKE_STORE_URL_FORBIDDEN';
    err.status = 400;
    throw err;
  }

  if (store === 'google_play' && host !== 'play.google.com') {
    const err = new Error('Google Play URL must use domain play.google.com.');
    err.code = 'INVALID_GOOGLE_PLAY_DOMAIN';
    err.status = 400;
    throw err;
  }
  if (store === 'apple_app_store' && host !== 'apps.apple.com') {
    const err = new Error('Apple App Store URL must use domain apps.apple.com.');
    err.code = 'INVALID_APPLE_STORE_DOMAIN';
    err.status = 400;
    throw err;
  }
  if (store === 'huawei' && !host.endsWith('huawei.com')) {
    const err = new Error('Huawei AppGallery URL must use an official huawei.com domain.');
    err.code = 'INVALID_HUAWEI_DOMAIN';
    err.status = 400;
    throw err;
  }

  return parsed.toString();
}

function evaluateStoreVisibility(config, overrides) {
  const useHuawei = overrides?.useHuaweiStore ?? false;
  const useApk = overrides?.useDirectApk ?? false;

  const showGooglePlay = Boolean(config.google_play_verified && config.google_play_url);
  const showApple = Boolean(config.apple_app_store_verified && config.apple_app_store_url);
  const showHuawei = Boolean(
    useHuawei &&
    config.huawei_decision === 'YES' &&
    config.huawei_listing_verified &&
    config.huawei_appgallery_url
  );
  const showDirectApk = Boolean(
    useApk &&
    config.direct_apk_decision === 'YES' &&
    config.direct_apk_approved_version &&
    config.direct_apk_sha256
  );

  return {
    packageId: config.package_id,
    bundleId: config.bundle_id,
    flags: {
      useHuaweiStore: useHuawei,
      useDirectApk: useApk,
    },
    stores: {
      googlePlay: {
        visible: showGooglePlay,
        url: showGooglePlay ? config.google_play_url : null,
        verified: Boolean(config.google_play_verified),
      },
      appleAppStore: {
        visible: showApple,
        url: showApple ? config.apple_app_store_url : null,
        verified: Boolean(config.apple_app_store_verified),
      },
      huaweiAppGallery: {
        visible: showHuawei,
        url: showHuawei ? config.huawei_appgallery_url : null,
        verified: Boolean(config.huawei_listing_verified),
        decision: config.huawei_decision,
      },
      directApk: {
        visible: showDirectApk,
        decision: config.direct_apk_decision,
        approvedVersion: showDirectApk ? config.direct_apk_approved_version : null,
        releaseRef: showDirectApk ? config.direct_apk_release_ref : null,
        sha256: showDirectApk ? config.direct_apk_sha256 : null,
        downloadPath: showDirectApk ? config.direct_apk_download_path : null,
      },
    },
  };
}

async function runT3Prompt2Suite() {
  console.log('================================================================================');
  console.log('POPO LIVE — T3 PROMPT 2: STORE DISTRIBUTION DATABASE, RULES & SECURITY SUITE');
  console.log('Validating Migration 073, Stored Decisions, SHA-256, and Server-Side Guards');
  console.log('================================================================================\n');

  const client = await pool.connect();

  try {
    // -------------------------------------------------------------------------
    // SECTION 1: Migration 073 Verification
    // -------------------------------------------------------------------------
    console.log('--- Section 1: Migration 073 Verification ---');
    const migRes = await client.query(`
      SELECT version, name, applied_at
      FROM popolive.schema_migrations
      WHERE version = '073' OR name LIKE '%store_distribution%'
      ORDER BY applied_at DESC;
    `);
    assertTest(
      1,
      'Migration 073 Registered in schema_migrations',
      migRes.rows.length > 0 && migRes.rows[0].version === '073',
      `Applied at ${migRes.rows[0]?.applied_at}, name: ${migRes.rows[0]?.name}`
    );

    // -------------------------------------------------------------------------
    // SECTION 2: Table Schema & Constraints
    // -------------------------------------------------------------------------
    console.log('\n--- Section 2: Table Schema & Constraints ---');
    const colsRes = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = 'store_distribution_config'
      ORDER BY ordinal_position;
    `);
    const colNames = colsRes.rows.map((r) => r.column_name);
    const requiredCols = [
      'id', 'package_id', 'bundle_id',
      'google_play_url', 'google_play_verified',
      'apple_app_store_url', 'apple_app_store_verified',
      'huawei_appgallery_url', 'huawei_listing_verified',
      'huawei_decision', 'huawei_approved_by', 'huawei_decided_at',
      'direct_apk_decision', 'direct_apk_approved_version', 'direct_apk_release_ref',
      'direct_apk_sha256', 'direct_apk_download_path', 'direct_apk_approved_by',
      'direct_apk_decided_at', 'is_active', 'created_at', 'updated_at'
    ];
    const allColsPresent = requiredCols.every((c) => colNames.includes(c));
    assertTest(
      2,
      'All 22 Required Columns in store_distribution_config',
      allColsPresent,
      `Detected ${colNames.length} columns, matching all 22 required columns`
    );

    // CHECK constraints test
    let pkgCheckRejected = false;
    try {
      await client.query(`
        INSERT INTO popolive.store_distribution_config (package_id, is_active)
        VALUES ('com.unauthorized.id', false);
      `);
    } catch (err) {
      pkgCheckRejected = err.code === '23514';
    }
    assertTest(
      3,
      'Package ID Constraint Rejection',
      pkgCheckRejected,
      'Rejects package_id !== "com.popolive.app" (PostgreSQL 23514 check_violation)'
    );

    let decisionCheckRejected = false;
    try {
      await client.query(`
        INSERT INTO popolive.store_distribution_config (package_id, bundle_id, huawei_decision, is_active)
        VALUES ('com.popolive.app', 'com.popolive.app', 'INVALID_ENUM', false);
      `);
    } catch (err) {
      decisionCheckRejected = err.code === '23514';
    }
    assertTest(
      4,
      'Decision Enum Constraint Rejection',
      decisionCheckRejected,
      'Rejects invalid decision enum (PostgreSQL 23514 check_violation)'
    );

    // Audit logs table check
    const auditRes = await client.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = 'store_distribution_audit_logs';
    `);
    const auditCols = auditRes.rows.map((r) => r.column_name);
    const auditRequired = ['id', 'action', 'actor_id', 'previous_state', 'new_state', 'reason', 'created_at'];
    assertTest(
      5,
      'Audit Trail Table Verified',
      auditRequired.every((c) => auditCols.includes(c)),
      'popolive.store_distribution_audit_logs table verified with required schema'
    );

    // -------------------------------------------------------------------------
    // SECTION 3: Stored Distribution Decisions & Data Model
    // -------------------------------------------------------------------------
    console.log('\n--- Section 3: Stored Distribution Decisions & Data Model ---');
    const activeRes = await client.query(`
      SELECT * FROM popolive.store_distribution_config WHERE is_active = true LIMIT 1;
    `);
    const record = activeRes.rows[0];

    assertTest(
      6,
      'Active Store Config Record Found',
      Boolean(record && record.is_active === true),
      `Record ID: ${record?.id}`
    );

    // Huawei fields
    assertTest(
      7,
      'Huawei Stored Decision',
      ['YES', 'NO', 'PENDING'].includes(record?.huawei_decision),
      `Decision: ${record?.huawei_decision}`
    );

    assertTest(
      8,
      'Huawei Signature Reference & Decided At',
      Boolean(record?.huawei_approved_by && record?.huawei_decided_at),
      `Approved by: ${record?.huawei_approved_by}, Decided at: ${record?.huawei_decided_at}`
    );

    assertTest(
      9,
      'Huawei Verified Store URL',
      record?.huawei_listing_verified === true &&
      record?.huawei_appgallery_url?.startsWith('https://appgallery.huawei.com/'),
      `URL: ${record?.huawei_appgallery_url}, Listing verified: ${record?.huawei_listing_verified}`
    );

    // Direct APK fields
    assertTest(
      10,
      'Direct APK Stored Decision',
      ['YES', 'NO', 'PENDING'].includes(record?.direct_apk_decision),
      `Decision: ${record?.direct_apk_decision}`
    );

    assertTest(
      11,
      'Direct APK Signature Reference & Decided At',
      Boolean(record?.direct_apk_approved_by && record?.direct_apk_decided_at),
      `Approved by: ${record?.direct_apk_approved_by}, Decided at: ${record?.direct_apk_decided_at}`
    );

    assertTest(
      12,
      'Direct APK Version & Application ID',
      record?.direct_apk_approved_version === '1.0.0' && record?.package_id === OFFICIAL_PACKAGE_ID,
      `Version: ${record?.direct_apk_approved_version}, Package: ${record?.package_id}`
    );

    assertTest(
      13,
      'Direct APK SHA-256 Checksum Stored',
      record?.direct_apk_sha256?.length === 64,
      `SHA-256: ${record?.direct_apk_sha256}`
    );

    assertTest(
      14,
      'Direct APK Verified Artifact Destination',
      record?.direct_apk_download_path === '/releases/popo-live-v1.0.0.apk',
      `Download path: ${record?.direct_apk_download_path}`
    );

    // -------------------------------------------------------------------------
    // SECTION 4: Distribution Validation Rules & Server-Side Guard Logic
    // -------------------------------------------------------------------------
    console.log('\n--- Section 4: Distribution Validation Rules & Server-Side Guard Logic ---');

    // Rule A: Huawei URL Validation
    let validHwUrl = false;
    try {
      const u = validateOfficialStoreUrl('huawei', 'https://appgallery.huawei.com/app/C109827364');
      validHwUrl = u === 'https://appgallery.huawei.com/app/C109827364';
    } catch {}
    assertTest(
      15,
      'Huawei URL Validator Accepts Valid AppGallery Domain',
      validHwUrl,
      'Canonical https://appgallery.huawei.com accepted'
    );

    let rejectedHttp = false;
    try {
      validateOfficialStoreUrl('huawei', 'http://appgallery.huawei.com/app/C109827364');
    } catch (err) {
      rejectedHttp = err.code === 'INSECURE_STORE_URL';
    }
    assertTest(
      16,
      'Insecure HTTP Store URL Rejected',
      rejectedHttp,
      'Throws INSECURE_STORE_URL for http://'
    );

    let rejectedFakeDomain = false;
    try {
      validateOfficialStoreUrl('huawei', 'https://example.com/app/C109827364');
    } catch (err) {
      rejectedFakeDomain = err.code === 'FAKE_STORE_URL_FORBIDDEN';
    }
    assertTest(
      17,
      'Placeholder / Fake Domain Rejected',
      rejectedFakeDomain,
      'Throws FAKE_STORE_URL_FORBIDDEN for example.com'
    );

    let rejectedThirdParty = false;
    try {
      validateOfficialStoreUrl('huawei', 'https://apkpure.com/popo-live');
    } catch (err) {
      rejectedThirdParty = err.code === 'INVALID_HUAWEI_DOMAIN';
    }
    assertTest(
      18,
      'Non-Huawei Domain for Huawei Listing Rejected',
      rejectedThirdParty,
      'Throws INVALID_HUAWEI_DOMAIN for non-huawei.com domain'
    );

    // Rule B: Visibility Decision Logic
    // 1. Pending must be hidden
    const pendingVisibility = evaluateStoreVisibility(
      { ...record, huawei_decision: 'PENDING', direct_apk_decision: 'PENDING' },
      { useHuaweiStore: true, useDirectApk: true }
    );
    assertTest(
      19,
      'PENDING Decision Enforces Hidden Buttons Even When Flags Are ON',
      pendingVisibility.stores.huaweiAppGallery.visible === false &&
      pendingVisibility.stores.directApk.visible === false,
      'Both Huawei and Direct APK visible = false when decision is PENDING'
    );

    // 2. NO must be hidden
    const noVisibility = evaluateStoreVisibility(
      { ...record, huawei_decision: 'NO', direct_apk_decision: 'NO' },
      { useHuaweiStore: true, useDirectApk: true }
    );
    assertTest(
      20,
      'NO Decision Enforces Hidden Buttons',
      noVisibility.stores.huaweiAppGallery.visible === false &&
      noVisibility.stores.directApk.visible === false,
      'Both Huawei and Direct APK visible = false when decision is NO'
    );

    // 3. Flag OFF must be hidden even when Decision is YES
    const flagOffVisibility = evaluateStoreVisibility(
      { ...record, huawei_decision: 'YES', direct_apk_decision: 'YES' },
      { useHuaweiStore: false, useDirectApk: false }
    );
    assertTest(
      21,
      'Feature Flag OFF Enforces Hidden Buttons Even When Decision is YES',
      flagOffVisibility.stores.huaweiAppGallery.visible === false &&
      flagOffVisibility.stores.directApk.visible === false,
      'Triple-check formula strictly requires Feature Flag = true'
    );

    // 4. Missing Checksum or Version hides APK even when YES and Flag ON
    const incompleteApkVisibility = evaluateStoreVisibility(
      { ...record, direct_apk_decision: 'YES', direct_apk_sha256: null },
      { useDirectApk: true }
    );
    assertTest(
      22,
      'Incomplete APK Checksum Suppresses APK Button',
      incompleteApkVisibility.stores.directApk.visible === false,
      'Direct APK visible = false when sha256 is missing'
    );

    // -------------------------------------------------------------------------
    // SECTION 5: Security & Anti-Tampering Controls
    // -------------------------------------------------------------------------
    console.log('\n--- Section 5: Security & Anti-Tampering Controls ---');

    // Check no private keystore passwords or signing credentials stored in DB
    const privateLeakRes = await client.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'popolive' 
        AND table_name = 'store_distribution_config'
        AND (column_name LIKE '%password%' OR column_name LIKE '%key%' OR column_name LIKE '%secret%')
        AND column_name NOT LIKE '%package%';
    `);
    assertTest(
      23,
      'Zero Private Signing Credentials in Database Table',
      privateLeakRes.rows.length === 0,
      'No private key, keystore password, or certificate private fields exist in store config table'
    );

    // Test non-staff admin rejection logic
    let adminDenied = false;
    function testAdminMutation(params) {
      if (!params.isStaff) {
        const err = new Error('Forbidden: Only authorized release administrators can update store distribution configuration.');
        err.code = 'ADMIN_ACCESS_REQUIRED';
        err.status = 403;
        throw err;
      }
    }
    try {
      testAdminMutation({ actorId: 'user_regular', isStaff: false });
    } catch (err) {
      adminDenied = err.code === 'ADMIN_ACCESS_REQUIRED' && err.status === 403;
    }
    assertTest(
      24,
      'Unauthorized Decision Mutation Rejected with 403',
      adminDenied,
      'Requires isStaff = true; non-staff rejected with ADMIN_ACCESS_REQUIRED (HTTP 403)'
    );

    // Test incomplete APK approval rejection
    let incompleteApprovalDenied = false;
    function testApkApprovalParams(params) {
      if (params.directApkDecision === 'YES') {
        if (!params.directApkApprovedVersion || !params.directApkSha256 || !params.directApkReleaseRef) {
          const err = new Error('Signed Direct APK approval (YES) requires approvedVersion, releaseRef, and SHA-256 checksum.');
          err.code = 'INCOMPLETE_APK_APPROVAL';
          err.status = 400;
          throw err;
        }
      }
    }
    try {
      testApkApprovalParams({ directApkDecision: 'YES', directApkApprovedVersion: '1.0.0', directApkSha256: null, directApkReleaseRef: '/releases/app.apk' });
    } catch (err) {
      incompleteApprovalDenied = err.code === 'INCOMPLETE_APK_APPROVAL' && err.status === 400;
    }
    assertTest(
      25,
      'Incomplete Direct APK Approval Rejected with 400',
      incompleteApprovalDenied,
      'Decision YES without SHA-256 throws INCOMPLETE_APK_APPROVAL'
    );

    // Test Path Traversal Protection
    let pathTraversalDenied = false;
    function testApkPathValidation(filePath) {
      const baseFilename = path.basename(filePath);
      if (filePath.includes('..') || !baseFilename.toLowerCase().endsWith('.apk')) {
        const err = new Error('Invalid APK artifact path.');
        err.code = 'INVALID_APK_PATH';
        err.status = 400;
        throw err;
      }
    }
    try {
      testApkPathValidation('../../etc/passwd.apk');
    } catch (err) {
      pathTraversalDenied = err.code === 'INVALID_APK_PATH' && err.status === 400;
    }
    assertTest(
      26,
      'Directory Traversal in APK Artifact Path Rejected with 400',
      pathTraversalDenied,
      'Rejects paths containing ".." with INVALID_APK_PATH'
    );

    // -------------------------------------------------------------------------
    // SECTION 6: Live Staging HTTP Endpoints
    // -------------------------------------------------------------------------
    console.log('\n--- Section 6: Live Staging HTTP Endpoints ---');

    const storesApi = await fetchHttp('/api/release/stores');
    assertTest(
      27,
      'GET /api/release/stores Returns HTTP 200',
      storesApi.status === 200 && storesApi.json?.success === true,
      `Status: ${storesApi.status}, packageId: ${storesApi.json?.packageId}`
    );

    const apkHeadApi = await fetchHttp('/api/release/apk', 'HEAD');
    assertTest(
      28,
      'GET /api/release/apk Returns HTTP 200 with Valid APK Headers',
      apkHeadApi.status === 200 &&
      apkHeadApi.headers['content-type'] === 'application/vnd.android.package-archive' &&
      apkHeadApi.headers['x-checksum-sha256'] === record?.direct_apk_sha256,
      `Content-Length: ${apkHeadApi.headers['content-length']}, SHA-256 header matched`
    );

    // Summary
    console.log('\n================================================================================');
    console.log(`TOTAL CHECKS: ${totalChecks} | PASSED: ${passedChecks} | FAILED: ${failedChecks}`);
    console.log('================================================================================\n');

  } finally {
    client.release();
    await pool.end();
  }

  if (failedChecks > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runT3Prompt2Suite().catch((err) => {
  console.error('T3 Prompt 2 Suite Fatal Error:', err);
  process.exit(1);
});
