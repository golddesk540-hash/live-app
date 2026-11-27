import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

function formatViewers(count: number): string {
  if (count >= 1000000) return (count / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (count >= 1000) return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return count.toString();
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get('roomId') || searchParams.get('room_id') || '';

    if (!roomId) {
      return NextResponse.json({
        success: true,
        roomId: '',
        totalCount: 0,
        displayCount: '0',
        audience: [],
      });
    }

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(roomId);

    // Resolve room and viewers from PostgreSQL
    const sql = `
      SELECT 
        u.id,
        u.nickname,
        u.poppo_id,
        COALESCE(u.avatar_url, '/avatars/default.png') AS avatar_url,
        COALESCE(u.wealth_level, 1) AS wealth_level,
        COALESCE(u.country_code, 'PK') AS country,
        COALESCE(lr.flag_emoji, '🇵🇰') AS flag,
        EXISTS (
          SELECT 1 FROM popolive.user_follows uf 
          WHERE uf.follower_id = u.id AND uf.following_id = lr.host_id
        ) AS is_following
      FROM popolive.live_room_viewers v
      JOIN popolive.users u ON v.viewer_id = u.id
      JOIN popolive.live_rooms lr ON v.room_id = lr.id
      WHERE (${isUuid ? 'lr.id = $1' : 'lr.room_number = $1'})
        AND v.is_active = true
      ORDER BY v.joined_at DESC
      LIMIT 50
    `;

    const rows = await query<any>(sql, [roomId]);

    // Count total active viewers for this room
    const countSql = `
      SELECT COUNT(*)::int AS count 
      FROM popolive.live_room_viewers v
      JOIN popolive.live_rooms lr ON v.room_id = lr.id
      WHERE (${isUuid ? 'lr.id = $1' : 'lr.room_number = $1'})
        AND v.is_active = true
    `;
    const countRows = await query<any>(countSql, [roomId]);
    const totalCount = countRows[0]?.count || rows.length;

    const audience = rows.map((r, idx) => ({
      id: r.id || `aud-${idx + 1}`,
      nickname: r.nickname || 'Viewer',
      poppoId: r.poppo_id || '',
      avatarUrl: r.avatar_url,
      wealthLevel: Number(r.wealth_level || 1),
      isFollowing: Boolean(r.is_following),
      country: r.country,
      flag: r.flag || '🇵🇰',
      badge: Number(r.wealth_level) >= 15 ? 'VIP' : Number(r.wealth_level) >= 10 ? 'Top Fan' : null,
    }));

    return NextResponse.json({
      success: true,
      roomId,
      totalCount,
      displayCount: formatViewers(totalCount),
      audience,
    });
  } catch (err: any) {
    console.error('GET /api/live/chat/audience error:', err);
    return NextResponse.json({
      success: true,
      roomId: req.nextUrl.searchParams.get('roomId') || '',
      totalCount: 0,
      displayCount: '0',
      audience: [],
    });
  }
}
