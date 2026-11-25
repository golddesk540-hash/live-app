import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

function formatSeconds(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get('roomId') || searchParams.get('sessionId');

    if (!roomId) {
      return NextResponse.json(
        { success: false, error: 'roomId parameter is required' },
        { status: 400 }
      );
    }

    const authUser = await getAuthenticatedUser(req).catch(() => null);

    const roomSql = `
      SELECT lr.id, lr.room_number, lr.title, lr.cover_url, lr.category,
             lr.status, lr.is_live, lr.viewer_count, lr.peak_viewer_count,
             lr.duration_seconds, lr.total_viewers, lr.new_followers, lr.points_received,
             lr.started_at, lr.ended_at,
             u.id as host_user_id, u.nickname as host_nickname, u.avatar_url as host_avatar_url,
             u.poppo_id as host_poppo_id, u.wealth_level as host_wealth_level
      FROM popolive.live_rooms lr
      LEFT JOIN popolive.users u ON lr.host_id = u.id
      WHERE lr.room_number = $1 OR lr.id::text = $1
      LIMIT 1
    `;
    const rows = await query(roomSql, [roomId]);

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Live room session not found' },
        { status: 404 }
      );
    }

    const r = rows[0];

    // Accurate backend timestamp duration calculation
    let calculatedDuration = r.duration_seconds || 0;
    if ((!calculatedDuration || calculatedDuration === 0) && r.started_at) {
      const startMs = new Date(r.started_at).getTime();
      const endMs = r.ended_at ? new Date(r.ended_at).getTime() : Date.now();
      calculatedDuration = Math.max(0, Math.floor((endMs - startMs) / 1000));
    }

    const totalViewersNum = Number(r.total_viewers || r.viewer_count || 0);
    const peakViewersNum = Number(r.peak_viewer_count || 0);
    const newFollowersNum = Number(r.new_followers || 0);
    const pointsNum = Number(r.points_received || 0);

    const summaryData = {
      sessionId: r.id,
      roomNumber: r.room_number || roomId,
      title: r.title || 'Live Stream',
      category: r.category || 'Live',
      coverUrl: r.cover_url || '/avatars/default.png',
      status: r.status || 'ended',
      isLive: Boolean(r.is_live),
      startedAt: r.started_at ? new Date(r.started_at).toISOString() : new Date().toISOString(),
      endedAt: r.ended_at ? new Date(r.ended_at).toISOString() : new Date().toISOString(),
      durationSeconds: calculatedDuration,
      durationFormatted: formatSeconds(calculatedDuration),
      totalViewers: totalViewersNum,
      totalViewersFormatted: totalViewersNum.toLocaleString(),
      peakViewers: peakViewersNum,
      peakViewersFormatted: peakViewersNum.toLocaleString(),
      newFollowers: newFollowersNum,
      newFollowersFormatted: newFollowersNum.toLocaleString(),
      pointsReceived: pointsNum,
      pointsReceivedFormatted: pointsNum.toLocaleString(),
      host: {
        id: r.host_user_id || authUser?.id || '',
        nickname: r.host_nickname || authUser?.nickname || 'Streamer',
        poppoId: r.host_poppo_id || authUser?.poppo_id || '',
        avatarUrl: r.host_avatar_url || authUser?.avatar_url || '/avatars/default.png',
        level: Number(r.host_wealth_level || authUser?.wealth_level || 1),
        wealthLevel: Number(r.host_wealth_level || authUser?.wealth_level || 1),
      },
    };

    return NextResponse.json({
      success: true,
      summary: summaryData,
      isDemo: false,
    });
  } catch (error: any) {
    console.error('Error in GET /api/live/end-screen/summary:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retrieve session summary' },
      { status: 500 }
    );
  }
}
