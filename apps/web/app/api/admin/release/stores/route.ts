import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import {
  getActiveStoreDistributionConfig,
  evaluateStoreVisibility,
  updateStoreDistributionConfig,
  StoreConfigError,
} from '@/lib/storeDistribution';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/release/stores
 * Staff-only view of full store distribution configuration & signed decisions.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const config = await getActiveStoreDistributionConfig();
    const visibility = evaluateStoreVisibility(config);

    return NextResponse.json({
      success: true,
      config,
      visibility,
    });
  } catch (err: any) {
    if (err instanceof StoreConfigError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Failed to load admin store distribution config.' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/release/stores
 * Staff-only update for official store URLs and signed Huawei/Direct APK decisions.
 */
export async function PUT(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const body = await req.json().catch(() => ({}));
    const updated = await updateStoreDistributionConfig({
      actorId: auth.actor.user?.id || 'admin',
      isStaff: true,
      packageId: body.packageId,
      bundleId: body.bundleId,
      googlePlayUrl: body.googlePlayUrl,
      googlePlayVerified: body.googlePlayVerified,
      appleAppStoreUrl: body.appleAppStoreUrl,
      appleAppStoreVerified: body.appleAppStoreVerified,
      huaweiAppGalleryUrl: body.huaweiAppGalleryUrl,
      huaweiListingVerified: body.huaweiListingVerified,
      huaweiDecision: body.huaweiDecision,
      directApkDecision: body.directApkDecision,
      directApkApprovedVersion: body.directApkApprovedVersion,
      directApkReleaseRef: body.directApkReleaseRef,
      directApkSha256: body.directApkSha256,
      directApkDownloadPath: body.directApkDownloadPath,
      reason: body.reason,
    });

    const visibility = evaluateStoreVisibility(updated);
    return NextResponse.json({ success: true, config: updated, visibility });
  } catch (err: any) {
    if (err instanceof StoreConfigError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to update store distribution config.' },
      { status: 500 }
    );
  }
}
