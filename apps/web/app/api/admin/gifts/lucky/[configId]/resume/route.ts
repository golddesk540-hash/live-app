import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import { resumeLuckyGift, OddsValidationError } from '@/lib/luckyGifts/luckyGiftService';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ configId: string }>;
}

/**
 * POST /api/admin/gifts/lucky/[configId]/resume
 * Resumes an individual lucky gift item.
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const { configId } = await params;
    const actorId = auth.actor.user?.id || 'admin';

    const updated = await resumeLuckyGift(configId, actorId);

    return NextResponse.json({
      success: true,
      message: `Lucky gift "${updated.name || updated.giftId}" resumed successfully.`,
      config: updated,
    });
  } catch (err: any) {
    if (err instanceof OddsValidationError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.code === 'CONFIG_NOT_FOUND' ? 404 : 400 }
      );
    }
    console.error('POST /api/admin/gifts/lucky/[configId]/resume error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to resume lucky gift.' },
      { status: 500 }
    );
  }
}
