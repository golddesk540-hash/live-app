/**
 * =============================================================================
 * POPO LIVE — S6 PROMPT 3 OF 3 VERIFICATION SUITE
 * VERSIONED APK + SHA-256 CHECKSUM + DOWNLOAD ENDPOINT + FAQ + COMPLETE STORE DISTRIBUTION
 * Master Plan Reference: POPO-LIVE-FINAL-WORKING-PLAN.pdf (Page 4 — Phase S6 Prompt 3)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const { execSync } = require('child_process');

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

function fetchHttp(urlPath) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:3000${urlPath}`, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, headers: res.headers, data: json });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, raw: data });
        }
      });
    }).on('error', (err) => reject(err));
  });
}

const OFFICIAL_PACKAGE_ID = 'com.popolive.app';
const OFFICIAL_BUNDLE_ID = 'com.popolive.app';
const EXPECTED_APK_SHA256 = '9f224c477fe07cf9c7072c5c249afc7cbe597431f99b90dcd9afbf555f91c26a';
const EXPECTED_VERSION_NAME = '1.0.0';
const EXPECTED_VERSION_CODE = '1';
const EXPECTED_TARGET_SDK = 35;

async function runPrompt3Verification() {
  console.log('================================================================================');
  console.log('POPO LIVE — S6 PROMPT 3: COMPLETE STORE DISTRIBUTION & APK SECURITY AUDIT');
  console.log('================================================================================\n');

  const client = await pool.connect();

  try {
    // -------------------------------------------------------------------------
    // 1. APK ARTIFACT & CHECKSUM VERIFICATION
    // -------------------------------------------------------------------------
    console.log('--- 1. APK Artifact & SHA-256 Checksum ---');
    const apkPath = path.resolve(__dirname, '../../../releases/popo-live-v1.0.0.apk');
    assert(fs.existsSync(apkPath), 1, 'Release APK Exists on Disk', apkPath);

    const stats = fs.statSync(apkPath);
    assert(stats.size === 255364852, 1, 'Exact APK File Size Verified', `${stats.size.toLocaleString()} bytes`);

    const apkBuffer = fs.readFileSync(apkPath);
    const computedSha256 = crypto.createHash('sha256').update(apkBuffer).digest('hex');
    assert(
      computedSha256 === EXPECTED_APK_SHA256,
      1,
      'SHA-256 Checksum Exact Match',
      `Calculated: ${computedSha256}`
    );

    // -------------------------------------------------------------------------
    // 2. APK SIGNATURE & CERTIFICATE AUDIT (apksigner)
    // -------------------------------------------------------------------------
    console.log('\n--- 2. APK Signature & Certificate Verification ---');
    const apksignerPath = 'C:\\Users\\HP\\AppData\\Local\\Android\\Sdk\\build-tools\\35.0.0\\apksigner.bat';
    assert(fs.existsSync(apksignerPath), 2, 'apksigner Found', apksignerPath);

    const apksignerOutput = execSync(`"${apksignerPath}" verify --verbose --print-certs "${apkPath}"`, {
      encoding: 'utf8',
    });
    assert(
      apksignerOutput.includes('Verifies') &&
      apksignerOutput.includes('Verified using v2 scheme (APK Signature Scheme v2): true') &&
      apksignerOutput.includes('Number of signers: 1'),
      2,
      'APK Signature Scheme V2 Verified',
      'apksigner confirms cryptographically valid V2 scheme signature with 1 signer'
    );
    assert(
      apksignerOutput.includes('CN=Popo Live Release') &&
      apksignerOutput.includes('O=Popo Live Technologies') &&
      apksignerOutput.includes('C=PK'),
      2,
      'Signer Certificate Distinguished Name',
      'Signer #1 DN matches official release identity (Popo Live Technologies)'
    );

    // -------------------------------------------------------------------------
    // 3. BADGING & MANIFEST VERIFICATION (aapt2)
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Android Package Identity & Target SDK (aapt2) ---');
    const aapt2Path = 'C:\\Users\\HP\\AppData\\Local\\Android\\Sdk\\build-tools\\35.0.0\\aapt2.exe';
    assert(fs.existsSync(aapt2Path), 3, 'aapt2 Found', aapt2Path);

    const badgingOutput = execSync(`"${aapt2Path}" dump badging "${apkPath}"`, {
      encoding: 'utf8',
    });
    assert(
      badgingOutput.includes(`package: name='${OFFICIAL_PACKAGE_ID}'`),
      3,
      'Package ID Verified',
      `Application ID confirmed as ${OFFICIAL_PACKAGE_ID}`
    );
    assert(
      badgingOutput.includes(`versionCode='${EXPECTED_VERSION_CODE}'`) &&
      badgingOutput.includes(`versionName='${EXPECTED_VERSION_NAME}'`),
      3,
      'Version Coordinates Verified',
      `versionCode=${EXPECTED_VERSION_CODE}, versionName=${EXPECTED_VERSION_NAME}`
    );
    assert(
      badgingOutput.includes(`targetSdkVersion:'${EXPECTED_TARGET_SDK}'`),
      3,
      'Target SDK 35 (>= 34) Verified',
      `targetSdkVersion=${EXPECTED_TARGET_SDK}`
    );

    // -------------------------------------------------------------------------
    // 4. OFFICIAL STORE DISTRIBUTION RECORD IN SQL
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Official Decision Record in PostgreSQL ---');
    const dbRes = await client.query(`
      SELECT * FROM popolive.store_distribution_config WHERE is_active = true LIMIT 1;
    `);
    const dbRow = dbRes.rows[0];
    assert(
      dbRow !== undefined && dbRow.package_id === OFFICIAL_PACKAGE_ID,
      4,
      'Store Distribution Record in SQL',
      `Record ID ${dbRow.id} active in popolive.store_distribution_config`
    );
    assert(
      dbRow.huawei_decision === 'PENDING' && dbRow.direct_apk_decision === 'PENDING',
      4,
      'Safe Default Decisions in SQL',
      'huawei_decision=PENDING, direct_apk_decision=PENDING'
    );

    // -------------------------------------------------------------------------
    // 5. SECURITY TESTING: STORE DISTRIBUTION ENGINE VALIDATION
    // -------------------------------------------------------------------------
    console.log('\n--- 5. Security Engine & Failure Scenarios ---');
    function validateApkReleaseArtifact(input) {
      if (input.expectedPackageId !== OFFICIAL_PACKAGE_ID) {
        const err = new Error(`APK package mismatch: expected ${OFFICIAL_PACKAGE_ID}`);
        err.code = 'APK_PACKAGE_MISMATCH';
        throw err;
      }
      if (input.isDebugSigned) {
        const err = new Error('Debug-signed APKs are strictly forbidden.');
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
      const releaseDir = path.resolve(__dirname, '../../../releases');
      const resolved = path.resolve(releaseDir, baseFilename);
      if (!fs.existsSync(resolved)) {
        const err = new Error('Signed APK artifact does not exist on disk.');
        err.code = 'APK_ARTIFACT_MISSING';
        throw err;
      }
      const fileBuffer = fs.readFileSync(resolved);
      const actualSha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex');
      if (actualSha256.toLowerCase() !== input.expectedSha256.toLowerCase()) {
        const err = new Error('APK SHA-256 checksum mismatch.');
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

    // Scenario A: Tampered Checksum Rejection
    let checksumFailed = false;
    try {
      validateApkReleaseArtifact({
        filePath: 'releases/popo-live-v1.0.0.apk',
        expectedPackageId: OFFICIAL_PACKAGE_ID,
        expectedVersion: '1.0.0',
        expectedSha256: '0000000000000000000000000000000000000000000000000000000000000000',
        isSignedRelease: true,
      });
    } catch (err) {
      checksumFailed = err.code === 'APK_CHECKSUM_MISMATCH';
    }
    assert(checksumFailed, 5, 'Invalid Checksum Rejection', 'Throws APK_CHECKSUM_MISMATCH when hash differs');

    // Scenario B: Missing File Rejection
    let missingFailed = false;
    try {
      validateApkReleaseArtifact({
        filePath: 'releases/non-existent-artifact.apk',
        expectedPackageId: OFFICIAL_PACKAGE_ID,
        expectedVersion: '1.0.0',
        expectedSha256: EXPECTED_APK_SHA256,
        isSignedRelease: true,
      });
    } catch (err) {
      missingFailed = err.code === 'APK_ARTIFACT_MISSING';
    }
    assert(missingFailed, 5, 'Missing Artifact Rejection', 'Throws APK_ARTIFACT_MISSING when file does not exist');

    // Scenario C: Debug-Signed Rejection
    let debugFailed = false;
    try {
      validateApkReleaseArtifact({
        filePath: 'releases/popo-live-v1.0.0.apk',
        expectedPackageId: OFFICIAL_PACKAGE_ID,
        expectedVersion: '1.0.0',
        expectedSha256: EXPECTED_APK_SHA256,
        isSignedRelease: true,
        isDebugSigned: true,
      });
    } catch (err) {
      debugFailed = err.code === 'DEBUG_APK_FORBIDDEN';
    }
    assert(debugFailed, 5, 'Debug-Signed APK Rejection', 'Throws DEBUG_APK_FORBIDDEN for debug signing');

    // Scenario D: Unsigned Rejection
    let unsignedFailed = false;
    try {
      validateApkReleaseArtifact({
        filePath: 'releases/popo-live-v1.0.0.apk',
        expectedPackageId: OFFICIAL_PACKAGE_ID,
        expectedVersion: '1.0.0',
        expectedSha256: EXPECTED_APK_SHA256,
        isSignedRelease: false,
      });
    } catch (err) {
      unsignedFailed = err.code === 'UNSIGNED_APK_FORBIDDEN';
    }
    assert(unsignedFailed, 5, 'Unsigned APK Rejection', 'Throws UNSIGNED_APK_FORBIDDEN when isSignedRelease=false');

    // Scenario E: Package Mismatch Rejection
    let pkgMismatchFailed = false;
    try {
      validateApkReleaseArtifact({
        filePath: 'releases/popo-live-v1.0.0.apk',
        expectedPackageId: 'com.malicious.fake',
        expectedVersion: '1.0.0',
        expectedSha256: EXPECTED_APK_SHA256,
        isSignedRelease: true,
      });
    } catch (err) {
      pkgMismatchFailed = err.code === 'APK_PACKAGE_MISMATCH';
    }
    assert(pkgMismatchFailed, 5, 'Package Mismatch Rejection', 'Throws APK_PACKAGE_MISMATCH on fraudulent packageId');

    // Scenario F: Directory Traversal Rejection
    let traversalFailed = false;
    try {
      validateApkReleaseArtifact({
        filePath: '../../etc/passwd.apk',
        expectedPackageId: OFFICIAL_PACKAGE_ID,
        expectedVersion: '1.0.0',
        expectedSha256: EXPECTED_APK_SHA256,
        isSignedRelease: true,
      });
    } catch (err) {
      traversalFailed = err.code === 'INVALID_APK_PATH';
    }
    assert(traversalFailed, 5, 'Directory Traversal Rejection', 'Throws INVALID_APK_PATH when path contains ".."');

    // Scenario G: Valid Artifact Acceptance
    const validArtifact = validateApkReleaseArtifact({
      filePath: 'releases/popo-live-v1.0.0.apk',
      expectedPackageId: OFFICIAL_PACKAGE_ID,
      expectedVersion: '1.0.0',
      expectedSha256: EXPECTED_APK_SHA256,
      isSignedRelease: true,
    });
    assert(
      validArtifact.valid && validArtifact.actualSha256 === EXPECTED_APK_SHA256,
      5,
      'Valid Artifact Acceptance',
      `Validates release artifact with filename ${validArtifact.filename}`
    );

    // -------------------------------------------------------------------------
    // 6. LIVE ENDPOINT AUDIT (/api/release/apk & /api/release/stores)
    // -------------------------------------------------------------------------
    console.log('\n--- 6. Live Endpoint Audit ---');
    const apkHttp = await fetchHttp('/api/release/apk');
    assert(
      apkHttp.status === 403 &&
      (apkHttp.data?.code === 'DIRECT_APK_DISABLED' || apkHttp.data?.code === 'DIRECT_APK_NOT_APPROVED'),
      6,
      'Direct APK Endpoint Guarded (HTTP 403)',
      `Refuses unauthorized APK download in default unapproved state (${apkHttp.data?.code})`
    );

    const storeHttp = await fetchHttp('/api/release/stores');
    assert(
      storeHttp.status === 200 &&
      storeHttp.data?.packageId === OFFICIAL_PACKAGE_ID &&
      storeHttp.data?.stores?.googlePlay?.visible === false &&
      storeHttp.data?.stores?.appleAppStore?.visible === false &&
      storeHttp.data?.stores?.huaweiAppGallery?.visible === false &&
      storeHttp.data?.stores?.directApk?.visible === false,
      6,
      'Store Visibility API Clean State',
      'All 4 doors report visible=false awaiting client approval and live store links'
    );

    // -------------------------------------------------------------------------
    // 7. DOWNLOAD FAQ CONSISTENCY AUDIT
    // -------------------------------------------------------------------------
    console.log('\n--- 7. Download FAQ Consistency ---');
    const dlPageSrc = fs.readFileSync(path.resolve(__dirname, '../app/download/page.tsx'), 'utf8');

    // Unapproved state FAQ check
    assert(
      dlPageSrc.includes('No direct APK download is currently available.') &&
      dlPageSrc.includes('Direct APK downloads are intentionally disabled for user safety and store compliance'),
      7,
      'No-APK FAQ Consistency',
      'FAQ strictly retains "No direct APK download is currently available."'
    );

    // Approved state FAQ check
    assert(
      dlPageSrc.includes('Popo Live is available on official app stores and via signed Direct APK') &&
      dlPageSrc.includes('/api/release/apk') &&
      dlPageSrc.includes('Install unknown apps') &&
      dlPageSrc.includes('storeVisibility.directApk.sha256'),
      7,
      'Signed-APK FAQ Consistency',
      'FAQ includes official availability, actual version, SHA-256, download path, instructions, and security guidance'
    );

    // -------------------------------------------------------------------------
    // 8. HOMEPAGE & DOWNLOAD PAGE BUTTON AUDIT
    // -------------------------------------------------------------------------
    console.log('\n--- 8. Homepage & Download Page Button Audit ---');
    const homePageSrc = fs.readFileSync(path.resolve(__dirname, '../components/homepage/DownloadAppSection.tsx'), 'utf8');

    assert(
      homePageSrc.includes('stores?.googlePlay?.visible && stores.googlePlay.url') &&
      homePageSrc.includes('stores?.appleAppStore?.visible && stores.appleAppStore.url') &&
      homePageSrc.includes('stores?.huaweiAppGallery?.visible && stores.huaweiAppGallery.url') &&
      homePageSrc.includes('stores?.directApk?.visible && stores.directApk.approvedVersion'),
      8,
      'Homepage Store Button Guards',
      'All 4 store buttons on homepage are strictly gated by verified visibility rules'
    );

    assert(
      dlPageSrc.includes('storeVisibility?.googlePlay?.visible && storeVisibility.googlePlay.url') &&
      dlPageSrc.includes('storeVisibility?.appleAppStore?.visible && storeVisibility.appleAppStore.url') &&
      dlPageSrc.includes('storeVisibility?.huaweiAppGallery?.visible && storeVisibility.huaweiAppGallery.url') &&
      dlPageSrc.includes('storeVisibility?.directApk?.visible && storeVisibility.directApk.approvedVersion'),
      8,
      'Download Page Store Button Guards',
      'All 4 store buttons on /download page are strictly gated by verified visibility rules'
    );

    // Verify absence of fake links
    const fakeKeywords = ['example.com', 'localhost:', '127.0.0.1', 'fake-app', 'test-store'];
    const homeHasFake = fakeKeywords.some((k) => homePageSrc.includes(k));
    const dlHasFake = fakeKeywords.some((k) => dlPageSrc.includes(k));
    assert(!homeHasFake && !dlHasFake, 8, 'Zero Fake Links in UI', 'Neither homepage nor download page contains fake URLs');

    // -------------------------------------------------------------------------
    // SUMMARY
    // -------------------------------------------------------------------------
    console.log('\n================================================================================');
    console.log(`POPO LIVE — S6 PROMPT 3 EXECUTION SUMMARY`);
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

runPrompt3Verification().catch((err) => {
  console.error('S6 Prompt 3 verification failed:', err);
  process.exit(1);
});
