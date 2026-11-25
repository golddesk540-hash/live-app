import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getUserMedals } from '@/lib/vipApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/medals/user/:userId
 * Master Plan Reference: Migration 062, Section 7 — B10, page 4
 * Returns user medals respecting privacy rules and profile visibility.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const { userId } = params;
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required.', code: 'USER_ID_REQUIRED' },
        { status: 400 }
      );
    }

    const caller = await getAuthenticatedUser(req);
    const result = await getUserMedals(userId, caller?.id);

    return NextResponse.json({
      success: true,
      userId: result.userId,
      medals: result.medals,
      unlockedCount: result.unlockedCount,
      total: result.total,
      isHiddenByPreferences: result.isHiddenByPreferences,
    });
  } catch (err: any) {
    console.error('GET /api/medals/user/[userId] error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve user medals.' },
      { status: err.status || 500 }
    );
  }
}

/**
 * Client medal awarding is strictly prohibited.
 * Only authorized backend logic may award medals.
 */
export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: 'Method Not Allowed: Medals cannot be awarded via client API. Only authorized backend logic may award medals.',
      code: 'METHOD_NOT_ALLOWED',
    },
    { status: 405 }
  );
}
