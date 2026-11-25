import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    const roomId = params.roomId;
    const rows = await query(
      `SELECT id, room_number, title, collage_url, current_members, max_members, max_seats, is_live, status, category, category_id, room_type, is_private, host_nickname, host_avatar, created_at
       FROM popolive.party_rooms
       WHERE room_number = $1 OR id::text = $1
       LIMIT 1`,
      [roomId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Party room not found.' },
        { status: 404 }
      );
    }

    const room = rows[0];

    return NextResponse.json({
      success: true,
      room: {
        id: room.id,
        roomNumber: room.room_number,
        title: room.title,
        category: room.category,
        categoryId: room.category_id || 'chill_chat',
        roomType: room.room_type || 'public',
        isPrivate: room.is_private || false,
        hostNickname: room.host_nickname,
        hostAvatar: room.host_avatar,
        maxSeats: room.max_seats || 9,
        currentMembers: room.current_members || 1,
        status: room.status || 'live',
        createdAt: room.created_at,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve party room' },
      { status: 500 }
    );
  }
}
