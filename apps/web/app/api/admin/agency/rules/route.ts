import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import {
  getAgentCommissionFinanceRules,
  updateAgentCommissionFinanceRules,
  AgencyHierarchyError,
} from '@/lib/agentHierarchy';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/agency/rules
 * Retrieves authoritative agent_l1_percent and agent_l2_percent from finance_rules.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const rules = await getAgentCommissionFinanceRules();
    return NextResponse.json({ success: true, rules });
  } catch (err: any) {
    if (err instanceof AgencyHierarchyError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve agent commission rules.' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/agency/rules
 * Staff-only update for agent_l1_percent and agent_l2_percent.
 */
export async function PUT(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const body = await req.json().catch(() => ({}));
    const l1Percent = parseFloat(String(body.agentL1Percent));
    const l2Percent = parseFloat(String(body.agentL2Percent));

    const rules = await updateAgentCommissionFinanceRules({
      actorUserId: auth.actor.user?.id || 'admin',
      isStaff: true,
      l1Percent,
      l2Percent,
      changeReason: body.changeReason,
    });

    return NextResponse.json({ success: true, rules });
  } catch (err: any) {
    if (err instanceof AgencyHierarchyError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Failed to update agent commission rules.' },
      { status: 500 }
    );
  }
}
