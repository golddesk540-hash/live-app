import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getUserGuardiansOverview } from '@/lib/communityApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/community/guardians/me
 * Returns authenticated user's guardian relationships:
 * - protecting: hosts the caller guards
 * - guardians: active guardians protecting the caller
 * - pending: pending guardian invitations / requests
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to view your guardians.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const overview = await getUserGuardiansOverview(user.id);

    return NextResponse.json({
      success: true,
      userId: user.id,
      protecting: overview.protecting,
      guardians: overview.guardians,
      pending: overview.pending,
      count: overview.guardians.length,
      protectingCount: overview.protecting.length,
    });
  } catch (err: any) {
    console.error('GET /api/community/guardians/me error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve guardian overview.', code: 'GUARDIAN_FETCH_FAILED' },
      { status: err.status || 500 }
    );
  }
}
