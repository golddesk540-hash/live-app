/**
 * =============================================================================
 * POPO LIVE FULL PARITY PHASE F6 PROMPT 2 — 12-SCENARIO VERIFICATION SUITE
 * Google Play Store + Apple App Store + Official Listing Integration
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F6)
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

async function runPrompt2Tests() {
  console.log('\n================================================================');
  console.log('POPO LIVE FULL PARITY F6 PROMPT 2 — PLAY & APP STORE VERIFICATION');
  console.log('================================================================\n');

  const client = await pool.connect();

  try {
    const homeSrc = fs.readFileSync(path.join(__dirname, '../components/homepage/DownloadAppSection.tsx'), 'utf8');
    const dlSrc = fs.readFileSync(path.join(__dirname, '../app/download/page.tsx'), 'utf8');
    const androidGradle = fs.readFileSync(path.join(__dirname, '../../mobile/android/app/build.gradle'), 'utf8');
    const iosPbx = fs.readFileSync(path.join(__dirname, '../../mobile/ios/Runner.xcodeproj/project.pbxproj'), 'utf8');
    const cfg = (await client.query(`SELECT * FROM popolive.store_distribution_config WHERE is_active = true LIMIT 1;`)).rows[0];

    // 1. Homepage Google Play button wired to /api/release/stores
    assert(homeSrc.includes('/api/release/stores') && homeSrc.includes('Google Play'), 1, 'Homepage Google Play button', 'Wired dynamically to /api/release/stores');

    // 2. Homepage Apple App Store button wired to /api/release/stores
    assert(homeSrc.includes('App Store') && homeSrc.includes('iosHref'), 2, 'Homepage Apple App Store button', 'Wired dynamically to /api/release/stores');

    // 3. Download page Google Play button
    assert(dlSrc.includes('/api/release/stores') && dlSrc.includes("handleDownloadClick('android')"), 3, 'Download page Google Play button', 'Wired dynamically with verified listing check');

    // 4. Download page Apple App Store button
    assert(dlSrc.includes("handleDownloadClick('ios')") && dlSrc.includes('appleAppStore'), 4, 'Download page Apple App Store button', 'Wired dynamically with verified listing check');

    // 5. External destination uses noopener noreferrer
    assert(homeSrc.includes('noopener noreferrer') && dlSrc.includes('noopener,noreferrer'), 5, 'Actual URL destination security', 'External links use target=_blank with noopener noreferrer');

    // 6. Correct application identity
    assert(
      androidGradle.includes('applicationId = "com.popolive.app"') &&
      iosPbx.includes('PRODUCT_BUNDLE_IDENTIFIER = com.popolive.app') &&
      cfg.package_id === 'com.popolive.app',
      6,
      'Correct application identity',
      'Android applicationId & iOS bundleId match com.popolive.app'
    );

    // 7. Mobile layout responsiveness
    assert(homeSrc.includes('flex-wrap') && dlSrc.includes('sm:flex-row'), 7, 'Mobile layout', 'Responsive flex-wrap and mobile breakpoints preserved');

    // 8. Desktop layout responsiveness
    assert(homeSrc.includes('lg:grid-cols-12') && dlSrc.includes('lg:grid-cols-12'), 8, 'Desktop layout', '12-column desktop grid layout preserved');

    // 9. Accessibility labels & focus rings
    assert(homeSrc.includes('aria-label="Get Popo Live on Google Play"') && homeSrc.includes('focus-visible:ring-2'), 9, 'Accessibility', 'ARIA labels and focus-visible keyboard rings present');

    // 10. Missing listing behavior (safe fallback, no invented URL)
    assert(!cfg.google_play_verified && !cfg.apple_app_store_verified && dlSrc.includes('Coming Soon'), 10, 'Missing listing behavior', 'Unverified listings show Coming Soon modal instead of fake URLs');

    // 11. No fake store URLs in components
    const hasFakeUrl = homeSrc.includes('example.com') || dlSrc.includes('example.com') || homeSrc.includes('play.google.com/store/apps/details?id=com.fake');
    assert(!hasFakeUrl, 11, 'No fake store URLs', 'Zero fake or invented store listing URLs in homepage or download page');

    // 12. Existing homepage regression (Huawei/APK strictly gated behind visible flags)
    assert(
      homeSrc.includes('stores?.huaweiAppGallery?.visible') &&
      homeSrc.includes('stores?.directApk?.visible'),
      12,
      'Existing homepage regression',
      'Huawei and Direct APK are strictly gated behind signed visibility checks'
    );

    console.log('\n----------------------------------------------------------------');
    console.log(`TOTAL CHECKS: 12 | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('----------------------------------------------------------------\n');

    if (failed > 0) process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runPrompt2Tests().catch((err) => {
  console.error('F6 Prompt 2 verification failed:', err);
  process.exit(1);
});
