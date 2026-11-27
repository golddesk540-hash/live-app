import { NextRequest, NextResponse } from 'next/server';
import { resolveWalletActor } from '@/lib/walletAuth';
import { createFourHostBattle, PKValidationError } from '@/lib/pkFourHost';

export const dynamic = 'force-dynamic';

/**
 * POST /api/pk/4host/create
 * Creates a new 4-Host PK Battle (battle_type = '4_host') and assigns creator to Slot 1.
 */
export async function POST(req: NextRequest) {
  try {
    const actor = await resolveWalletActor(req);
    if (!actor.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Host authentication required.', code: 'UNAUTHENTICATED' },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const battle = await createFourHostBattle({
      creatorHostId: actor.user.id,
      roomNumber: body.roomNumber,
      liveRoomId: body.liveRoomId || null,
      durationSeconds: body.durationSeconds ? parseInt(String(body.durationSeconds), 10) : 300,
    });

    return NextResponse.json({ success: true, battle }, { status: 201 });
  } catch (err: any) {
    if (err instanceof PKValidationError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error('POST /api/pk/4host/create error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to create 4-host PK battle.', code: 'PK_CREATE_FAILED' },
      { status: 500 }
    );
  }
}
