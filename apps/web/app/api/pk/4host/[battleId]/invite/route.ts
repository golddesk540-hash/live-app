import { NextRequest, NextResponse } from 'next/server';
import { resolveWalletActor } from '@/lib/walletAuth';
import { inviteHostToFourHostBattle, PKValidationError } from '@/lib/pkFourHost';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ battleId: string }>;
}

/**
 * POST /api/pk/4host/[battleId]/invite
 * Invites an eligible host to Slot 2, 3, or 4.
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
    const body = await req.json().catch(() => ({}));
    const targetHostId = body.targetHostId;
    const slotNumber = parseInt(String(body.slotNumber), 10);

    if (!targetHostId || isNaN(slotNumber)) {
      return NextResponse.json(
        { success: false, error: 'targetHostId and slotNumber (2, 3, or 4) are required.', code: 'MISSING_PARAMETERS' },
        { status: 400 }
      );
    }

    const res = await inviteHostToFourHostBattle({
      battleId,
      senderHostId: actor.user.id,
      targetHostId,
      slotNumber,
      targetRoomNumber: body.targetRoomNumber,
    });

    return NextResponse.json({ success: true, ...res }, { status: 201 });
  } catch (err: any) {
    if (err instanceof PKValidationError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error('POST /api/pk/4host/[battleId]/invite error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to send 4-host PK invitation.' },
      { status: 500 }
    );
  }
}
