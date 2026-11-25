import { NextRequest, NextResponse } from 'next/server';
import { generateViewerRtcToken } from '@/lib/agora';
import { getAuthenticatedUser } from '@/lib/auth';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get('roomId');

    if (!roomId) {
      return NextResponse.json(
        { success: false, error: 'roomId parameter is required' },
        { status: 400 }
      );
    }

    const authUser = await getAuthenticatedUser(req).catch(() => null);
    const viewerUid = Math.floor(100000 + Math.random() * 899999);
    const agoraChannel = `channel_${roomId}`;
    const agoraTokenData = generateViewerRtcToken(agoraChannel, viewerUid);

    const roomSql = `
      SELECT lr.id, lr.room_number, lr.title, lr.cover_url, lr.viewer_count,
             lr.status, lr.is_live, lr.agora_channel_name, lr.started_at, lr.category,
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
        { success: false, error: 'Live room not found' },
        { status: 404 }
      );
    }

    const r = rows[0];
    const viewerCountNum = Number(r.viewer_count || 0);
    const roomData = {
      id: r.id,
      roomNumber: r.room_number || roomId,
      title: r.title || 'Live Stream',
      category: r.category || 'Live',
      coverUrl: r.cover_url || '/avatars/default.png',
      status: r.status || 'live',
      isLive: Boolean(r.is_live),
      viewerCount: viewerCountNum,
      viewerDisplay: viewerCountNum >= 1000 ? `${(viewerCountNum / 1000).toFixed(1)}K` : String(viewerCountNum),
      coinsEarned: 0,
      startedAt: r.started_at ? new Date(r.started_at).toISOString() : new Date().toISOString(),
    };

    const hostData = {
      id: r.host_user_id || '',
      nickname: r.host_nickname || 'Streamer',
      poppoId: r.host_poppo_id || '',
      avatarUrl: r.host_avatar_url || '/avatars/default.png',
      hostLevel: Number(r.host_wealth_level || 1),
      wealthLevel: Number(r.host_wealth_level || 1),
      isFollowing: false,
    };

    return NextResponse.json({
      success: true,
      roomId,
      isDemo: false,
      room: roomData,
      host: hostData,
      viewer: {
        id: authUser?.id || `web-viewer-${viewerUid}`,
        nickname: authUser?.nickname || `Web_Viewer_${String(viewerUid).slice(-4)}`,
        role: authUser?.role || 'viewer',
        uid: viewerUid,
      },
      agora: agoraTokenData,
      agoraToken: agoraTokenData.token,
      channelName: agoraChannel,
      appId: agoraTokenData.appId,
    });
  } catch (error: any) {
    console.error('Error in web watch session API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load web watch session' },
      { status: 500 }
    );
  }
}
