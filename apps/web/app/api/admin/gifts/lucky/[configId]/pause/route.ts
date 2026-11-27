import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import { pauseLuckyGift, OddsValidationError } from '@/lib/luckyGifts/luckyGiftService';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ configId: string }>;
}

/**
 * POST /api/admin/gifts/lucky/[configId]/pause
 * Pauses an individual lucky gift item. Paused items cannot be sent by users.
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const { configId } = await params;
    const actorId = auth.actor.user?.id || 'admin';

    const updated = await pauseLuckyGift(configId, actorId);

    return NextResponse.json({
      success: true,
      message: `Lucky gift "${updated.name || updated.giftId}" paused successfully.`,
      config: updated,
    });
  } catch (err: any) {
    if (err instanceof OddsValidationError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.code === 'CONFIG_NOT_FOUND' ? 404 : 400 }
      );
    }
    console.error('POST /api/admin/gifts/lucky/[configId]/pause error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to pause lucky gift.' },
      { status: 500 }
    );
  }
}
