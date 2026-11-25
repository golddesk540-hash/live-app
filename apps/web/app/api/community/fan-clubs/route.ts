import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { listFanClubs } from '@/lib/communityApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/community/fan-clubs
 * Lists all active fan clubs with member counts, levels, badges, and user's membership status.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';

    const clubs = await listFanClubs(user?.id, search);

    return NextResponse.json({
      success: true,
      clubs,
      fanClubs: clubs,
      count: clubs.length,
    });
  } catch (err: any) {
    console.error('GET /api/community/fan-clubs error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to list fan clubs.', code: 'FAN_CLUBS_FETCH_FAILED' },
      { status: err.status || 500 }
    );
  }
}
