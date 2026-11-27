import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import { getLuckyGiftActivity } from '@/lib/luckyGifts/luckyGiftService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/gifts/lucky/activity
 * Reviews real lucky gift roll transactions, host earnings, and financial settlement records.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const giftId = searchParams.get('giftId') || undefined;
    const senderId = searchParams.get('senderId') || undefined;
    const recipientId = searchParams.get('recipientId') || undefined;
    const isWinParam = searchParams.get('isWin');
    const isWin = isWinParam !== null ? isWinParam === 'true' : undefined;
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    const activity = await getLuckyGiftActivity({
      giftId,
      senderId,
      recipientId,
      isWin,
      limit,
      offset,
    });

    return NextResponse.json({
      success: true,
      rolls: activity.rolls,
      total: activity.total,
      limit,
      offset,
    });
  } catch (err: any) {
    console.error('GET /api/admin/gifts/lucky/activity error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve lucky gift activity.' },
      { status: 500 }
    );
  }
}
