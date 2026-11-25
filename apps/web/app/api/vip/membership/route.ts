import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getActiveVipMembership } from '@/lib/vipApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/vip/membership
 * Authenticated active VIP membership endpoint.
 * Returns the authenticated user's current VIP status, plan, activation, and expiry.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to view VIP membership.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const membership = await getActiveVipMembership(user.id);

    return NextResponse.json({
      success: true,
      userId: user.id,
      membership,
      vip: membership,
    });
  } catch (err: any) {
    console.error('GET /api/vip/membership error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve VIP membership.' },
      { status: 500 }
    );
  }
}
