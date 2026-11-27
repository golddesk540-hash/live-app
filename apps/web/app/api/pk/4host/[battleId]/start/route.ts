import { NextRequest, NextResponse } from 'next/server';
import { resolveWalletActor } from '@/lib/walletAuth';
import { startFourHostBattle, PKValidationError } from '@/lib/pkFourHost';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ battleId: string }>;
}

/**
 * POST /api/pk/4host/[battleId]/start
 * Starts the 4-Host PK battle ONLY when all 4 distinct host slots (1..4) are ready.
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const actor = await resolveWalletActor(req);
    if (!actor.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Host authentication required.', code: 'UNAUTHENTICATED' },
        { status: 401 }
      );
    }

    const { battleId } = await params;
    const battle = await startFourHostBattle({
      battleId,
      actorHostId: actor.user.id,
    });

    return NextResponse.json({ success: true, battle });
  } catch (err: any) {
    if (err instanceof PKValidationError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error('POST /api/pk/4host/[battleId]/start error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to start 4-host PK battle.' },
      { status: 500 }
    );
  }
}
