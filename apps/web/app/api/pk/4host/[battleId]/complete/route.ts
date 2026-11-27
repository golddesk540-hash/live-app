import { NextRequest, NextResponse } from 'next/server';
import { completeFourHostBattle, PKValidationError } from '@/lib/pkFourHost';
import { isPk4HostFeatureEnabled } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ battleId: string }>;
}

/**
 * POST /api/pk/4host/[battleId]/complete
 * Idempotently finalizes a 4-Host PK battle, calculates 1st–4th rankings,
 * handles ties ('draw'), and applies the approved Winner Boost (+20% for 30m).
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    if (!isPk4HostFeatureEnabled()) {
      return NextResponse.json(
        { success: false, error: '4-Host PK feature is currently disabled.', code: 'PK_4HOST_DISABLED' },
        { status: 403 }
      );
    }

    const { battleId } = await params;
    const body = await req.json().catch(() => ({}));
    const result = await completeFourHostBattle({
      battleId,
      reason: body.reason || 'timer_expired',
    });

    return NextResponse.json({ success: true, result });
  } catch (err: any) {
    if (err instanceof PKValidationError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error('POST /api/pk/4host/[battleId]/complete error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to finalize 4-host PK battle.' },
      { status: 500 }
    );
  }
}
