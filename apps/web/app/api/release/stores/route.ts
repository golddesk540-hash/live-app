import { NextResponse } from 'next/server';
import {
  getActiveStoreDistributionConfig,
  evaluateStoreVisibility,
  StoreConfigError,
} from '@/lib/storeDistribution';

export const dynamic = 'force-dynamic';

/**
 * GET /api/release/stores
 * Publicly exposes sanitized store visibility & verified listing URLs.
 * Never exposes signing secrets, keystore paths, or unapproved APK links.
 */
export async function GET() {
  try {
    const config = await getActiveStoreDistributionConfig();
    const visibility = evaluateStoreVisibility(config);

    return NextResponse.json({
      success: true,
      ...visibility,
    });
  } catch (err: any) {
    if (err instanceof StoreConfigError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error('GET /api/release/stores error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to load store distribution configuration.' },
      { status: 500 }
    );
  }
}
