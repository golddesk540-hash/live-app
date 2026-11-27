import { NextRequest, NextResponse } from 'next/server';
import { resolveUserActor, verifyAgentPermissions, getAgentEarningsDashboard } from '@/lib/agentFinancials';
import { getAgentAndBuilderEarningsBreakdown } from '@/lib/agentCommissionEngine';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await resolveUserActor(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 });
    }

    const auth = await verifyAgentPermissions(user.id);
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: auth.error || 'Access denied.' }, { status: 403 });
    }

    const [earnings, breakdown] = await Promise.all([
      getAgentEarningsDashboard(user.id),
      getAgentAndBuilderEarningsBreakdown(user.id),
    ]);

    return NextResponse.json({
      success: true,
      earnings: {
        ...earnings,
        l1CommissionPoints: breakdown.l1AgentCommissionPoints,
        l2CommissionPoints: breakdown.l2AgentCommissionPoints,
        totalCommissionPoints: breakdown.totalCommissionPoints,
        pendingEarningsPoints: breakdown.pendingEarningsPoints,
        settledEarningsPoints: breakdown.settledEarningsPoints,
        l2Enabled: breakdown.l2Enabled,
      },
      breakdown,
    });
  } catch (error: any) {
    console.error('Error fetching agent earnings:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'FAILED_TO_FETCH_EARNINGS' },
      { status: 500 }
    );
  }
}
