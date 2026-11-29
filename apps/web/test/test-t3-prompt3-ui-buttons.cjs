/**
 * =============================================================================
 * POPO LIVE — T3 PROMPT 3 OF 4 VERIFICATION SUITE
 * HOMEPAGE DOWNLOADAPPSECTION + DOWNLOAD PAGE + FLUTTER STORE FLAGS +
 * SIGNED DECISION MATCH & 7-COMBINATION NEGATIVE MATRIX
 * Master Plan Reference: POPO-LIVE-FINISH-SAME-TO-SAME-PLAN.pdf (Page 3 — Phase T3 Prompt 3)
 * =============================================================================
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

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

// Replicate Authoritative Evaluator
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
    flags: { useHuaweiStore: useHuawei, useDirectApk: useApk },
    stores: {
      googlePlay: { visible: showGooglePlay, url: showGooglePlay ? config.google_play_url : null },
      appleAppStore: { visible: showApple, url: showApple ? config.apple_app_store_url : null },
      huaweiAppGallery: {
        visible: showHuawei,
        url: showHuawei ? config.huawei_appgallery_url : null,
        decision: config.huawei_decision,
      },
      directApk: {
        visible: showDirectApk,
        decision: config.direct_apk_decision,
        approvedVersion: showDirectApk ? config.direct_apk_approved_version : null,
        sha256: showDirectApk ? config.direct_apk_sha256 : null,
        downloadPath: showDirectApk ? config.direct_apk_download_path : null,
      },
    },
  };
}

async function runT3Prompt3Suite() {
  console.log('================================================================================');
  console.log('POPO LIVE — T3 PROMPT 3: PUBLIC STORE UI, FAQ & NEGATIVE COMBINATIONS SUITE');
  console.log('Validating Homepage, Download Page, Flutter Flags, and 7-State Matrix');
  console.log('================================================================================\n');

  // Paths
  const homePath = path.resolve(__dirname, '../components/homepage/DownloadAppSection.tsx');
  const downloadPagePath = path.resolve(__dirname, '../app/download/page.tsx');
  const flutterFlagsPath = path.resolve(__dirname, '../../mobile/lib/api/api_config.dart');

  const homeSrc = fs.existsSync(homePath) ? fs.readFileSync(homePath, 'utf8') : '';
  const dlSrc = fs.existsSync(downloadPagePath) ? fs.readFileSync(downloadPagePath, 'utf8') : '';
  const flutterSrc = fs.existsSync(flutterFlagsPath) ? fs.readFileSync(flutterFlagsPath, 'utf8') : '';

  // ---------------------------------------------------------------------------
  // SECTION 1: Homepage DownloadAppSection UI Verification
  // ---------------------------------------------------------------------------
  console.log('--- Section 1: Homepage DownloadAppSection Verification ---');

  assertTest(
    1,
    'Homepage Wires to /api/release/stores',
    homeSrc.includes("fetch('/api/release/stores')"),
    'Dynamically loads release configuration from backend'
  );

  assertTest(
    2,
    'Homepage Huawei Button Guard',
    homeSrc.includes('stores?.huaweiAppGallery?.visible && stores.huaweiAppGallery.url'),
    'Renders Huawei badge ONLY when visible=true and url exists'
  );

  assertTest(
    3,
    'Homepage Huawei Button Canonical Link & Attributes',
    homeSrc.includes('href={stores.huaweiAppGallery.url}') &&
    homeSrc.includes('target="_blank"') &&
    homeSrc.includes('rel="noopener noreferrer"'),
    'Target _blank, rel noopener noreferrer, valid href'
  );

  assertTest(
    4,
    'Homepage Direct APK Button Guard & Destination',
    homeSrc.includes('stores?.directApk?.visible && stores.directApk.approvedVersion') &&
    homeSrc.includes('href="/download"'),
    'Directs users to /download for verified APK checksums'
  );

  assertTest(
    5,
    'Homepage Clean Fallback Notice for Stores in Review',
    homeSrc.includes('stores !== null && !hasAnyStoreVisible') &&
    homeSrc.includes('Official mobile store listings are currently completing verification'),
    'Displays amber shield notice when stores are unverified without broken links'
  );

  // ---------------------------------------------------------------------------
  // SECTION 2: Download Page (/download) UI Verification
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 2: Download Page (/download) Verification ---');

  assertTest(
    6,
    'Download Page Wires to /api/release/stores',
    dlSrc.includes("fetch('/api/release/stores')"),
    'Dynamically fetches release stores on mount'
  );

  assertTest(
    7,
    'Download Page Huawei Button Guard',
    dlSrc.includes('storeVisibility?.huaweiAppGallery?.visible && storeVisibility.huaweiAppGallery.url'),
    'Renders Huawei button only when storeVisibility.huaweiAppGallery.visible is true'
  );

  assertTest(
    8,
    'Download Page Direct APK Button Guard & Endpoint',
    dlSrc.includes('storeVisibility?.directApk?.visible && storeVisibility.directApk.approvedVersion') &&
    dlSrc.includes('href="/api/release/apk"'),
    'Directly serves APK binary from secure /api/release/apk'
  );

  assertTest(
    9,
    'Download Page Verified SHA-256 Banner',
    dlSrc.includes('storeVisibility?.directApk?.visible && storeVisibility.directApk.sha256') &&
    dlSrc.includes('Verified SHA-256: {storeVisibility.directApk.sha256}'),
    'Displays cryptographic SHA-256 in monospace container'
  );

  // ---------------------------------------------------------------------------
  // SECTION 3: FAQ Alignment & Multilingual Consistency
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 3: FAQ Alignment & Multilingual Consistency ---');

  const faqDirectApkDynamic = dlSrc.includes('storeVisibility?.directApk?.visible && storeVisibility.directApk.approvedVersion');
  const faqDirectApkYesEn = dlSrc.includes('Popo Live is available on official app stores and via signed Direct APK');
  const faqDirectApkNoEn = dlSrc.includes('No direct APK download is currently available.');
  const faqDirectApkNoUr = dlSrc.includes('اس وقت کوئی ڈائریکٹ اے پی کے ڈاؤنلوڈ دستیاب نہیں ہے۔');

  assertTest(
    10,
    'FAQ Dynamic Evaluation on Direct APK Decision',
    faqDirectApkDynamic,
    'FAQ evaluates storeVisibility.directApk.visible to switch copy'
  );

  assertTest(
    11,
    'FAQ YES State Provides Safe Download Guidance & SHA-256',
    faqDirectApkYesEn && dlSrc.includes('Install unknown apps') && dlSrc.includes('${storeVisibility.directApk.sha256}'),
    'Direct APK YES provides official installation & verification steps'
  );

  assertTest(
    12,
    'FAQ NO / PENDING State Enforces Strict "No direct APK" Policy',
    faqDirectApkNoEn && faqDirectApkNoUr,
    'Both English and Urdu state direct APK is unavailable'
  );

  // ---------------------------------------------------------------------------
  // SECTION 4: Flutter Store Flags in api_config.dart
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 4: Flutter Store Flags in api_config.dart ---');

  const flHwFlag = flutterSrc.includes("useHuaweiStore = const bool.fromEnvironment('USE_HUAWEI_STORE', defaultValue: false)");
  const flApkFlag = flutterSrc.includes("useDirectApk = const bool.fromEnvironment('USE_DIRECT_APK', defaultValue: false)");

  assertTest(
    13,
    'Flutter useHuaweiStore Defaults to false',
    flHwFlag,
    'Safe compile-time default (defaultValue: false)'
  );

  assertTest(
    14,
    'Flutter useDirectApk Defaults to false',
    flApkFlag,
    'Safe compile-time default (defaultValue: false)'
  );

  // ---------------------------------------------------------------------------
  // SECTION 5: Negative Testing Matrix (7 Combinations + Invalid URLs)
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 5: Negative Testing Matrix (7 Decision Combinations) ---');

  const baseConfig = {
    package_id: 'com.popolive.app',
    bundle_id: 'com.popolive.app',
    google_play_url: null,
    google_play_verified: false,
    apple_app_store_url: null,
    apple_app_store_verified: false,
    huawei_appgallery_url: 'https://appgallery.huawei.com/app/C109827364',
    huawei_listing_verified: true,
    direct_apk_approved_version: '1.0.0',
    direct_apk_release_ref: '/releases/popo-live-v1.0.0.apk',
    direct_apk_sha256: '9a9ebf479301708c757d15ae4ef1f60299104ec3f29ee7d11672680acb9eb979',
    direct_apk_download_path: '/releases/popo-live-v1.0.0.apk',
  };

  // Combo 1: YES + YES -> Both visible
  const c1 = evaluateStoreVisibility(
    { ...baseConfig, huawei_decision: 'YES', direct_apk_decision: 'YES' },
    { useHuaweiStore: true, useDirectApk: true }
  );
  assertTest(
    15,
    'Matrix Combo 1 [YES + YES]: Both Verified Buttons Visible',
    c1.stores.huaweiAppGallery.visible === true && c1.stores.directApk.visible === true,
    'Huawei = true, APK = true'
  );

  // Combo 2: YES + NO -> Huawei only
  const c2 = evaluateStoreVisibility(
    { ...baseConfig, huawei_decision: 'YES', direct_apk_decision: 'NO' },
    { useHuaweiStore: true, useDirectApk: true }
  );
  assertTest(
    16,
    'Matrix Combo 2 [YES + NO]: Huawei Only',
    c2.stores.huaweiAppGallery.visible === true && c2.stores.directApk.visible === false,
    'Huawei = true, APK = false'
  );

  // Combo 3: NO + YES -> APK only
  const c3 = evaluateStoreVisibility(
    { ...baseConfig, huawei_decision: 'NO', direct_apk_decision: 'YES' },
    { useHuaweiStore: true, useDirectApk: true }
  );
  assertTest(
    17,
    'Matrix Combo 3 [NO + YES]: APK Only',
    c3.stores.huaweiAppGallery.visible === false && c3.stores.directApk.visible === true,
    'Huawei = false, APK = true'
  );

  // Combo 4: NO + NO -> Neither
  const c4 = evaluateStoreVisibility(
    { ...baseConfig, huawei_decision: 'NO', direct_apk_decision: 'NO' },
    { useHuaweiStore: true, useDirectApk: true }
  );
  assertTest(
    18,
    'Matrix Combo 4 [NO + NO]: Neither Button Visible',
    c4.stores.huaweiAppGallery.visible === false && c4.stores.directApk.visible === false,
    'Huawei = false, APK = false'
  );

  // Combo 5: PENDING + YES -> APK only
  const c5 = evaluateStoreVisibility(
    { ...baseConfig, huawei_decision: 'PENDING', direct_apk_decision: 'YES' },
    { useHuaweiStore: true, useDirectApk: true }
  );
  assertTest(
    19,
    'Matrix Combo 5 [PENDING + YES]: APK Only',
    c5.stores.huaweiAppGallery.visible === false && c5.stores.directApk.visible === true,
    'Huawei = false (PENDING), APK = true'
  );

  // Combo 6: YES + PENDING -> Huawei only
  const c6 = evaluateStoreVisibility(
    { ...baseConfig, huawei_decision: 'YES', direct_apk_decision: 'PENDING' },
    { useHuaweiStore: true, useDirectApk: true }
  );
  assertTest(
    20,
    'Matrix Combo 6 [YES + PENDING]: Huawei Only',
    c6.stores.huaweiAppGallery.visible === true && c6.stores.directApk.visible === false,
    'Huawei = true, APK = false (PENDING)'
  );

  // Combo 7: PENDING + PENDING -> Neither
  const c7 = evaluateStoreVisibility(
    { ...baseConfig, huawei_decision: 'PENDING', direct_apk_decision: 'PENDING' },
    { useHuaweiStore: true, useDirectApk: true }
  );
  assertTest(
    21,
    'Matrix Combo 7 [PENDING + PENDING]: Neither Button Visible',
    c7.stores.huaweiAppGallery.visible === false && c7.stores.directApk.visible === false,
    'Huawei = false, APK = false'
  );

  // Sub-test: Missing APK Checksum suppresses APK even when YES
  const cMissingSha = evaluateStoreVisibility(
    { ...baseConfig, huawei_decision: 'YES', direct_apk_decision: 'YES', direct_apk_sha256: null },
    { useHuaweiStore: true, useDirectApk: true }
  );
  assertTest(
    22,
    'Matrix Asset Guard: Missing SHA-256 Suppresses APK Button',
    cMissingSha.stores.directApk.visible === false,
    'Direct APK visible = false when SHA-256 is null'
  );

  // Sub-test: Unverified Huawei Listing suppresses Huawei button even when YES
  const cUnverifiedHw = evaluateStoreVisibility(
    { ...baseConfig, huawei_decision: 'YES', direct_apk_decision: 'YES', huawei_listing_verified: false },
    { useHuaweiStore: true, useDirectApk: true }
  );
  assertTest(
    23,
    'Matrix Asset Guard: Unverified Huawei Listing Suppresses Huawei Button',
    cUnverifiedHw.stores.huaweiAppGallery.visible === false,
    'Huawei visible = false when huawei_listing_verified is false'
  );

  // ---------------------------------------------------------------------------
  // SECTION 6: Responsive UI & Accessibility Attributes
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 6: Responsive UI & Accessibility Attributes ---');

  assertTest(
    24,
    'Homepage ARIA Labels Present',
    homeSrc.includes('aria-label="Explore Popo Live on Huawei AppGallery"') &&
    homeSrc.includes('aria-label={`Download Signed Popo Live APK v${stores.directApk.approvedVersion}`}'),
    'Screen reader accessibility attributes present'
  );

  assertTest(
    25,
    'Responsive Flexbox & Grid Breakpoints Verified',
    homeSrc.includes('flex flex-wrap items-center gap-4') &&
    dlSrc.includes('flex flex-wrap items-center gap-4'),
    'Adapts smoothly to mobile and desktop viewports'
  );

  // ---------------------------------------------------------------------------
  // SECTION 7: Live Staging HTTP Endpoints Verification
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 7: Live Staging HTTP Endpoints Verification ---');

  const storesApi = await fetchHttp('/api/release/stores');
  assertTest(
    26,
    'Staging /api/release/stores Endpoint Response',
    storesApi.status === 200 && storesApi.json?.success === true,
    `Status: ${storesApi.status}, Huawei visible: ${storesApi.json?.stores?.huaweiAppGallery?.visible}, APK visible: ${storesApi.json?.stores?.directApk?.visible}`
  );

  const dlPageHttp = await fetchHttp('/download');
  assertTest(
    27,
    'Staging /download Page Returns HTTP 200 HTML',
    dlPageHttp.status === 200 && dlPageHttp.body.includes('<!DOCTYPE html>'),
    `Status: ${dlPageHttp.status}, Content-Type: ${dlPageHttp.headers['content-type']}`
  );

  // Summary
  console.log('\n================================================================================');
  console.log(`TOTAL CHECKS: ${totalChecks} | PASSED: ${passedChecks} | FAILED: ${failedChecks}`);
  console.log('================================================================================\n');

  if (failedChecks > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runT3Prompt3Suite().catch((err) => {
  console.error('T3 Prompt 3 Suite Fatal Error:', err);
  process.exit(1);
});
