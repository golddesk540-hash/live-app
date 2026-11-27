import { NextRequest, NextResponse } from 'next/server';
import { getLiveRoomChatHistory } from '@/lib/liveChatService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get('roomId') || searchParams.get('room_id') || '';
    const after = searchParams.get('after') || undefined;
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50', 10), 1), 100);

    if (!roomId) {
      return NextResponse.json({
        success: true,
        roomId: '',
        roomNumber: '',
        isDemo: false,
        messages: [],
        totalCount: 0,
        timestamp: new Date().toISOString(),
      });
    }

    const history = await getLiveRoomChatHistory({
      roomIdOrNumber: roomId,
      after,
      limit,
    });

    return NextResponse.json({
      success: true,
      roomId: history.roomId,
      roomNumber: history.roomNumber,
      isDemo: false,
      messages: history.messages,
      totalCount: history.totalCount,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    if (err.status && err.code) {
      // If room is not found, return empty message history instead of synthetic fake demo chat
      if (err.code === 'ROOM_NOT_FOUND') {
        return NextResponse.json({
          success: true,
          roomId: req.nextUrl.searchParams.get('roomId') || '',
          roomNumber: '',
          isDemo: false,
          messages: [],
          totalCount: 0,
          timestamp: new Date().toISOString(),
        });
      }
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error('Error in GET /api/live/chat/messages:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve live chat messages.', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
