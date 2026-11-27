import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import { resumeAllLuckyGifts } from '@/lib/luckyGifts/luckyGiftService';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/gifts/lucky/resume-all
 * Resumes lucky gift sending globally.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const actorId = auth.actor.user?.id || 'admin';
    const res = await resumeAllLuckyGifts(actorId);

    return NextResponse.json({
      success: true,
      message: 'Lucky gifts have been resumed globally.',
      isGloballyPaused: res.isGloballyPaused,
    });
  } catch (err: any) {
    console.error('POST /api/admin/gifts/lucky/resume-all error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to resume all lucky gifts.' },
      { status: 500 }
    );
  }
}
