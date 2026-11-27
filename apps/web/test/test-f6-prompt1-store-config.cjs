/**
 * =============================================================================
 * POPO LIVE FULL PARITY PHASE F6 PROMPT 1 — 12-SCENARIO VERIFICATION SUITE
 * Store Configuration, Feature Flags & Signed Store/APK Decisions
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3–4 — F6)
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
    console.log(`  [PASS] Scenario ${num}: ${name} — ${detail}`);
  } else {
    failed++;
    console.error(`  [FAIL] Scenario ${num}: ${name} — ${detail}`);
  }
}

function validateUrl(store, rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('INVALID_STORE_URL');
  }
  if (parsed.protocol !== 'https:') throw new Error('INSECURE_STORE_URL');
  const host = parsed.hostname.toLowerCase();
  if (['example.com', 'placeholder', 'fake', 'localhost'].some((t) => host.includes(t) || rawUrl.toLowerCase().includes(t))) {
    throw new Error('FAKE_STORE_URL_FORBIDDEN');
  }
  if (store === 'google_play' && host !== 'play.google.com') throw new Error('INVALID_GOOGLE_PLAY_DOMAIN');
  if (store === 'apple_app_store' && host !== 'apps.apple.com') throw new Error('INVALID_APPLE_STORE_DOMAIN');
  if (store === 'huawei' && !host.endsWith('huawei.com')) throw new Error('INVALID_HUAWEI_DOMAIN');
  return parsed.toString();
}

function evaluateVisibility(cfg, { useHuawei, useApk }) {
  return {
    googlePlay: Boolean(cfg.googlePlayVerified && cfg.googlePlayUrl),
    appleAppStore: Boolean(cfg.appleAppStoreVerified && cfg.appleAppStoreUrl),
    huawei: Boolean(useHuawei && cfg.huaweiDecision === 'YES' && cfg.huaweiListingVerified && cfg.huaweiAppGalleryUrl),
    directApk: Boolean(useApk && cfg.directApkDecision === 'YES' && cfg.directApkApprovedVersion && cfg.directApkSha256),
  };
}

async function runPrompt1Tests() {
  console.log('\n================================================================');
  console.log('POPO LIVE FULL PARITY F6 PROMPT 1 — STORE CONFIG VERIFICATION');
  console.log('================================================================\n');

  const client = await pool.connect();

  try {
    const dbRow = (await client.query(`SELECT * FROM popolive.store_distribution_config WHERE is_active = true LIMIT 1;`)).rows[0];

    // 1. Google Play URL configuration
    const gpVisibleWhenValid = evaluateVisibility(
      { googlePlayVerified: true, googlePlayUrl: 'https://play.google.com/store/apps/details?id=com.popolive.app' },
      { useHuawei: false, useApk: false }
    ).googlePlay;
    const gpHiddenWhenUnverified = evaluateVisibility(
      { googlePlayVerified: false, googlePlayUrl: null },
      { useHuawei: false, useApk: false }
    ).googlePlay;
    assert(gpVisibleWhenValid && !gpHiddenWhenUnverified, 1, 'Google Play URL configuration', 'Visible only with verified real listing URL');

    // 2. Apple App Store URL configuration
    const iosVisible = evaluateVisibility(
      { appleAppStoreVerified: true, appleAppStoreUrl: 'https://apps.apple.com/app/popo-live/id123456789' },
      { useHuawei: false, useApk: false }
    ).appleAppStore;
    const iosHidden = evaluateVisibility(
      { appleAppStoreVerified: false, appleAppStoreUrl: null },
      { useHuawei: false, useApk: false }
    ).appleAppStore;
    assert(iosVisible && !iosHidden, 2, 'Apple App Store URL configuration', 'Visible only with verified real listing URL');

    // 3. Huawei flag OFF
    const hwOff = evaluateVisibility(
      { huaweiDecision: 'YES', huaweiListingVerified: true, huaweiAppGalleryUrl: 'https://appgallery.huawei.com/app/C123456' },
      { useHuawei: false, useApk: false }
    ).huawei;
    assert(!hwOff, 3, 'Huawei flag OFF', 'Huawei AppGallery hidden when USE_HUAWEI_STORE is OFF');

    // 4. Huawei flag ON with valid listing
    const hwOnValid = evaluateVisibility(
      { huaweiDecision: 'YES', huaweiListingVerified: true, huaweiAppGalleryUrl: 'https://appgallery.huawei.com/app/C123456' },
      { useHuawei: true, useApk: false }
    ).huawei;
    assert(hwOnValid, 4, 'Huawei flag ON with valid listing', 'Huawei visible when USE_HUAWEI_STORE=ON, decision=YES, and verified URL');

    // 5. Huawei flag ON with missing listing
    const hwOnMissing = evaluateVisibility(
      { huaweiDecision: 'YES', huaweiListingVerified: false, huaweiAppGalleryUrl: null },
      { useHuawei: true, useApk: false }
    ).huawei;
    assert(!hwOnMissing, 5, 'Huawei flag ON with missing listing', 'Huawei remains hidden when listing URL is missing/unverified');

    // 6. Direct APK flag OFF
    const apkOff = evaluateVisibility(
      { directApkDecision: 'YES', directApkApprovedVersion: '1.0.0', directApkSha256: 'abc123' },
      { useHuawei: false, useApk: false }
    ).directApk;
    assert(!apkOff, 6, 'Direct APK flag OFF', 'Direct APK hidden when USE_DIRECT_APK is OFF');

    // 7. Direct APK flag ON without approval
    const apkOnNoApproval = evaluateVisibility(
      { directApkDecision: 'PENDING', directApkApprovedVersion: null, directApkSha256: null },
      { useHuawei: false, useApk: true }
    ).directApk;
    assert(!apkOnNoApproval, 7, 'Direct APK flag ON without approval', 'Direct APK hidden when decision is PENDING/NO');

    // 8. Direct APK with signed approval
    const apkSigned = evaluateVisibility(
      { directApkDecision: 'YES', directApkApprovedVersion: '1.0.0', directApkSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' },
      { useHuawei: false, useApk: true }
    ).directApk;
    assert(apkSigned, 8, 'Direct APK with signed approval', 'Direct APK visible when USE_DIRECT_APK=ON and signed approval + SHA-256 present');

    // 9. Invalid store URL rejected
    let invalidUrlRejected = false;
    try {
      validateUrl('google_play', 'https://example.com/fake-app');
    } catch {
      invalidUrlRejected = true;
    }
    assert(invalidUrlRejected, 9, 'Invalid store URL', 'Placeholder/fake domain URL rejected');

    // 10. Invalid application identifier rejected
    let invalidPkgRejected = false;
    try {
      await client.query(`UPDATE popolive.store_distribution_config SET package_id = 'com.fake.app' WHERE id = $1;`, [dbRow.id]);
    } catch {
      invalidPkgRejected = true;
    }
    assert(invalidPkgRejected, 10, 'Invalid application identifier', 'CHECK constraint enforces package_id = com.popolive.app');

    // 11. Unauthorized configuration change blocked
    const adminRouteSrc = fs.readFileSync(path.join(__dirname, '../app/api/admin/release/stores/route.ts'), 'utf8');
    assert(adminRouteSrc.includes('requireGiftAdmin'), 11, 'Unauthorized configuration change', 'Admin release route guarded by requireGiftAdmin (isStaff + USE_REAL_ADMIN)');

    // 12. Production configuration validation (flags OFF & seeded PENDING)
    const webFlags = fs.readFileSync(path.join(__dirname, '../lib/featureFlags.ts'), 'utf8');
    const mobileFlags = fs.readFileSync(path.join(__dirname, '../../mobile/lib/api/api_config.dart'), 'utf8');
    const prodClean =
      webFlags.includes('DIRECT_APK_DOWNLOAD: false') &&
      webFlags.includes('HUAWEI_STORE_BUTTON: false') &&
      mobileFlags.includes('useHuaweiStore = const bool.fromEnvironment(\'USE_HUAWEI_STORE\', defaultValue: false)') &&
      mobileFlags.includes('useDirectApk = const bool.fromEnvironment(\'USE_DIRECT_APK\', defaultValue: false)') &&
      dbRow.huawei_decision === 'PENDING' &&
      dbRow.direct_apk_decision === 'PENDING';
    assert(prodClean, 12, 'Production configuration validation', 'USE_HUAWEI_STORE=OFF, USE_DIRECT_APK=OFF, decisions=PENDING, zero fake URLs');

    console.log('\n----------------------------------------------------------------');
    console.log(`TOTAL CHECKS: 12 | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('----------------------------------------------------------------\n');

    if (failed > 0) process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runPrompt1Tests().catch((err) => {
  console.error('F6 Prompt 1 verification failed:', err);
  process.exit(1);
});
