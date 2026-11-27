import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import {
  updateUserNearPresence,
  removeUserNearPresence,
} from '@/lib/location/nearPresenceService';

export const dynamic = 'force-dynamic';

/**
 * POST /api/location/presence
 * Reports foreground location presence for Near discovery.
 * Enforces explicit consent check and privacy coarsening.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in.' },
        { status: 401 }
      );
    }

    // 1. Strict Privacy Check: Prohibit background collection
    const isBackground =
      req.headers.get('x-background-collection') === 'true' ||
      req.nextUrl.searchParams.get('is_background') === 'true';

    if (isBackground) {
      return NextResponse.json(
        {
          error: 'BACKGROUND_TRACKING_PROHIBITED',
          message: 'Popo Live strictly prohibits background location tracking.',
        },
        { status: 400 }
      );
    }

    // 2. Parse payload
    const body = await req.json().catch(() => null);
    if (!body || typeof body.latitude !== 'number' || typeof body.longitude !== 'number') {
      return NextResponse.json(
        { error: 'Invalid request: numeric "latitude" and "longitude" are required.' },
        { status: 400 }
      );
    }

    // 3. Update presence (throws if consent not enabled)
    try {
      const record = await updateUserNearPresence(user.id, {
        latitude: body.latitude,
        longitude: body.longitude,
        city: body.city,
        countryCode: body.country_code,
      });

      return NextResponse.json({
        success: true,
        coarse_geohash: record.coarseGeohash,
        city: record.city,
        country_code: record.countryCode,
        last_seen_at: record.lastSeenAt,
      });
    } catch (presenceErr: any) {
      if (presenceErr.message?.includes('LOCATION_CONSENT_REQUIRED')) {
        return NextResponse.json(
          {
            error: 'LOCATION_CONSENT_REQUIRED',
            message: 'Explicit user location consent must be granted before updating location presence.',
          },
          { status: 403 }
        );
      }
      throw presenceErr;
    }
  } catch (err: any) {
    console.error('Error in POST /api/location/presence:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to update location presence.' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/location/presence
 * Clears active location presence from Near discovery.
 */
export async function DELETE(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in.' },
        { status: 401 }
      );
    }

    await removeUserNearPresence(user.id);

    return NextResponse.json({
      success: true,
      message: 'Active near presence cleared successfully.',
    });
  } catch (err: any) {
    console.error('Error in DELETE /api/location/presence:', err);
    return NextResponse.json(
      { error: 'Failed to clear near presence.' },
      { status: 500 }
    );
  }
}
