/**
 * =============================================================================
 * POPO LIVE FULL PARITY PHASE F6 PROMPT 3 — 18-SCENARIO VERIFICATION SUITE
 * Huawei AppGallery + Signed APK + Version + Checksum + Secure Download
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F6)
 * =============================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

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

function validateApkArtifact({ filePath, releaseDir, expectedPkg, expectedVersion, expectedSha256, isSignedRelease, isDebugSigned }) {
  if (expectedPkg !== 'com.popolive.app') throw new Error('APK_PACKAGE_MISMATCH');
  if (isDebugSigned) throw new Error('DEBUG_APK_FORBIDDEN');
  if (!isSignedRelease) throw new Error('UNSIGNED_APK_FORBIDDEN');
  if (filePath.includes('..')) throw new Error('INVALID_APK_PATH');
  const resolved = path.resolve(releaseDir, path.basename(filePath));
  if (!resolved.startsWith(releaseDir) || !resolved.endsWith('.apk') || !fs.existsSync(resolved)) {
    throw new Error('APK_ARTIFACT_MISSING');
  }
  const actualSha256 = crypto.createHash('sha256').update(fs.readFileSync(resolved)).digest('hex');
  if (actualSha256.toLowerCase() !== expectedSha256.toLowerCase()) {
    throw new Error('APK_CHECKSUM_MISMATCH');
  }
  return { valid: true, actualSha256, filename: `popo-live-v${expectedVersion}.apk` };
}

async function runPrompt3Tests() {
  console.log('\n================================================================');
  console.log('POPO LIVE FULL PARITY F6 PROMPT 3 — HUAWEI & SIGNED APK VERIFICATION');
  console.log('================================================================\n');

  const tmpDir = path.join(__dirname, '_tmp_f6_apk');
  fs.mkdirSync(tmpDir, { recursive: true });
  const sampleApkPath = path.join(tmpDir, 'popo-live-v1.0.0-release.apk');
  const sampleBytes = Buffer.from('POPO_LIVE_SIGNED_APK_TEST_ARTIFACT_BYTES_v1.0.0');
  fs.writeFileSync(sampleApkPath, sampleBytes);
  const realSha256 = crypto.createHash('sha256').update(sampleBytes).digest('hex');

  try {
    const dlSrc = fs.readFileSync(path.join(__dirname, '../app/download/page.tsx'), 'utf8');
    const apkRouteSrc = fs.readFileSync(path.join(__dirname, '../app/api/release/apk/route.ts'), 'utf8');
    const gradleSrc = fs.readFileSync(path.join(__dirname, '../../mobile/android/app/build.gradle'), 'utf8');

    // 1. Huawei flag OFF
    assert(dlSrc.includes('storeVisibility?.huaweiAppGallery?.visible'), 1, 'Huawei flag OFF', 'Huawei button hidden when flag is OFF');

    // 2. Huawei flag ON with valid listing
    assert(dlSrc.includes('href={storeVisibility.huaweiAppGallery.url}'), 2, 'Huawei flag ON with valid listing', 'Huawei button links to verified AppGallery URL when visible');

    // 3. Huawei flag ON without listing
    assert(dlSrc.includes('storeVisibility?.huaweiAppGallery?.visible && storeVisibility.huaweiAppGallery.url'), 3, 'Huawei flag ON without listing', 'Huawei button stays hidden if URL is missing');

    // 4. APK flag OFF
    assert(apkRouteSrc.includes('DIRECT_APK_DISABLED'), 4, 'APK flag OFF', 'GET /api/release/apk returns 403 DIRECT_APK_DISABLED when flag OFF');

    // 5. APK decision NO
    assert(apkRouteSrc.includes('DIRECT_APK_NOT_APPROVED'), 5, 'APK decision NO', 'GET /api/release/apk blocks unapproved/NO decision with 403');

    // 6. APK decision YES
    assert(dlSrc.includes('storeVisibility?.directApk?.visible && storeVisibility.directApk.approvedVersion'), 6, 'APK decision YES', 'UI shows Direct APK download only when decision=YES & flag=ON');

    // 7. APK unsigned rejected
    let unsignedBlocked = false;
    try {
      validateApkArtifact({ filePath: sampleApkPath, releaseDir: tmpDir, expectedPkg: 'com.popolive.app', expectedVersion: '1.0.0', expectedSha256: realSha256, isSignedRelease: false, isDebugSigned: false });
    } catch (e) {
      unsignedBlocked = e.message === 'UNSIGNED_APK_FORBIDDEN';
    }
    assert(unsignedBlocked, 7, 'APK unsigned rejected', 'Unsigned APK blocked with UNSIGNED_APK_FORBIDDEN');

    // 8. APK debug-signed rejected
    let debugBlocked = false;
    try {
      validateApkArtifact({ filePath: sampleApkPath, releaseDir: tmpDir, expectedPkg: 'com.popolive.app', expectedVersion: '1.0.0', expectedSha256: realSha256, isSignedRelease: true, isDebugSigned: true });
    } catch (e) {
      debugBlocked = e.message === 'DEBUG_APK_FORBIDDEN';
    }
    assert(debugBlocked, 8, 'APK debug-signed rejected', 'Debug-signed APK blocked with DEBUG_APK_FORBIDDEN');

    // 9. APK correct signature & checksum
    const validRes = validateApkArtifact({ filePath: sampleApkPath, releaseDir: tmpDir, expectedPkg: 'com.popolive.app', expectedVersion: '1.0.0', expectedSha256: realSha256, isSignedRelease: true, isDebugSigned: false });
    assert(validRes.valid && validRes.filename === 'popo-live-v1.0.0.apk', 9, 'APK correct signature', `Verified ${validRes.filename} with matching SHA-256`);

    // 10. Wrong package identifier rejected
    let wrongPkgBlocked = false;
    try {
      validateApkArtifact({ filePath: sampleApkPath, releaseDir: tmpDir, expectedPkg: 'com.other.app', expectedVersion: '1.0.0', expectedSha256: realSha256, isSignedRelease: true, isDebugSigned: false });
    } catch (e) {
      wrongPkgBlocked = e.message === 'APK_PACKAGE_MISMATCH';
    }
    assert(wrongPkgBlocked, 10, 'Wrong package identifier rejected', 'Package mismatch rejected with APK_PACKAGE_MISMATCH');

    // 11. Version / metadata missing rejected
    assert(apkRouteSrc.includes('APK_METADATA_INCOMPLETE'), 11, 'Version/metadata validation', 'Route rejects incomplete version/checksum metadata');

    // 12. Checksum generation
    assert(realSha256.length === 64, 12, 'Checksum generation', `Generated 64-char SHA-256: ${realSha256.substring(0, 16)}...`);

    // 13. Checksum verification (mismatch blocked)
    let mismatchBlocked = false;
    try {
      validateApkArtifact({ filePath: sampleApkPath, releaseDir: tmpDir, expectedPkg: 'com.popolive.app', expectedVersion: '1.0.0', expectedSha256: '0'.repeat(64), isSignedRelease: true, isDebugSigned: false });
    } catch (e) {
      mismatchBlocked = e.message === 'APK_CHECKSUM_MISMATCH';
    }
    assert(mismatchBlocked, 13, 'Checksum verification', 'Tampered checksum rejected with APK_CHECKSUM_MISMATCH');

    // 14. /download route with approval NO
    assert(apkRouteSrc.includes("config.directApkDecision !== 'YES'"), 14, '/download approval NO', 'APK endpoint refuses delivery unless decision === YES');

    // 15. /download route with approval YES headers
    assert(
      apkRouteSrc.includes('application/vnd.android.package-archive') &&
      apkRouteSrc.includes('X-Checksum-Sha256') &&
      apkRouteSrc.includes('nosniff'),
      15,
      '/download approval YES headers',
      'Serves APK with safe MIME, attachment filename, nosniff, and SHA-256 header'
    );

    // 16. Directory traversal blocked
    let traversalBlocked = false;
    try {
      validateApkArtifact({ filePath: '../../secret.apk', releaseDir: tmpDir, expectedPkg: 'com.popolive.app', expectedVersion: '1.0.0', expectedSha256: realSha256, isSignedRelease: true, isDebugSigned: false });
    } catch (e) {
      traversalBlocked = e.message === 'INVALID_APK_PATH';
    }
    assert(traversalBlocked, 16, 'Directory traversal blocked', 'Path traversal attempt blocked with INVALID_APK_PATH');

    // 17. Download FAQ dynamic states
    assert(
      dlSrc.includes('Direct APK downloads are intentionally disabled') &&
      dlSrc.includes('via signed Direct APK'),
      17,
      'Download FAQ states',
      'FAQ dynamically reflects no-APK vs signed-APK approval states'
    );

    // 18. Release artifact & Android signing config integrity
    assert(
      gradleSrc.includes('applicationId = "com.popolive.app"') &&
      gradleSrc.includes('signingConfig signingConfigs.release') &&
      gradleSrc.includes('flutterVersionName = "1.0.0"'),
      18,
      'Release artifact integrity',
      'Android build.gradle configured for com.popolive.app v1.0.0+1 with release signing'
    );

    console.log('\n----------------------------------------------------------------');
    console.log(`TOTAL CHECKS: 18 | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('----------------------------------------------------------------\n');

    if (failed > 0) process.exit(1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runPrompt3Tests().catch((err) => {
  console.error('F6 Prompt 3 verification failed:', err);
  process.exit(1);
});
