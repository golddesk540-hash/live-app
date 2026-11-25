import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getRedeemHistory } from '@/lib/storeApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/redeem/history
 * Returns the authenticated user's voucher redemption history.
 * Protects other users' private redemption records and masks code strings.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to access redemption history.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const history = await getRedeemHistory(user.id);

    return NextResponse.json({
      success: true,
      userId: user.id,
      history,
      count: history.length,
    });
  } catch (err: any) {
    console.error('GET /api/redeem/history error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve redemption history.' },
      { status: err.status || 500 }
    );
  }
}
