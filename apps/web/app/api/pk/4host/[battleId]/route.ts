import { NextRequest, NextResponse } from 'next/server';
import { getFourHostBattleState, PKValidationError } from '@/lib/pkFourHost';
import { isPk4HostFeatureEnabled } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ battleId: string }>;
}

/**
 * GET /api/pk/4host/[battleId]
 * Retrieves full 4-Host PK battle state, 4 participant slots, scores, and timer.
 */
export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    if (!isPk4HostFeatureEnabled()) {
      return NextResponse.json(
        { success: false, error: '4-Host PK feature is currently disabled.', code: 'PK_4HOST_DISABLED' },
        { status: 403 }
      );
    }

    const { battleId } = await params;
    const battle = await getFourHostBattleState(battleId);
    return NextResponse.json({ success: true, battle });
  } catch (err: any) {
    if (err instanceof PKValidationError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error('GET /api/pk/4host/[battleId] error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve 4-host PK battle.' },
      { status: 500 }
    );
  }
}
