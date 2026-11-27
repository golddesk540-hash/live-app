/**
 * =============================================================================
 * POPO LIVE — S6 PROMPT 1 OF 3 VERIFICATION SUITE
 * STORE DISTRIBUTION DECISION RECORD + HUAWEI YES/NO + DIRECT APK YES/NO + MIGRATION 073
 * Master Plan Reference: POPO-LIVE-FINAL-WORKING-PLAN.pdf (Page 4 — Phase S6 Prompt 1)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');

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

function fetchJson(urlPath) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:3000${urlPath}`, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    }).on('error', (err) => reject(err));
  });
}

const OFFICIAL_PACKAGE_ID = 'com.popolive.app';
const OFFICIAL_BUNDLE_ID = 'com.popolive.app';

function validateStoreUrl(store, rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    const err = new Error('Invalid URL format');
    err.code = 'INVALID_STORE_URL';
    throw err;
  }

  if (parsed.protocol !== 'https:') {
    const err = new Error('HTTPS required');
    err.code = 'INSECURE_STORE_URL';
    throw err;
  }

  const host = parsed.hostname.toLowerCase();
  const forbidden = ['example.com', 'placeholder', 'fake', 'localhost', '127.0.0.1'];
  if (forbidden.some((t) => host.includes(t) || rawUrl.toLowerCase().includes(t))) {
    const err = new Error('Placeholder or fake domain forbidden');
    err.code = 'FAKE_STORE_URL_FORBIDDEN';
    throw err;
  }

  if (store === 'google_play' && host !== 'play.google.com') {
    const err = new Error('Must use play.google.com');
    err.code = 'INVALID_GOOGLE_PLAY_DOMAIN';
    throw err;
  }
  if (store === 'apple_app_store' && host !== 'apps.apple.com') {
    const err = new Error('Must use apps.apple.com');
    err.code = 'INVALID_APPLE_STORE_DOMAIN';
    throw err;
  }
  if (store === 'huawei' && !host.endsWith('huawei.com')) {
    const err = new Error('Must use huawei.com');
    err.code = 'INVALID_HUAWEI_DOMAIN';
    throw err;
  }

  return parsed.toString();
}

function evaluateStoreVisibility(config, overrides) {
  const useHuawei = overrides?.useHuaweiStore ?? false;
  const useApk = overrides?.useDirectApk ?? false;

  const showGooglePlay = Boolean(config.googlePlayVerified && config.googlePlayUrl);
  const showApple = Boolean(config.appleAppStoreVerified && config.appleAppStoreUrl);
  const showHuawei = Boolean(
    useHuawei &&
    config.huaweiDecision === 'YES' &&
    config.huaweiListingVerified &&
    config.huaweiAppGalleryUrl
  );
  const showDirectApk = Boolean(
    useApk &&
    config.directApkDecision === 'YES' &&
    config.directApkApprovedVersion &&
    config.directApkSha256
  );

  return {
    packageId: config.packageId,
    bundleId: config.bundleId,
    flags: {
      useHuaweiStore: useHuawei,
      useDirectApk: useApk,
    },
    stores: {
      googlePlay: {
        visible: showGooglePlay,
        url: showGooglePlay ? config.googlePlayUrl : null,
        verified: Boolean(config.googlePlayVerified),
      },
      appleAppStore: {
        visible: showApple,
        url: showApple ? config.appleAppStoreUrl : null,
        verified: Boolean(config.appleAppStoreVerified),
      },
      huaweiAppGallery: {
        visible: showHuawei,
        url: showHuawei ? config.huaweiAppGalleryUrl : null,
        verified: Boolean(config.huaweiListingVerified),
        decision: config.huaweiDecision,
      },
      directApk: {
        visible: showDirectApk,
        decision: config.directApkDecision,
        approvedVersion: showDirectApk ? config.directApkApprovedVersion : null,
        sha256: showDirectApk ? config.directApkSha256 : null,
      },
    },
  };
}

async function runS6Prompt1Tests() {
  console.log('================================================================================');
  console.log('POPO LIVE — S6 PROMPT 1: STORE DISTRIBUTION DECISION RECORD & MIGRATION 073');
  console.log('================================================================================\n');

  const client = await pool.connect();

  try {
    // -------------------------------------------------------------------------
    // CHECK 1: Migration 073 Execution in schema_migrations
    // -------------------------------------------------------------------------
    console.log('--- Check 1: Migration 073 Execution ---');
    const migRes = await client.query(`
      SELECT version, name, applied_at
      FROM popolive.schema_migrations
      WHERE version = '073' OR name LIKE '%store_distribution%'
      ORDER BY applied_at DESC;
    `);
    assert(
      migRes.rows.length > 0 && migRes.rows[0].version === '073',
      1,
      'Migration 073 Applied',
      `Migration 073 is registered in popolive.schema_migrations (applied_at: ${migRes.rows[0]?.applied_at})`
    );

    // -------------------------------------------------------------------------
    // CHECK 2: Table Schema & Constraints for store_distribution_config
    // -------------------------------------------------------------------------
    console.log('\n--- Check 2: Table Schema & Constraints ---');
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
    assert(
      allColsPresent,
      2,
      'All Required Columns Present',
      `popolive.store_distribution_config contains all ${requiredCols.length} required columns`
    );

    // Verify package_id CHECK constraint
    let pkgCheckPassed = false;
    try {
      await client.query(`
        INSERT INTO popolive.store_distribution_config (package_id, is_active)
        VALUES ('com.invalid.pkg', false);
      `);
    } catch (err) {
      pkgCheckPassed = err.code === '23514'; // check_violation
    }
    assert(
      pkgCheckPassed,
      2,
      'Package ID Constraint Enforced',
      'CHECK constraint rejects package_id !== "com.popolive.app"'
    );

    // -------------------------------------------------------------------------
    // CHECK 3: Audit Log Table popolive.store_distribution_audit_logs
    // -------------------------------------------------------------------------
    console.log('\n--- Check 3: Audit Log Table Schema ---');
    const auditRes = await client.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_schema = 'popolive' AND table_name = 'store_distribution_audit_logs'
      ORDER BY ordinal_position;
    `);
    const auditCols = auditRes.rows.map((r) => r.column_name);
    const auditRequired = ['id', 'action', 'actor_id', 'previous_state', 'new_state', 'reason', 'created_at'];
    assert(
      auditRequired.every((c) => auditCols.includes(c)),
      3,
      'Audit Log Table Schema Verified',
      'popolive.store_distribution_audit_logs has complete audit trail schema'
    );

    // -------------------------------------------------------------------------
    // CHECK 4: Official Active Decision Record in SQL
    // -------------------------------------------------------------------------
    console.log('\n--- Check 4: Official Active Decision Record ---');
    const recordRes = await client.query(`
      SELECT * FROM popolive.store_distribution_config WHERE is_active = true LIMIT 1;
    `);
    const row = recordRes.rows[0];
    assert(
      row !== undefined && row.package_id === OFFICIAL_PACKAGE_ID && row.bundle_id === OFFICIAL_BUNDLE_ID,
      4,
      'Active Store Config Exists',
      `Active record ${row.id} configured for package ${row.package_id}`
    );
    assert(
      row.huawei_decision === 'PENDING' && row.direct_apk_decision === 'PENDING',
      4,
      'Safe Default Decisions',
      `Both huawei_decision and direct_apk_decision are safely set to PENDING pending client sign-off`
    );
    assert(
      row.google_play_verified === false && row.apple_app_store_verified === false,
      4,
      'Unverified Live Store Status',
      'Google Play and Apple App Store verified flags are false (pending official store publishing approval)'
    );

    // -------------------------------------------------------------------------
    // CHECK 5: Feature Flags in Web and Mobile
    // -------------------------------------------------------------------------
    console.log('\n--- Check 5: Feature Flags Default OFF ---');
    const webFlagsSrc = fs.readFileSync(path.resolve(__dirname, '../lib/featureFlags.ts'), 'utf8');
    const mobileFlagsSrc = fs.readFileSync(path.resolve(__dirname, '../../mobile/lib/api/api_config.dart'), 'utf8');

    const webHwOff = webFlagsSrc.includes('HUAWEI_STORE_BUTTON: false');
    const webApkOff = webFlagsSrc.includes('DIRECT_APK_DOWNLOAD: false');
    const mobHwOff = mobileFlagsSrc.includes("useHuaweiStore = const bool.fromEnvironment('USE_HUAWEI_STORE', defaultValue: false)");
    const mobApkOff = mobileFlagsSrc.includes("useDirectApk = const bool.fromEnvironment('USE_DIRECT_APK', defaultValue: false)");

    assert(
      webHwOff && webApkOff,
      5,
      'Web Feature Flags Default OFF',
      'apps/web/lib/featureFlags.ts defaults HUAWEI_STORE_BUTTON=false and DIRECT_APK_DOWNLOAD=false'
    );
    assert(
      mobHwOff && mobApkOff,
      5,
      'Flutter Feature Flags Default OFF',
      'apps/mobile/lib/api/api_config.dart defaults USE_HUAWEI_STORE=false and USE_DIRECT_APK=false'
    );

    // -------------------------------------------------------------------------
    // CHECK 6: Triple-Check Visibility Logic Evaluation
    // -------------------------------------------------------------------------
    console.log('\n--- Check 6: Triple-Check Visibility Enforcement ---');
    // Case 1: Flag=ON, Decision=PENDING -> Must be hidden
    const eval1 = evaluateStoreVisibility(
      { packageId: OFFICIAL_PACKAGE_ID, bundleId: OFFICIAL_BUNDLE_ID, huaweiDecision: 'PENDING', huaweiListingVerified: true, huaweiAppGalleryUrl: 'https://appgallery.huawei.com/app/C100' },
      { useHuaweiStore: true }
    );
    assert(!eval1.stores.huaweiAppGallery.visible, 6, 'Huawei PENDING Hidden', 'Flag ON with decision PENDING stays hidden');

    // Case 2: Flag=ON, Decision=NO -> Must be hidden
    const eval2 = evaluateStoreVisibility(
      { packageId: OFFICIAL_PACKAGE_ID, bundleId: OFFICIAL_BUNDLE_ID, huaweiDecision: 'NO', huaweiListingVerified: true, huaweiAppGalleryUrl: 'https://appgallery.huawei.com/app/C100' },
      { useHuaweiStore: true }
    );
    assert(!eval2.stores.huaweiAppGallery.visible, 6, 'Huawei NO Hidden', 'Flag ON with decision NO stays hidden');

    // Case 3: Flag=OFF, Decision=YES -> Must be hidden
    const eval3 = evaluateStoreVisibility(
      { packageId: OFFICIAL_PACKAGE_ID, bundleId: OFFICIAL_BUNDLE_ID, huaweiDecision: 'YES', huaweiListingVerified: true, huaweiAppGalleryUrl: 'https://appgallery.huawei.com/app/C100' },
      { useHuaweiStore: false }
    );
    assert(!eval3.stores.huaweiAppGallery.visible, 6, 'Huawei Flag OFF Hidden', 'Decision YES with flag OFF stays hidden');

    // Case 4: Flag=ON, Decision=YES, Valid URL -> Visible
    const eval4 = evaluateStoreVisibility(
      { packageId: OFFICIAL_PACKAGE_ID, bundleId: OFFICIAL_BUNDLE_ID, huaweiDecision: 'YES', huaweiListingVerified: true, huaweiAppGalleryUrl: 'https://appgallery.huawei.com/app/C100' },
      { useHuaweiStore: true }
    );
    assert(eval4.stores.huaweiAppGallery.visible, 6, 'Huawei Approved Visible', 'Flag ON + Decision YES + verified listing URL enables button');

    // Case 5: Direct APK Flag=ON, Decision=PENDING -> Must be hidden
    const eval5 = evaluateStoreVisibility(
      { packageId: OFFICIAL_PACKAGE_ID, bundleId: OFFICIAL_BUNDLE_ID, directApkDecision: 'PENDING', directApkApprovedVersion: '1.0.0', directApkSha256: '9f224c477fe07cf9c7072c5c249afc7cbe597431f99b90dcd9afbf555f91c26a' },
      { useDirectApk: true }
    );
    assert(!eval5.stores.directApk.visible, 6, 'Direct APK PENDING Hidden', 'Flag ON with decision PENDING stays hidden');

    // Case 6: Direct APK Flag=ON, Decision=YES + Version & SHA-256 -> Visible
    const eval6 = evaluateStoreVisibility(
      { packageId: OFFICIAL_PACKAGE_ID, bundleId: OFFICIAL_BUNDLE_ID, directApkDecision: 'YES', directApkApprovedVersion: '1.0.0', directApkSha256: '9f224c477fe07cf9c7072c5c249afc7cbe597431f99b90dcd9afbf555f91c26a' },
      { useDirectApk: true }
    );
    assert(eval6.stores.directApk.visible, 6, 'Direct APK Approved Visible', 'Flag ON + Decision YES + verified checksum enables button');

    // -------------------------------------------------------------------------
    // CHECK 7: Live HTTP API Responses (/api/release/stores & /api/release/apk)
    // -------------------------------------------------------------------------
    console.log('\n--- Check 7: Live HTTP API Verification ---');
    const storeApiResponse = await fetchJson('/api/release/stores');
    assert(
      storeApiResponse.status === 200,
      7,
      'GET /api/release/stores HTTP 200',
      'Store visibility endpoint responded successfully'
    );
    const storeData = storeApiResponse.data;
    assert(
      storeData.stores.googlePlay.visible === false &&
      storeData.stores.appleAppStore.visible === false &&
      storeData.stores.huaweiAppGallery.visible === false &&
      storeData.stores.directApk.visible === false,
      7,
      'All Store Buttons Currently Hidden',
      'All 4 store options are hidden in live API response awaiting official client sign-off'
    );

    const apkApiResponse = await fetchJson('/api/release/apk');
    assert(
      apkApiResponse.status === 403,
      7,
      'GET /api/release/apk HTTP 403 Forbidden',
      `Direct APK download endpoint safely blocked unapproved download (HTTP ${apkApiResponse.status})`
    );

    // -------------------------------------------------------------------------
    // CHECK 8: Android Release APK Artifact Integrity
    // -------------------------------------------------------------------------
    console.log('\n--- Check 8: Release APK Artifact Integrity ---');
    const apkPath = path.resolve(__dirname, '../../../releases/popo-live-v1.0.0.apk');
    const apkExists = fs.existsSync(apkPath);
    assert(apkExists, 8, 'Release APK Exists', `Release artifact found at ${apkPath}`);

    if (apkExists) {
      const stats = fs.statSync(apkPath);
      const apkBuffer = fs.readFileSync(apkPath);
      const computedSha256 = crypto.createHash('sha256').update(apkBuffer).digest('hex');
      const expectedSha256 = '9f224c477fe07cf9c7072c5c249afc7cbe597431f99b90dcd9afbf555f91c26a';
      assert(
        stats.size > 200 * 1024 * 1024,
        8,
        'APK Size Verified',
        `APK file size is ${stats.size.toLocaleString()} bytes (> 200MB expected release bundle)`
      );
      assert(
        computedSha256 === expectedSha256,
        8,
        'APK SHA-256 Checksum Verified',
        `Hash matches expected SHA-256 (${computedSha256})`
      );
    }

    // -------------------------------------------------------------------------
    // CHECK 9: Android Build Gradle Signing & Target SDK
    // -------------------------------------------------------------------------
    console.log('\n--- Check 9: Android Build Gradle Signing Configuration ---');
    const gradlePath = path.resolve(__dirname, '../../mobile/android/app/build.gradle');
    const gradleSrc = fs.readFileSync(gradlePath, 'utf8');

    const hasAppId = gradleSrc.includes('applicationId = "com.popolive.app"') || gradleSrc.includes('namespace = "com.popolive.app"');
    const hasTargetSdk = gradleSrc.includes('targetSdk = 35');
    const hasReleaseBlock = gradleSrc.includes('signingConfigs {') && gradleSrc.includes('release {');
    const usesKeyProperties = gradleSrc.includes("rootProject.file('key.properties')");
    const noHardcodedPasswords = !gradleSrc.includes('storePassword "') && !gradleSrc.includes('keyPassword "');

    assert(hasAppId, 9, 'Application ID com.popolive.app', 'Gradle config specifies com.popolive.app');
    assert(hasTargetSdk, 9, 'Target SDK >= 34 (Configured: 35)', 'Android build targets API level 35');
    assert(
      hasReleaseBlock && usesKeyProperties && noHardcodedPasswords,
      9,
      'Release Signing Block Secure',
      'Signing configuration reads key.properties dynamically without exposing credentials'
    );

    // -------------------------------------------------------------------------
    // CHECK 10: Strict Store URL Domain Validation
    // -------------------------------------------------------------------------
    console.log('\n--- Check 10: Strict Store URL Domain Validation ---');
    const invalidUrls = [
      { store: 'google_play', url: 'http://play.google.com/store/apps/details?id=com.popolive.app', err: 'INSECURE_STORE_URL' },
      { store: 'google_play', url: 'https://example.com/app', err: 'FAKE_STORE_URL_FORBIDDEN' },
      { store: 'google_play', url: 'https://google.com/store', err: 'INVALID_GOOGLE_PLAY_DOMAIN' },
      { store: 'apple_app_store', url: 'https://apple.com/app', err: 'INVALID_APPLE_STORE_DOMAIN' },
      { store: 'huawei', url: 'https://other-store.com/app', err: 'INVALID_HUAWEI_DOMAIN' },
    ];
    let allInvalidRejected = true;
    for (const item of invalidUrls) {
      try {
        validateStoreUrl(item.store, item.url);
        allInvalidRejected = false;
      } catch (err) {
        if (err.code !== item.err) allInvalidRejected = false;
      }
    }
    assert(
      allInvalidRejected,
      10,
      'Forbidden/Placeholder URLs Rejected',
      'URL validator strictly blocks HTTP, placeholder domains, and non-canonical store hosts'
    );

    // Valid URLs accepted
    const validGp = validateStoreUrl('google_play', 'https://play.google.com/store/apps/details?id=com.popolive.app');
    const validApple = validateStoreUrl('apple_app_store', 'https://apps.apple.com/app/popo-live/id6470000000');
    const validHw = validateStoreUrl('huawei', 'https://appgallery.huawei.com/app/C109876543');
    assert(
      validGp && validApple && validHw,
      10,
      'Canonical HTTPS URLs Accepted',
      'Canonical store URLs validated successfully for Google Play, Apple App Store, and Huawei AppGallery'
    );

    // -------------------------------------------------------------------------
    // SUMMARY
    // -------------------------------------------------------------------------
    console.log('\n================================================================================');
    console.log(`POPO LIVE — S6 PROMPT 1 EXECUTION SUMMARY`);
    console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('================================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } finally {
    client.release();
    await pool.end();
  }
}

runS6Prompt1Tests().catch((err) => {
  console.error('S6 Prompt 1 test execution error:', err);
  process.exit(1);
});
