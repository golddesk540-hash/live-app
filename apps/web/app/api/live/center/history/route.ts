import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

function formatDurationHhMm(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  return `${mins}m`;
}

function formatDurationHhMmSs(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('filter') || 'all'; // 'all' | 'week' | 'month'

    const authUser = await getAuthenticatedUser(req).catch(() => null);

    if (!authUser) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to view broadcaster history.' },
        { status: 401 }
      );
    }

    let filterClause = '';
    if (filter === 'week') {
      filterClause = `AND ended_at >= CURRENT_TIMESTAMP - INTERVAL '7 days'`;
    } else if (filter === 'month') {
      filterClause = `AND ended_at >= CURRENT_TIMESTAMP - INTERVAL '30 days'`;
    }

    const historySql = `
      SELECT id, room_number, title, cover_url, category, status,
             duration_seconds, total_viewers, peak_viewer_count, new_followers, points_received,
             started_at, ended_at
      FROM popolive.live_rooms
      WHERE host_id = $1 AND status = 'ended'
      ${filterClause}
      ORDER BY ended_at DESC NULLS LAST
      LIMIT 50
    `;
    const rows = await query(historySql, [authUser.id]);
    const hostSessions = (rows || []).map((r: any) => {
      const dur = Number(r.duration_seconds || 0);
      return {
        id: r.id,
        roomNumber: r.room_number,
        title: r.title || 'Live Stream',
        category: r.category || 'Live',
        coverUrl: r.cover_url || '/avatars/default.png',
        startedAt: r.started_at,
        endedAt: r.ended_at,
        durationSeconds: dur,
        durationFormatted: formatDurationHhMmSs(dur),
        totalViewers: Number(r.total_viewers || 0),
        totalViewersFormatted: Number(r.total_viewers || 0).toLocaleString(),
        peakViewers: Number(r.peak_viewer_count || 0),
        peakViewersFormatted: Number(r.peak_viewer_count || 0).toLocaleString(),
        newFollowers: Number(r.new_followers || 0),
        pointsReceived: Number(r.points_received || 0),
        status: 'ended',
      };
    });

    // Calculate aggregated KPIs across actual sessions
    const totalSessions = hostSessions.length;
    const totalDurationSeconds = hostSessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
    const totalViewers = hostSessions.reduce((acc, s) => acc + (s.totalViewers || 0), 0);
    const totalFollowers = hostSessions.reduce((acc, s) => acc + (s.newFollowers || 0), 0);

    const kpis = {
      totalSessions,
      totalDurationSeconds,
      totalDurationFormatted: formatDurationHhMm(totalDurationSeconds),
      totalViewers,
      totalViewersFormatted: totalViewers >= 1000 ? `${(totalViewers / 1000).toFixed(1)}K` : String(totalViewers),
      totalFollowers,
      totalFollowersFormatted: `+${totalFollowers >= 1000 ? `${(totalFollowers / 1000).toFixed(1)}K` : String(totalFollowers)}`,
    };

    return NextResponse.json({
      success: true,
      filter,
      host: {
        id: authUser.id,
        nickname: authUser.nickname || 'Host',
        poppoId: authUser.poppo_id || '',
        avatarUrl: authUser.avatar_url || '/avatars/default.png',
        level: Number(authUser.wealth_level || 1),
      },
      kpis,
      sessions: hostSessions,
      isDemo: false,
    });
  } catch (error: any) {
    console.error('Error in GET /api/live/center/history:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retrieve live center history' },
      { status: 500 }
    );
  }
}
