import fs from 'fs';
import { NextResponse } from 'next/server';
import { isDirectApkFeatureEnabled } from '@/lib/featureFlags';
import {
  getActiveStoreDistributionConfig,
  validateApkReleaseArtifact,
  StoreConfigError,
  OFFICIAL_PACKAGE_ID,
} from '@/lib/storeDistribution';

export const dynamic = 'force-dynamic';

/**
 * GET /api/release/apk
 * Securely serves the signed Popo Live APK ONLY when:
 *  1. USE_DIRECT_APK feature flag is ON.
 *  2. Signed Direct APK decision is explicitly YES.
 *  3. Artifact exists, is release-signed, and matches its stored SHA-256 checksum.
 */
export async function GET() {
  try {
    if (!isDirectApkFeatureEnabled()) {
      return NextResponse.json(
        {
          success: false,
          error: 'Direct APK distribution is disabled (USE_DIRECT_APK = OFF).',
          code: 'DIRECT_APK_DISABLED',
        },
        { status: 403 }
      );
    }

    const config = await getActiveStoreDistributionConfig();

    if (config.directApkDecision !== 'YES') {
      return NextResponse.json(
        {
          success: false,
          error: `Direct APK distribution is not approved (decision: ${config.directApkDecision}).`,
          code: 'DIRECT_APK_NOT_APPROVED',
        },
        { status: 403 }
      );
    }

    if (!config.directApkDownloadPath || !config.directApkApprovedVersion || !config.directApkSha256) {
      return NextResponse.json(
        {
          success: false,
          error: 'Approved APK metadata (version, path, or SHA-256) is missing.',
          code: 'APK_METADATA_INCOMPLETE',
        },
        { status: 500 }
      );
    }

    const verified = validateApkReleaseArtifact({
      filePath: config.directApkDownloadPath,
      expectedPackageId: OFFICIAL_PACKAGE_ID,
      expectedVersion: config.directApkApprovedVersion,
      expectedSha256: config.directApkSha256,
      isSignedRelease: true,
      isDebugSigned: config.directApkDownloadPath.toLowerCase().includes('debug'),
    });

    const buffer = fs.readFileSync(verified.safeResolvedPath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Disposition': `attachment; filename="${verified.filename}"`,
        'Content-Length': String(buffer.length),
        'X-Content-Type-Options': 'nosniff',
        'X-Checksum-Sha256': verified.actualSha256,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    if (err instanceof StoreConfigError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error('GET /api/release/apk error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to serve release APK.' },
      { status: 500 }
    );
  }
}
