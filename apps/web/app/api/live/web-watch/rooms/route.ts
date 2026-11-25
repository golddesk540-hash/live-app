import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const sql = `
      SELECT lr.id, lr.room_number, lr.title, lr.cover_url, lr.viewer_count, 
             lr.status, lr.is_live, lr.category,
             u.nickname AS host_nickname, u.avatar_url AS host_avatar_url,
             u.poppo_id AS host_poppo_id, u.wealth_level AS host_wealth_level
      FROM popolive.live_rooms lr
      LEFT JOIN popolive.users u ON lr.host_id = u.id
      WHERE lr.is_live = true OR lr.status = 'live'
      ORDER BY lr.viewer_count DESC, lr.created_at DESC
      LIMIT 20
    `;
    const rows = await query(sql);
    const dbRooms = (rows || []).map((r: any) => ({
      id: r.id,
      roomNumber: r.room_number || String(r.id),
      title: r.title || 'Live Stream',
      coverUrl: r.cover_url || '/avatars/default.png',
      viewerCount: Number(r.viewer_count || 0),
      viewerDisplay: Number(r.viewer_count || 0) >= 1000 ? `${(Number(r.viewer_count) / 1000).toFixed(1)}K` : String(r.viewer_count || 0),
      category: r.category || 'Live',
      host: {
        nickname: r.host_nickname || 'Streamer',
        avatarUrl: r.host_avatar_url || '/avatars/default.png',
        poppoId: r.host_poppo_id || '',
        level: Number(r.host_wealth_level || 1),
      },
    }));

    return NextResponse.json({
      success: true,
      rooms: dbRooms,
      totalCount: dbRooms.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch live rooms' },
      { status: 500 }
    );
  }
}
