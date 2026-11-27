import { NextRequest, NextResponse } from 'next/server';
import { isLuckyGiftsFeatureEnabled } from '@/lib/featureFlags';
import { getPublicLuckyGifts } from '@/lib/luckyGifts/luckyGiftService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/gifts/lucky
 * Public Lucky Gift Catalog Endpoint.
 *
 * Requirements:
 *  - Checks authoritative USE_LUCKY_GIFTS feature flag.
 *  - Returns active lucky gifts and coin prices.
 *  - Strips all sensitive server-side odds & probability weights.
 *  - Provides multiplier bounds and availability for UI rendering.
 */
export async function GET(req: NextRequest) {
  try {
    // 1. Verify feature flag
    if (!isLuckyGiftsFeatureEnabled()) {
      return NextResponse.json(
        {
          success: false,
          error: 'Lucky gifts feature is currently unavailable.',
          code: 'FEATURE_DISABLED',
        },
        { status: 403 }
      );
    }

    // 2. Retrieve public catalog items
    const gifts = await getPublicLuckyGifts();

    return NextResponse.json({
      success: true,
      gifts,
      count: gifts.length,
    });
  } catch (err: any) {
    console.error('GET /api/gifts/lucky error:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve lucky gifts catalog.',
        code: 'CATALOG_FETCH_ERROR',
      },
      { status: 500 }
    );
  }
}
