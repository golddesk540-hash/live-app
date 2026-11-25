import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getWatchHistory, recordWatchHistory } from '@/lib/communityApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/community/watch-history
 * Returns authenticated user's watched rooms history with replay availability, paginated.
 * Strictly scoped to authenticated user_id in PostgreSQL.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to view watch history.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const result = await getWatchHistory(user.id, page, limit);

    return NextResponse.json({
      success: true,
      userId: user.id,
      history: result.history,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    });
  } catch (err: any) {
    console.error('GET /api/community/watch-history error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve watch history.' },
      { status: err.status || 500 }
    );
  }
}

/**
 * POST /api/community/watch-history
 * Records a watch event for the authenticated user in PostgreSQL (popolive.live_room_history).
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to record watch history.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    let body: any = {};
    try {
      body = await req.json();
    } catch (_) {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON payload provided.', code: 'INVALID_INPUT' },
        { status: 400 }
      );
    }

    const roomId = (body.roomId || '').toString().trim();
    if (!roomId) {
      return NextResponse.json(
        { success: false, error: 'Room ID is required to record watch history.', code: 'INVALID_ROOM_ID' },
        { status: 400 }
      );
    }

    const durationSeconds = typeof body.durationSeconds === 'number' ? body.durationSeconds : undefined;

    const record = await recordWatchHistory({
      userId: user.id,
      roomId,
      durationSeconds,
      title: body.title,
      coverUrl: body.coverUrl,
      hostId: body.hostId,
      hostNickname: body.hostNickname,
    });

    return NextResponse.json({
      success: true,
      message: 'Watch event recorded successfully',
      record,
    });
  } catch (err: any) {
    console.error('POST /api/community/watch-history error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to record watch history.' },
      { status: err.status || 500 }
    );
  }
}
