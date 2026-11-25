import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getInviteHistory } from '@/lib/communityApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/community/invite/history
 * Returns caller's invitation status (who invited them, if any, and who they invited).
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to view invite history.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const history = await getInviteHistory(user.id);

    return NextResponse.json({
      success: true,
      userId: user.id,
      invitedBy: history.invitedBy,
      invitedPeople: history.invitedPeople,
      totalInvitedCount: history.totalInvitedCount,
      totalCoinsEarned: history.totalCoinsEarned,
    });
  } catch (err: any) {
    console.error('GET /api/community/invite/history error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve invite history.', code: 'HISTORY_FETCH_FAILED' },
      { status: err.status || 500 }
    );
  }
}
