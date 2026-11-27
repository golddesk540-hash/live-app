import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { isNearFeatureEnabled } from '@/lib/featureFlags';
import { getNearbyLiveHosts } from '@/lib/location/nearDiscoveryService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/discovery/near
 *
 * Official Near Discovery Endpoint
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Phase F1 Prompt 2)
 *
 * Requirements:
 *  1. Checks central feature flag: NEAR_FEATURE_ENABLED.
 *  2. Authenticates caller session token or auth headers.
 *  3. Validates caller explicit location consent in PostgreSQL.
 *  4. Performs coarse spatial discovery query against eligible live rooms.
 *  5. Excludes blocked users mutually (bidirectional block-list check).
 *  6. Excludes stale presence (> 24 hours) and private profile visibility.
 *  7. Returns verified host, room, and coarse proximity data without leaking exact GPS.
 *  8. Supports pagination and authentic empty states.
 */
export async function GET(req: NextRequest) {
  try {
    // 1. Feature Flag Check
    if (!isNearFeatureEnabled()) {
      return NextResponse.json(
        {
          success: false,
          error: 'FEATURE_DISABLED',
          message: 'Near discovery feature is currently disabled.',
        },
        { status: 403 }
      );
    }

    // 2. Authentication
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: 'UNAUTHORIZED',
          message: 'Authentication required to access near discovery.',
        },
        { status: 401 }
      );
    }

    // 3. Parse Query Parameters
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const maxRadiusKm = searchParams.get('radius_km')
      ? parseFloat(searchParams.get('radius_km')!)
      : 500;
    const category = searchParams.get('category')?.trim().toLowerCase();

    // 4. Execute Near Discovery Query
    const result = await getNearbyLiveHosts(user.id, {
      page,
      limit,
      maxRadiusKm,
      category,
    });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
          message: result.message,
        },
        { status: result.statusCode || 400 }
      );
    }

    // 5. Return Clean Verified Payload
    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (err: any) {
    console.error('Error in GET /api/discovery/near:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to discover nearby live hosts.',
      },
      { status: 500 }
    );
  }
}
