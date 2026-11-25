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

export async function POST(req: NextRequest) {
  try {
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    const {
      roomId,
      durationSeconds: frontendSeconds,
    } = body;

    if (!roomId) {
      return NextResponse.json(
        { success: false, error: 'roomId is required' },
        { status: 400 }
      );
    }

    const authUser = await getAuthenticatedUser(req).catch(() => null);

    // 1. Check if session exists in DB
    const roomRows = await query(
      `SELECT lr.id, lr.room_number, lr.host_id, lr.title, lr.cover_url, lr.category, lr.status, lr.is_live, 
              lr.started_at, lr.ended_at, lr.viewer_count, lr.peak_viewer_count,
              u.nickname as host_nickname, u.poppo_id as host_poppo_id, u.avatar_url as host_avatar_url, u.wealth_level as host_wealth_level
       FROM popolive.live_rooms lr
       LEFT JOIN popolive.users u ON lr.host_id = u.id
       WHERE lr.room_number = $1 OR lr.id::text = $1
       LIMIT 1`,
      [roomId]
    );

    if (!roomRows || roomRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Live room session not found' },
        { status: 404 }
      );
    }

    const currentRoom = roomRows[0];

    // 2. Prevent duplicate end requests if already ended
    if (currentRoom.status === 'ended' && !currentRoom.is_live) {
      const dur = currentRoom.duration_seconds || 0;
      return NextResponse.json({
        success: true,
        alreadyEnded: true,
        message: 'Session has already been ended.',
        summary: {
          sessionId: currentRoom.id,
          roomNumber: currentRoom.room_number,
          title: currentRoom.title,
          category: currentRoom.category || 'Live',
          coverUrl: currentRoom.cover_url || '/avatars/default.png',
          status: 'ended',
          isLive: false,
          startedAt: currentRoom.started_at,
          endedAt: currentRoom.ended_at,
          durationSeconds: dur,
          durationFormatted: formatSeconds(dur),
          totalViewers: Number(currentRoom.viewer_count || 0),
          totalViewersFormatted: Number(currentRoom.viewer_count || 0).toLocaleString(),
          peakViewers: Number(currentRoom.peak_viewer_count || 0),
          peakViewersFormatted: Number(currentRoom.peak_viewer_count || 0).toLocaleString(),
          newFollowers: 0,
          newFollowersFormatted: '0',
          pointsReceived: 0,
          pointsReceivedFormatted: '0',
        },
      });
    }

    // 3. Compute accurate backend duration
    let durationSeconds = 0;
    const now = new Date();
    let startedAt = currentRoom.started_at ? new Date(currentRoom.started_at) : now;

    if (currentRoom.started_at) {
      durationSeconds = Math.max(1, Math.floor((now.getTime() - startedAt.getTime()) / 1000));
    } else if (typeof frontendSeconds === 'number' && frontendSeconds > 0) {
      durationSeconds = frontendSeconds;
      startedAt = new Date(now.getTime() - durationSeconds * 1000);
    }

    const totalViewers = Number(currentRoom.viewer_count || 0);
    const peakViewers = Number(currentRoom.peak_viewer_count || totalViewers);
    const newFollowers = 0;
    const pointsReceived = 0;

    // 4. Update session record in PostgreSQL
    await query(
      `UPDATE popolive.live_rooms
       SET status = 'ended',
           is_live = false,
           ended_at = CURRENT_TIMESTAMP,
           duration_seconds = $2,
           total_viewers = $3,
           peak_viewer_count = $4,
           new_followers = $5,
           points_received = $6,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [
        currentRoom.id,
        durationSeconds,
        totalViewers,
        peakViewers,
        newFollowers,
        pointsReceived,
      ]
    );

    // Audit log in live_broadcast_logs
    await query(
      `INSERT INTO popolive.live_broadcast_logs (
         room_id, host_id, event_type, details
       ) VALUES ($1, $2, 'ended', $3)`,
      [
        currentRoom.id,
        currentRoom.host_id || authUser?.id,
        JSON.stringify({
          durationSeconds,
          durationFormatted: formatSeconds(durationSeconds),
          endedAt: now.toISOString(),
          totalViewers,
          peakViewers,
          newFollowers,
          pointsReceived,
        }),
      ]
    ).catch(() => {});

    const summary = {
      sessionId: currentRoom.id,
      roomNumber: currentRoom.room_number || roomId,
      title: currentRoom.title || 'Live Stream',
      category: currentRoom.category || 'Live',
      coverUrl: currentRoom.cover_url || '/avatars/default.png',
      status: 'ended',
      isLive: false,
      startedAt: startedAt.toISOString(),
      endedAt: now.toISOString(),
      durationSeconds,
      durationFormatted: formatSeconds(durationSeconds),
      totalViewers,
      totalViewersFormatted: totalViewers.toLocaleString(),
      peakViewers,
      peakViewersFormatted: peakViewers.toLocaleString(),
      newFollowers,
      newFollowersFormatted: newFollowers.toLocaleString(),
      pointsReceived,
      pointsReceivedFormatted: pointsReceived.toLocaleString(),
      host: {
        id: authUser?.id || currentRoom.host_id,
        nickname: authUser?.nickname || currentRoom.host_nickname || 'Streamer',
        poppoId: authUser?.poppo_id || currentRoom.host_poppo_id || '',
        avatarUrl: authUser?.avatar_url || currentRoom.host_avatar_url || '/avatars/default.png',
        level: Number(authUser?.wealth_level || currentRoom.host_wealth_level || 1),
        wealthLevel: Number(authUser?.wealth_level || currentRoom.host_wealth_level || 1),
      },
    };

    return NextResponse.json({
      success: true,
      message: 'Live broadcast ended successfully.',
      summary,
      isDemo: false,
    });
  } catch (error: any) {
    console.error('Error in POST /api/live/end-screen/end:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to end live session' },
      { status: 500 }
    );
  }
}
