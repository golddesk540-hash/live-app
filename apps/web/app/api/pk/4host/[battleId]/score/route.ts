import { NextRequest, NextResponse } from 'next/server';
import { resolveWalletActor } from '@/lib/walletAuth';
import { scoreFourHostSlot, PKValidationError } from '@/lib/pkFourHost';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ battleId: string }>;
}

/**
 * POST /api/pk/4host/[battleId]/score
 * Sends an eligible gift to a specific host slot (1..4) and updates their independent score lane.
 * Client-supplied score values are strictly ignored.
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const actor = await resolveWalletActor(req);
    if (!actor.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Authentication required.', code: 'UNAUTHENTICATED' },
        { status: 401 }
      );
    }

    const { battleId } = await params;
    const body = await req.json().catch(() => ({}));
    const slotNumber = parseInt(String(body.slotNumber), 10) as 1 | 2 | 3 | 4;
    const giftId = body.giftId;
    const quantity = body.quantity ? parseInt(String(body.quantity), 10) : 1;
    const idempotencyKey = body.idempotencyKey || req.headers.get('x-idempotency-key') || undefined;

    if (!giftId || ![1, 2, 3, 4].includes(slotNumber)) {
      return NextResponse.json(
        { success: false, error: 'Valid giftId and slotNumber (1–4) are required.', code: 'MISSING_PARAMETERS' },
        { status: 400 }
      );
    }

    const result = await scoreFourHostSlot({
      battleId,
      senderId: actor.user.id,
      senderName: actor.user.nickname || 'Supporter',
      slotNumber,
      giftId,
      quantity,
      idempotencyKey,
    });

    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    if (err instanceof PKValidationError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    if (err?.code === 'INSUFFICIENT_COINS') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'INSUFFICIENT_COINS' },
        { status: 402 }
      );
    }
    console.error('POST /api/pk/4host/[battleId]/score error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to process 4-host PK score gift.' },
      { status: 500 }
    );
  }
}
