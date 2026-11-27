import { NextRequest, NextResponse } from 'next/server';
import { resolveWalletActor } from '@/lib/walletAuth';
import { respondToFourHostInvitation, PKValidationError } from '@/lib/pkFourHost';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ battleId: string }>;
}

/**
 * POST /api/pk/4host/[battleId]/respond
 * Invited host accepts or rejects the 4-host PK invitation.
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
    const action = body.action;

    if (action !== 'accept' && action !== 'reject') {
      return NextResponse.json(
        { success: false, error: "action must be 'accept' or 'reject'.", code: 'INVALID_ACTION' },
        { status: 400 }
      );
    }

    const res = await respondToFourHostInvitation({
      battleId,
      actorHostId: actor.user.id,
      action,
      roomNumber: body.roomNumber,
      liveRoomId: body.liveRoomId || null,
    });

    return NextResponse.json({ success: true, ...res });
  } catch (err: any) {
    if (err instanceof PKValidationError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error('POST /api/pk/4host/[battleId]/respond error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to respond to 4-host PK invitation.' },
      { status: 500 }
    );
  }
}
