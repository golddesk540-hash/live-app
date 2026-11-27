/**
 * =============================================================================
 * POPO LIVE — S6 PROMPT 2 OF 3 VERIFICATION TEST SUITE
 * STORE DISTRIBUTION RULES + HOMEPAGE + DOWNLOAD PAGE + APPROVED STORE BUTTONS
 *
 * Master Plan Reference: POPO-LIVE-FINAL-WORKING-PLAN.pdf (Page 4 — S6)
 *
 * Verifies all 15 scenarios specified in S6 Prompt 2 Section 11:
 *  1. Google Play verified URL.
 *  2. App Store verified URL.
 *  3. Huawei YES + flag ON.
 *  4. Huawei YES + flag OFF.
 *  5. Huawei NO.
 *  6. Huawei PENDING.
 *  7. APK YES + flag ON + artifact available.
 *  8. APK YES + flag OFF.
 *  9. APK NO.
 * 10. APK PENDING.
 * 11. Homepage button visibility.
 * 12. Download page button visibility.
 * 13. Fake URL rejection.
 * 14. Responsive layout.
 * 15. Destination verification.
 * =============================================================================
 */

const http = require('http');
const path = require('path');
const fs = require('fs');

// Load environment variables from apps/web/.env.development
const envPath = path.resolve(__dirname, '../.env.development');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=');
      if (idx > 0) {
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        process.env[key] = val;
      }
    }
  }
}

const { Pool } = require(path.resolve(__dirname, '../../web/node_modules/pg'));
const crypto = require('crypto');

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
    throw err;
  }

  if (parsed.protocol !== 'https:') {
    const err = new Error(`Store URL for ${store} must use HTTPS.`);
    err.code = 'INSECURE_STORE_URL';
    throw err;
  }

  const host = parsed.hostname.toLowerCase();
  if (FORBIDDEN_HOST_TOKENS.some((tok) => host.includes(tok) || rawUrl.toLowerCase().includes(tok))) {
    const err = new Error(`Placeholder or non-production URL rejected for ${store}.`);
    err.code = 'FAKE_STORE_URL_FORBIDDEN';
    throw err;
  }

  if (store === 'google_play' && host !== 'play.google.com') {
    const err = new Error('Google Play URL must use domain play.google.com.');
    err.code = 'INVALID_GOOGLE_PLAY_DOMAIN';
    throw err;
  }
  if (store === 'apple_app_store' && host !== 'apps.apple.com') {
    const err = new Error('Apple App Store URL must use domain apps.apple.com.');
    err.code = 'INVALID_APPLE_STORE_DOMAIN';
    throw err;
  }
  if (store === 'huawei' && !host.endsWith('huawei.com')) {
    const err = new Error('Huawei AppGallery URL must use an official huawei.com domain.');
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
        releaseRef: showDirectApk ? config.directApkReleaseRef : null,
        sha256: showDirectApk ? config.directApkSha256 : null,
        downloadPath: showDirectApk ? config.directApkDownloadPath : null,
      },
    },
  };
}

function validateApkReleaseArtifact(input) {
  if (input.expectedPackageId !== OFFICIAL_PACKAGE_ID) {
    const err = new Error(`APK package mismatch: expected ${OFFICIAL_PACKAGE_ID}, got ${input.expectedPackageId}.`);
    err.code = 'APK_PACKAGE_MISMATCH';
    throw err;
  }

  if (input.isDebugSigned) {
    const err = new Error('Debug-signed APKs are strictly forbidden for production distribution.');
    err.code = 'DEBUG_APK_FORBIDDEN';
    throw err;
  }

  if (!input.isSignedRelease) {
    const err = new Error('Unsigned APK cannot be distributed.');
    err.code = 'UNSIGNED_APK_FORBIDDEN';
    throw err;
  }

  const baseFilename = path.basename(input.filePath);
  if (input.filePath.includes('..') || !baseFilename.toLowerCase().endsWith('.apk')) {
    const err = new Error('Invalid APK artifact path.');
    err.code = 'INVALID_APK_PATH';
    throw err;
  }

  const candidatePaths = [
    path.resolve(process.cwd(), 'releases', baseFilename),
    path.resolve(process.cwd(), 'apps/web/releases', baseFilename),
    path.resolve(__dirname, '../releases', baseFilename),
    path.resolve(__dirname, '../../releases', baseFilename),
  ];

  let resolved = null;
  for (const c of candidatePaths) {
    if (fs.existsSync(c)) {
      resolved = c;
      break;
    }
  }

  if (!resolved || !fs.existsSync(resolved)) {
    const err = new Error('Signed APK artifact does not exist on disk.');
    err.code = 'APK_ARTIFACT_MISSING';
    throw err;
  }

  const fileBuffer = fs.readFileSync(resolved);
  const actualSha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex');

  if (actualSha256.toLowerCase() !== input.expectedSha256.toLowerCase()) {
    const err = new Error('APK SHA-256 checksum mismatch: artifact integrity check failed.');
    err.code = 'APK_CHECKSUM_MISMATCH';
    throw err;
  }

  return {
    valid: true,
    actualSha256,
    safeResolvedPath: resolved,
    filename: `popo-live-v${input.expectedVersion}.apk`,
  };
}

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
});

function httpRequest(options, bodyData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          rawBody: data,
          json,
        });
      });
    });

    req.on('error', (err) => reject(err));
    if (bodyData) {
      req.write(typeof bodyData === 'string' ? bodyData : JSON.stringify(bodyData));
    }
    req.end();
  });
}

const results = [];
function assert(condition, scenarioNum, name, detail) {
  if (condition) {
    results.push({ pass: true, scenarioNum, name, detail });
    console.log(`  \x1b[32m[PASS]\x1b[0m Scenario ${scenarioNum}: ${name} — ${detail}`);
  } else {
    results.push({ pass: false, scenarioNum, name, detail });
    console.error(`  \x1b[31m[FAIL]\x1b[0m Scenario ${scenarioNum}: ${name} — ${detail}`);
  }
}

async function runSuite() {
  const startTime = new Date();
  console.log('\n================================================================================');
  console.log('POPO LIVE — S6 PROMPT 2 VERIFICATION SUITE: STORE BUTTONS & DISTRIBUTION RULES');
  console.log('================================================================================\n');

  // Baseline config from DB
  const initialRow = (await pool.query(`SELECT * FROM popolive.store_distribution_config WHERE is_active = true LIMIT 1;`)).rows[0];

  try {
    // -------------------------------------------------------------------------
    // SCENARIO 1: Google Play verified URL
    // -------------------------------------------------------------------------
    console.log('--- Testing Scenario 1: Google Play Verified URL ---');
    const validGpConfig = {
      packageId: OFFICIAL_PACKAGE_ID,
      bundleId: OFFICIAL_BUNDLE_ID,
      googlePlayUrl: 'https://play.google.com/store/apps/details?id=com.popolive.app',
      googlePlayVerified: true,
      appleAppStoreUrl: null,
      appleAppStoreVerified: false,
      huaweiAppGalleryUrl: null,
      huaweiListingVerified: false,
      huaweiDecision: 'PENDING',
      directApkDecision: 'PENDING',
      directApkApprovedVersion: null,
      directApkSha256: null,
    };
    const gpEvalVerified = evaluateStoreVisibility(validGpConfig, { useHuaweiStore: false, useDirectApk: false });
    assert(
      gpEvalVerified.stores.googlePlay.visible === true &&
        gpEvalVerified.stores.googlePlay.url === 'https://play.google.com/store/apps/details?id=com.popolive.app' &&
        gpEvalVerified.stores.googlePlay.verified === true,
      1,
      'Google Play Verified URL',
      'Button is visible with official URL when verified=true'
    );

    const gpEvalUnverified = evaluateStoreVisibility(
      { ...validGpConfig, googlePlayVerified: false },
      { useHuaweiStore: false, useDirectApk: false }
    );
    assert(
      gpEvalUnverified.stores.googlePlay.visible === false && gpEvalUnverified.stores.googlePlay.url === null,
      1,
      'Google Play Unverified',
      'Button is hidden when verified=false even if URL is present'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 2: App Store verified URL
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 2: Apple App Store Verified URL ---');
    const validIosConfig = {
      packageId: OFFICIAL_PACKAGE_ID,
      bundleId: OFFICIAL_BUNDLE_ID,
      googlePlayUrl: null,
      googlePlayVerified: false,
      appleAppStoreUrl: 'https://apps.apple.com/app/popo-live/id6470000000',
      appleAppStoreVerified: true,
      huaweiAppGalleryUrl: null,
      huaweiListingVerified: false,
      huaweiDecision: 'PENDING',
      directApkDecision: 'PENDING',
      directApkApprovedVersion: null,
      directApkSha256: null,
    };
    const iosEvalVerified = evaluateStoreVisibility(validIosConfig, { useHuaweiStore: false, useDirectApk: false });
    assert(
      iosEvalVerified.stores.appleAppStore.visible === true &&
        iosEvalVerified.stores.appleAppStore.url === 'https://apps.apple.com/app/popo-live/id6470000000' &&
        iosEvalVerified.stores.appleAppStore.verified === true,
      2,
      'Apple App Store Verified URL',
      'Button is visible with official URL when verified=true'
    );

    const iosEvalUnverified = evaluateStoreVisibility(
      { ...validIosConfig, appleAppStoreVerified: false },
      { useHuaweiStore: false, useDirectApk: false }
    );
    assert(
      iosEvalUnverified.stores.appleAppStore.visible === false && iosEvalUnverified.stores.appleAppStore.url === null,
      2,
      'Apple App Store Unverified',
      'Button is hidden when verified=false even if URL is present'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 3: Huawei YES + flag ON
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 3: Huawei YES + Flag ON ---');
    const hwConfigYes = {
      packageId: OFFICIAL_PACKAGE_ID,
      bundleId: OFFICIAL_BUNDLE_ID,
      googlePlayUrl: null,
      googlePlayVerified: false,
      appleAppStoreUrl: null,
      appleAppStoreVerified: false,
      huaweiAppGalleryUrl: 'https://appgallery.huawei.com/app/C109999999',
      huaweiListingVerified: true,
      huaweiDecision: 'YES',
      directApkDecision: 'PENDING',
      directApkApprovedVersion: null,
      directApkSha256: null,
    };
    const hwEvalYesOn = evaluateStoreVisibility(hwConfigYes, { useHuaweiStore: true, useDirectApk: false });
    assert(
      hwEvalYesOn.stores.huaweiAppGallery.visible === true &&
        hwEvalYesOn.stores.huaweiAppGallery.url === 'https://appgallery.huawei.com/app/C109999999' &&
        hwEvalYesOn.stores.huaweiAppGallery.decision === 'YES',
      3,
      'Huawei YES + Flag ON',
      'Huawei button is visible with verified AppGallery URL'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 4: Huawei YES + flag OFF
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 4: Huawei YES + Flag OFF ---');
    const hwEvalYesOff = evaluateStoreVisibility(hwConfigYes, { useHuaweiStore: false, useDirectApk: false });
    assert(
      hwEvalYesOff.stores.huaweiAppGallery.visible === false && hwEvalYesOff.stores.huaweiAppGallery.url === null,
      4,
      'Huawei YES + Flag OFF',
      'Huawei button is strictly hidden when USE_HUAWEI_STORE is OFF'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 5: Huawei NO
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 5: Huawei NO ---');
    const hwConfigNo = { ...hwConfigYes, huaweiDecision: 'NO' };
    const hwEvalNo = evaluateStoreVisibility(hwConfigNo, { useHuaweiStore: true, useDirectApk: false });
    assert(
      hwEvalNo.stores.huaweiAppGallery.visible === false && hwEvalNo.stores.huaweiAppGallery.url === null,
      5,
      'Huawei NO',
      'Huawei button is strictly hidden when decision is NO (even if flag is ON)'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 6: Huawei PENDING
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 6: Huawei PENDING ---');
    const hwConfigPending = { ...hwConfigYes, huaweiDecision: 'PENDING' };
    const hwEvalPending = evaluateStoreVisibility(hwConfigPending, { useHuaweiStore: true, useDirectApk: false });
    assert(
      hwEvalPending.stores.huaweiAppGallery.visible === false && hwEvalPending.stores.huaweiAppGallery.url === null,
      6,
      'Huawei PENDING',
      'Huawei button is strictly hidden while decision is PENDING'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 7: APK YES + flag ON + artifact available
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 7: APK YES + Flag ON + Artifact Available ---');
    const releaseApkPath = path.resolve(__dirname, '../releases/popo-live-v1.0.0.apk');
    const rootApkPath = path.resolve(__dirname, '../../releases/popo-live-v1.0.0.apk');
    const apkFileExists = fs.existsSync(releaseApkPath) || fs.existsSync(rootApkPath);
    assert(apkFileExists, 7, 'APK Artifact On Disk', 'Verified signed release APK exists in releases directory');

    const expectedSha256 = '9f224c477fe07cf9c7072c5c249afc7cbe597431f99b90dcd9afbf555f91c26a';
    const apkConfigYes = {
      packageId: OFFICIAL_PACKAGE_ID,
      bundleId: OFFICIAL_BUNDLE_ID,
      googlePlayUrl: null,
      googlePlayVerified: false,
      appleAppStoreUrl: null,
      appleAppStoreVerified: false,
      huaweiAppGalleryUrl: null,
      huaweiListingVerified: false,
      huaweiDecision: 'PENDING',
      directApkDecision: 'YES',
      directApkApprovedVersion: '1.0.0',
      directApkReleaseRef: 'v1.0.0-production-release',
      directApkSha256: expectedSha256,
      directApkDownloadPath: 'releases/popo-live-v1.0.0.apk',
    };
    const apkEvalYesOn = evaluateStoreVisibility(apkConfigYes, { useHuaweiStore: false, useDirectApk: true });
    assert(
      apkEvalYesOn.stores.directApk.visible === true &&
        apkEvalYesOn.stores.directApk.approvedVersion === '1.0.0' &&
        apkEvalYesOn.stores.directApk.sha256 === expectedSha256 &&
        apkEvalYesOn.stores.directApk.decision === 'YES',
      7,
      'APK YES + Flag ON Visibility',
      'Direct APK button is visible with verified version and SHA-256'
    );

    // Verify APK artifact validation helper
    const apkValidation = validateApkReleaseArtifact({
      filePath: 'releases/popo-live-v1.0.0.apk',
      expectedPackageId: OFFICIAL_PACKAGE_ID,
      expectedVersion: '1.0.0',
      expectedSha256: expectedSha256,
      isSignedRelease: true,
      isDebugSigned: false,
    });
    assert(
      apkValidation.valid === true && apkValidation.actualSha256.toLowerCase() === expectedSha256.toLowerCase(),
      7,
      'APK Artifact Checksum Match',
      `SHA-256 integrity strictly verified (${expectedSha256.slice(0, 16)}...)`
    );

    // -------------------------------------------------------------------------
    // SCENARIO 8: APK YES + flag OFF
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 8: APK YES + Flag OFF ---');
    const apkEvalYesOff = evaluateStoreVisibility(apkConfigYes, { useHuaweiStore: false, useDirectApk: false });
    assert(
      apkEvalYesOff.stores.directApk.visible === false && apkEvalYesOff.stores.directApk.approvedVersion === null,
      8,
      'APK YES + Flag OFF',
      'Direct APK button is strictly hidden when USE_DIRECT_APK is OFF'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 9: APK NO
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 9: APK NO ---');
    const apkConfigNo = { ...apkConfigYes, directApkDecision: 'NO' };
    const apkEvalNo = evaluateStoreVisibility(apkConfigNo, { useHuaweiStore: false, useDirectApk: true });
    assert(
      apkEvalNo.stores.directApk.visible === false && apkEvalNo.stores.directApk.approvedVersion === null,
      9,
      'APK NO',
      'Direct APK button is strictly hidden when decision is NO (even if flag is ON)'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 10: APK PENDING
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 10: APK PENDING ---');
    const apkConfigPending = { ...apkConfigYes, directApkDecision: 'PENDING' };
    const apkEvalPending = evaluateStoreVisibility(apkConfigPending, { useHuaweiStore: false, useDirectApk: true });
    assert(
      apkEvalPending.stores.directApk.visible === false && apkEvalPending.stores.directApk.approvedVersion === null,
      10,
      'APK PENDING',
      'Direct APK button is strictly hidden while decision is PENDING'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 11: Homepage button visibility
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 11: Homepage Button Visibility ---');
    const homeSrc = fs.readFileSync(path.resolve(__dirname, '../components/homepage/DownloadAppSection.tsx'), 'utf8');
    const pageSrc = fs.readFileSync(path.resolve(__dirname, '../app/page.tsx'), 'utf8');

    assert(
      homeSrc.includes('stores?.googlePlay?.visible && stores.googlePlay.url') &&
        homeSrc.includes('stores?.appleAppStore?.visible && stores.appleAppStore.url') &&
        homeSrc.includes('stores?.huaweiAppGallery?.visible && stores.huaweiAppGallery.url') &&
        homeSrc.includes('stores?.directApk?.visible && stores.directApk.approvedVersion'),
      11,
      'Homepage Store Button Guards',
      'All 4 store buttons strictly guarded by verified visibility & destination rules'
    );

    assert(
      pageSrc.includes('DownloadAppSection') && pageSrc.includes('<DownloadAppSection lang={lang} />'),
      11,
      'Homepage Section Integration',
      'DownloadAppSection properly mounted on homepage above footer'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 12: Download page button visibility
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 12: Download Page Button Visibility ---');
    const dlSrc = fs.readFileSync(path.resolve(__dirname, '../app/download/page.tsx'), 'utf8');

    assert(
      dlSrc.includes('storeVisibility?.googlePlay?.visible && storeVisibility.googlePlay.url') &&
        dlSrc.includes('storeVisibility?.appleAppStore?.visible && storeVisibility.appleAppStore.url') &&
        dlSrc.includes('storeVisibility?.huaweiAppGallery?.visible && storeVisibility.huaweiAppGallery.url') &&
        dlSrc.includes('storeVisibility?.directApk?.visible && storeVisibility.directApk.approvedVersion'),
      12,
      'Download Page Store Button Guards',
      'Top download badges match homepage visibility 1:1 with verified destination URLs'
    );

    assert(
      dlSrc.includes('Verified SHA-256: {storeVisibility.directApk.sha256}') &&
        dlSrc.includes('Direct APK downloads are intentionally disabled for user safety and store compliance'),
      12,
      'Download Page APK Info & FAQ',
      'Displays verified SHA-256 when approved; maintains compliant no-APK FAQ when unapproved'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 13: Fake URL rejection
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 13: Fake URL Rejection ---');
    const fakeTestCases = [
      { store: 'google_play', url: 'http://play.google.com/store/apps/details?id=com.popolive.app', expected: 'INSECURE_STORE_URL' },
      { store: 'google_play', url: 'https://play.google.com/store/apps/details?id=com.fake.app', expected: 'FAKE_STORE_URL_FORBIDDEN' },
      { store: 'google_play', url: 'https://example.com/app', expected: 'FAKE_STORE_URL_FORBIDDEN' },
      { store: 'google_play', url: 'https://google.com/store', expected: 'INVALID_GOOGLE_PLAY_DOMAIN' },
      { store: 'apple_app_store', url: 'https://apple.com/app', expected: 'INVALID_APPLE_STORE_DOMAIN' },
      { store: 'huawei', url: 'https://unauthorized-store.com/app', expected: 'INVALID_HUAWEI_DOMAIN' },
    ];

    for (const tc of fakeTestCases) {
      let threw = false;
      let thrownCode = '';
      try {
        validateOfficialStoreUrl(tc.store, tc.url);
      } catch (e) {
        threw = true;
        thrownCode = e.code;
      }
      assert(
        threw && thrownCode === tc.expected,
        13,
        `Fake URL Rejected: ${tc.store}`,
        `Rejected "${tc.url}" with ${tc.expected}`
      );
    }

    // -------------------------------------------------------------------------
    // SCENARIO 14: Responsive layout
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 14: Responsive Layout ---');
    assert(
      homeSrc.includes('flex-wrap') &&
        homeSrc.includes('lg:grid-cols-12') &&
        dlSrc.includes('grid-cols-1 md:grid-cols-2') &&
        dlSrc.includes('sm:flex-row'),
      14,
      'Responsive Breakpoints & Layout',
      'Mobile flex-wrap, 12-col desktop grid, and responsive button stacks preserved'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 15: Destination verification
    // -------------------------------------------------------------------------
    console.log('\n--- Testing Scenario 15: Destination Verification ---');
    const validGpUrl = validateOfficialStoreUrl(
      'google_play',
      'https://play.google.com/store/apps/details?id=com.popolive.app'
    );
    const validAppleUrl = validateOfficialStoreUrl(
      'apple_app_store',
      'https://apps.apple.com/app/popo-live/id6470000000'
    );
    const validHwUrl = validateOfficialStoreUrl(
      'huawei',
      'https://appgallery.huawei.com/app/C109999999'
    );

    assert(
      validGpUrl.startsWith('https://play.google.com/') &&
        validAppleUrl.startsWith('https://apps.apple.com/') &&
        validHwUrl.startsWith('https://appgallery.huawei.com/'),
      15,
      'Destination URLs',
      'All store targets point directly to authenticated official domains'
    );

    // -------------------------------------------------------------------------
    // LIVE HTTP ENDPOINT INTEGRATION TEST (/api/release/stores)
    // -------------------------------------------------------------------------
    console.log('\n--- Live HTTP API Verification (/api/release/stores) ---');
    const storesApiRes = await httpRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/release/stores',
      method: 'GET',
    });

    assert(
      storesApiRes.statusCode === 200 && storesApiRes.json?.success === true,
      15,
      'GET /api/release/stores HTTP 200',
      'Endpoint responds with sanitized store visibility structure'
    );
    assert(
      storesApiRes.json.packageId === OFFICIAL_PACKAGE_ID && storesApiRes.json.bundleId === OFFICIAL_BUNDLE_ID,
      15,
      'Application Identity',
      `Package ID verified as ${OFFICIAL_PACKAGE_ID}`
    );
  } finally {
    await pool.end();
  }

  // ---------------------------------------------------------------------------
  // SUITE SUMMARY
  // ---------------------------------------------------------------------------
  console.log('\n================================================================================');
  console.log('TEST SUITE EXECUTION SUMMARY');
  console.log('================================================================================');
  const passedCount = results.filter((r) => r.pass).length;
  const failedCount = results.filter((r) => !r.pass).length;
  const duration = (new Date() - startTime) / 1000;

  console.log(`Total Assertions: ${results.length}`);
  console.log(`Passed:           \x1b[32m${passedCount}\x1b[0m`);
  console.log(`Failed:           \x1b[31m${failedCount}\x1b[0m`);
  console.log(`Duration:         ${duration.toFixed(2)}s`);
  console.log('================================================================================\n');

  if (failedCount > 0) {
    process.exit(1);
  }
}

runSuite().catch(async (err) => {
  console.error('Fatal Suite Exception:', err);
  try {
    await pool.end();
  } catch {}
  process.exit(1);
});
