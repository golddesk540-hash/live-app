import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getCommunityHonor } from '@/lib/communityApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/community/honor/:userId
 * Reads derived Honor Level bars (wealth, shining, honor) from authoritative PostgreSQL records.
 * Supports userId='me' for the authenticated caller.
 * Strictly read-only — no write endpoints.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    let targetUserId = (params.userId || '').trim();
    if (!targetUserId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required.', code: 'USER_ID_REQUIRED' },
        { status: 400 }
      );
    }

    if (targetUserId.toLowerCase() === 'me') {
      const user = await getAuthenticatedUser(req);
      if (!user) {
        return NextResponse.json(
          { success: false, error: 'Authentication required to retrieve honor status.', code: 'UNAUTHORIZED' },
          { status: 401 }
        );
      }
      targetUserId = user.id;
    }

    const honor = await getCommunityHonor(targetUserId);

    return NextResponse.json({
      success: true,
      userId: targetUserId,
      wealth: honor.wealth,
      shining: honor.shining,
      honor: honor.honor,
      preferences: honor.preferences,
    });
  } catch (err: any) {
    console.error('GET /api/community/honor/[userId] error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve honor levels.' },
      { status: err.status || 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json(
    { success: false, error: 'Method Not Allowed: Honor levels are derived and read-only.', code: 'METHOD_NOT_ALLOWED' },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { success: false, error: 'Method Not Allowed: Honor levels are derived and read-only.', code: 'METHOD_NOT_ALLOWED' },
    { status: 405 }
  );
}
