import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import {
  getUserLocationConsent,
  setUserLocationConsent,
} from '@/lib/location/nearPresenceService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/location/consent
 * Returns current user's location consent state.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in.' },
        { status: 401 }
      );
    }

    const consentState = await getUserLocationConsent(user.id);

    return NextResponse.json({
      success: true,
      consent_enabled: consentState.consentEnabled,
      last_seen_at: consentState.lastSeenAt,
      coarse_geohash: consentState.coarseGeohash,
    });
  } catch (err: any) {
    console.error('Error in GET /api/location/consent:', err);
    return NextResponse.json(
      { error: 'Failed to retrieve location consent state.' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/location/consent
 * Updates user's location consent state.
 * When set to false, active presence is purged immediately from near discovery.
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

    const body = await req.json().catch(() => null);
    if (!body || typeof body.consent_enabled !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid request: "consent_enabled" boolean is required.' },
        { status: 400 }
      );
    }

    const result = await setUserLocationConsent(user.id, body.consent_enabled);

    return NextResponse.json({
      success: true,
      consent_enabled: result.consentEnabled,
      message: result.consentEnabled
        ? 'Location consent granted successfully.'
        : 'Location consent revoked. Location presence and coordinates have been cleared.',
    });
  } catch (err: any) {
    console.error('Error in POST /api/location/consent:', err);
    return NextResponse.json(
      { error: 'Failed to update location consent state.' },
      { status: 500 }
    );
  }
}
