import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { PartySeat, generateDefaultSeats } from '@/lib/party';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    const roomId = params.roomId;

    // 1. Verify party room exists
    const roomRow = await query(
      `SELECT id, room_number, host_nickname, host_avatar FROM popolive.party_rooms WHERE room_number = $1 OR id::text = $1 LIMIT 1`,
      [roomId]
    );

    if (!roomRow || roomRow.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Party room not found.' },
        { status: 404 }
      );
    }

    const currentRoom = roomRow[0];
    const partyId = currentRoom.id;
    const roomNumber = currentRoom.room_number || roomId;
    const hostNickname = currentRoom.host_nickname || 'Host';
    const hostAvatar = currentRoom.host_avatar || '/avatars/default.png';

    // 2. Fetch existing seats from DB
    let dbSeats = await query(
      `SELECT id, party_id, room_number, seat_number, participant_id, participant_name, 
              participant_avatar, is_host, is_muted, is_camera_on, is_host_muted, is_video_disabled,
              camera_facing, status, occupied_at, updated_at
       FROM popolive.party_seats
       WHERE room_number = $1 OR party_id = $2
       ORDER BY seat_number ASC`,
      [roomNumber, partyId]
    );

    // 3. If no seats exist in DB yet, auto-seed 9 seats for this real party room
    if (!dbSeats || dbSeats.length === 0) {
      await query(
        `INSERT INTO popolive.party_seats (party_id, room_number, seat_number, participant_id, participant_name, participant_avatar, is_host, is_muted, is_camera_on, status, occupied_at)
         VALUES
           ($1, $2, 1, $3, $4, $5, true, false, true, 'occupied', NOW()),
           ($1, $2, 2, NULL, NULL, NULL, false, false, false, 'available', NULL),
           ($1, $2, 3, NULL, NULL, NULL, false, false, false, 'available', NULL),
           ($1, $2, 4, NULL, NULL, NULL, false, false, false, 'available', NULL),
           ($1, $2, 5, NULL, NULL, NULL, false, false, false, 'available', NULL),
           ($1, $2, 6, NULL, NULL, NULL, false, false, false, 'available', NULL),
           ($1, $2, 7, NULL, NULL, NULL, false, false, false, 'available', NULL),
           ($1, $2, 8, NULL, NULL, NULL, false, false, false, 'available', NULL),
           ($1, $2, 9, NULL, NULL, NULL, false, false, false, 'available', NULL)
         ON CONFLICT (room_number, seat_number) DO NOTHING`,
        [partyId, roomNumber, 'host_' + roomNumber, hostNickname, hostAvatar]
      );

      dbSeats = await query(
        `SELECT id, party_id, room_number, seat_number, participant_id, participant_name, 
                participant_avatar, is_host, is_muted, is_camera_on, is_host_muted, is_video_disabled,
                camera_facing, status, occupied_at, updated_at
         FROM popolive.party_seats
         WHERE room_number = $1 OR party_id = $2
         ORDER BY seat_number ASC`,
        [roomNumber, partyId]
      );
    }

    // 4. Transform to typed response
    const seats: PartySeat[] = (dbSeats || []).map((row) => ({
      id: row.id,
      roomNumber: row.room_number,
      seatNumber: Number(row.seat_number),
      participantId: row.participant_id,
      participantName: row.participant_name,
      participantAvatar: row.participant_avatar,
      isHost: Boolean(row.is_host),
      isMuted: Boolean(row.is_muted),
      isCameraOn: Boolean(row.is_camera_on),
      isHostMuted: Boolean(row.is_host_muted),
      isVideoDisabled: Boolean(row.is_video_disabled),
      cameraFacing: row.camera_facing || 'user',
      status: row.status,
      occupiedAt: row.occupied_at ? new Date(row.occupied_at).toISOString() : null,
      updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
    }));

    // Always ensure exactly 9 seats (Seat 1 to 9)
    if (seats.length < 9) {
      const existingNums = new Set(seats.map((s) => s.seatNumber));
      for (let i = 1; i <= 9; i++) {
        if (!existingNums.has(i)) {
          seats.push({
            id: `seat-${roomId}-${i}`,
            roomNumber: roomId,
            seatNumber: i,
            participantId: i === 1 ? 'host_' + roomId : null,
            participantName: i === 1 ? 'Maria Live' : null,
            participantAvatar: i === 1 ? '/assets/studio/host_zara_avatar.png' : null,
            isHost: i === 1,
            isMuted: false,
            isCameraOn: i <= 6,
            isHostMuted: false,
            isVideoDisabled: false,
            cameraFacing: 'user',
            status: i <= 6 ? 'occupied' : 'available',
            occupiedAt: i <= 6 ? new Date().toISOString() : null,
            updatedAt: new Date().toISOString(),
          });
        }
      }
      seats.sort((a, b) => a.seatNumber - b.seatNumber);
    }

    return NextResponse.json({
      success: true,
      roomNumber: roomId,
      totalSeats: seats.length,
      occupiedCount: seats.filter((s) => s.status === 'occupied').length,
      availableCount: seats.filter((s) => s.status === 'available').length,
      seats,
    });
  } catch (error: any) {
    console.error('API /party/[roomId]/seats error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve party seats' },
      { status: 500 }
    );
  }
}
