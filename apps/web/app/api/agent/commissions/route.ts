import { NextRequest, NextResponse } from 'next/server';
import { resolveUserActor, verifyAgentPermissions } from '@/lib/agentFinancials';
import { getAgentCommissionLedger } from '@/lib/agentCommissionEngine';

export const dynamic = 'force-dynamic';

/**
 * GET /api/agent/commissions
 * Paginated L1/L2 agent commission ledger with date range and level filters.
 */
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

    const { searchParams } = new URL(req.url);
    const levelParam = searchParams.get('level');
    const level = levelParam === 'L1' || levelParam === 'L2' ? levelParam : undefined;
    const sourceTypeParam = searchParams.get('sourceType');
    const sourceType = sourceTypeParam === 'coin_sale' || sourceTypeParam === 'gift_earning' ? sourceTypeParam : undefined;
    const fromDate = searchParams.get('fromDate') || undefined;
    const toDate = searchParams.get('toDate') || undefined;
    const limit = parseInt(searchParams.get('limit') || '25', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    const ledger = await getAgentCommissionLedger(user.id, {
      level,
      sourceType,
      fromDate,
      toDate,
      limit,
      offset,
    });

    return NextResponse.json({
      success: true,
      commissions: ledger.items,
      total: ledger.total,
      limit,
      offset,
    });
  } catch (err: any) {
    console.error('GET /api/agent/commissions error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to load agent commission ledger.' },
      { status: 500 }
    );
  }
}
