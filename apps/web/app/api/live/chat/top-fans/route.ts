import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get('roomId') || searchParams.get('room_id') || '';

    if (!roomId) {
      return NextResponse.json({
        success: true,
        roomId: '',
        topFans: [],
      });
    }

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(roomId);

    // Resolve room top fans from authoritative gift_transactions
    const sql = `
      SELECT 
        gt.sender_user_id,
        COALESCE(u.nickname, gt.sender_nickname, 'Top Supporter') AS nickname,
        COALESCE(u.avatar_url, '/avatars/default.png') AS avatar_url,
        SUM(gt.total_coin_amount)::bigint AS coins_contributed
      FROM popolive.gift_transactions gt
      LEFT JOIN popolive.users u ON (u.id::text = gt.sender_user_id OR u.poppo_id = gt.sender_user_id)
      JOIN popolive.live_rooms lr ON (gt.live_room_id = lr.room_number OR gt.live_room_id = lr.id::text)
      WHERE (${isUuid ? 'lr.id = $1' : 'lr.room_number = $1'})
        AND gt.status = 'COMPLETED'
      GROUP BY gt.sender_user_id, u.nickname, gt.sender_nickname, u.avatar_url
      ORDER BY coins_contributed DESC
      LIMIT 10
    `;

    const rows = await query<any>(sql, [roomId]);

    const topFans = rows.map((r, idx) => {
      const rank = idx + 1;
      let badge: string | null = null;
      let crownColor: string | null = null;
      if (rank === 1) {
        badge = '👑';
        crownColor = '#ffd700';
      } else if (rank === 2) {
        badge = '🥈';
        crownColor = '#c0c0c0';
      } else if (rank === 3) {
        badge = '🥉';
        crownColor = '#cd7f32';
      }

      return {
        rank,
        id: r.sender_user_id || `fan-${rank}`,
        nickname: r.nickname,
        avatarUrl: r.avatar_url,
        coinsContributed: Number(r.coins_contributed || 0),
        badge,
        crownColor,
      };
    });

    return NextResponse.json({
      success: true,
      roomId,
      topFans,
    });
  } catch (err: any) {
    console.error('GET /api/live/chat/top-fans error:', err);
    return NextResponse.json({
      success: true,
      roomId: req.nextUrl.searchParams.get('roomId') || '',
      topFans: [],
    });
  }
}
