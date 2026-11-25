import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAuthenticatedUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { generateViewerRtcToken } from '@/lib/agora';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const roomId = req.nextUrl.searchParams.get('roomId');

    if (!roomId) {
      return NextResponse.json(
        { success: false, error: 'roomId parameter is required' },
        { status: 400 }
      );
    }

    const user = await getAuthenticatedUser(req).catch(() => null);

    // Look up room in DB
    const roomRows = await query(
      `SELECT r.id, r.room_number, r.title, r.cover_url, r.category, r.status, r.is_live,
              r.viewer_count, r.started_at, r.country, r.country_code, r.flag_emoji,
              r.agora_channel_name, r.agora_uid,
              u.id as host_id, u.nickname as host_nickname, u.poppo_id as host_poppo_id,
              u.avatar_url as host_avatar_url, COALESCE(u.wealth_level, 1) as host_wealth_level
       FROM popolive.live_rooms r
       JOIN popolive.users u ON r.host_id = u.id
       WHERE r.id::text = $1 OR r.room_number = $1
       LIMIT 1`,
      [roomId]
    );

    if (!roomRows || roomRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Live room not found or has ended.' },
        { status: 404 }
      );
    }

    const r = roomRows[0];
    const isLive = Boolean(r.is_live && r.status === 'live');

    // Check if current user is following the host
    let isFollowing = false;
    if (user && r.host_id) {
      const followRows = await query(
        `SELECT id FROM popolive.user_follows WHERE follower_id = $1 AND following_id = $2 LIMIT 1`,
        [user.id, r.host_id]
      );
      isFollowing = followRows.length > 0;
    }

    const viewerUid = user ? (Number((user as any).poppo_id || (user as any).poppoId) || Math.floor(100000 + Math.random() * 899999)) : Math.floor(100000 + Math.random() * 899999);
    const channelName = r.agora_channel_name || `popo_room_${r.room_number}`;
    const agoraTokenData = generateViewerRtcToken(channelName, viewerUid);

    const viewerCount = Number(r.viewer_count) || 1;
    let viewerDisplay = String(viewerCount);
    if (viewerCount >= 1000) {
      viewerDisplay = `${(viewerCount / 1000).toFixed(1)}K`;
    }

    // Query recent chat messages from DB
    const chatRows = await query(
      `SELECT id, sender_nickname as user, COALESCE(sender_avatar_url, '/avatars/default.png') as avatar, content as text
       FROM popolive.live_room_chat_messages
       WHERE room_id = $1
       ORDER BY created_at DESC
       LIMIT 10`,
      [r.id]
    ).catch(() => []);

    return NextResponse.json({
      success: true,
      isDemo: false,
      room: {
        id: r.id,
        roomNumber: r.room_number,
        title: r.title || 'Live Stream',
        category: r.category || 'Live',
        coverUrl: r.cover_url || '/avatars/default.png',
        status: r.status,
        isLive,
        viewerCount,
        viewerDisplay,
        coinsEarned: 0,
        country: r.country || 'Global',
        countryCode: r.country_code || 'WW',
        flagEmoji: r.flag_emoji || '🌐',
        startedAt: r.started_at ? new Date(r.started_at).toISOString() : null,
        isFollowing,
      },
      host: {
        id: r.host_id,
        nickname: r.host_nickname || 'Streamer',
        poppoId: r.host_poppo_id || '',
        avatarUrl: r.host_avatar_url || '/avatars/default.png',
        hostLevel: Number(r.host_wealth_level) || 1,
        wealthLevel: Number(r.host_wealth_level) || 1,
      },
      activeGift: null,
      chatPreview: (chatRows || []).reverse(),
      agora: agoraTokenData,
    });
  } catch (err: any) {
    console.error('Error in GET /api/live/viewer/session:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
