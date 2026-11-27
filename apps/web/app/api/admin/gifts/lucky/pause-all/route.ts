import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import { pauseAllLuckyGifts } from '@/lib/luckyGifts/luckyGiftService';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/gifts/lucky/pause-all
 * Emergency staff killswitch: pauses all lucky gifts globally.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const actorId = auth.actor.user?.id || 'admin';
    const res = await pauseAllLuckyGifts(actorId);

    return NextResponse.json({
      success: true,
      message: 'All lucky gift sending has been paused globally.',
      isGloballyPaused: res.isGloballyPaused,
    });
  } catch (err: any) {
    console.error('POST /api/admin/gifts/lucky/pause-all error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to pause all lucky gifts.' },
      { status: 500 }
    );
  }
}
