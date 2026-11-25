import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getUserJoinedFanClubs, getUserFanClubBadge } from '@/lib/communityApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/community/fan-clubs/me
 * Returns authenticated user's joined fan clubs and primary fan badge.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to view joined fan clubs.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const [joinedClubs, primaryBadge] = await Promise.all([
      getUserJoinedFanClubs(user.id),
      getUserFanClubBadge(user.id),
    ]);

    return NextResponse.json({
      success: true,
      userId: user.id,
      joinedClubs,
      clubs: joinedClubs,
      count: joinedClubs.length,
      primaryBadge,
    });
  } catch (err: any) {
    console.error('GET /api/community/fan-clubs/me error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve user fan clubs.', code: 'USER_CLUBS_FAILED' },
      { status: err.status || 500 }
    );
  }
}
