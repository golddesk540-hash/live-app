import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { assertAdult } from '@/lib/finalApiService';
import { getAgentAndBuilderEarningsBreakdown } from '@/lib/agentCommissionEngine';

export const dynamic = 'force-dynamic';

/**
 * GET /api/builder/earnings
 * Builder Center earnings breakdown separating Normal Builder Earnings, L1 Commission, and L2 Commission.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    assertAdult(user, 'view builder earnings');

    const breakdown = await getAgentAndBuilderEarningsBreakdown(user.id);

    return NextResponse.json({
      success: true,
      earnings: breakdown,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message, code: err.code || 'BUILDER_EARNINGS_ERROR' },
      { status: err.status || 500 }
    );
  }
}
