import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export interface PartyRoomDto {
  id: string;
  roomNumber: string;
  title: string;
  collageUrl: string;
  currentMembers: number;
  maxMembers: number;
  seatCountFormatted: string;
  isLive: boolean;
  status: string;
  category: string;
  country: string;
  countryCode: string;
  flagEmoji: string;
  hostNickname: string;
  hostAvatar?: string;
  tags?: string[];
  displayOrder?: number;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const countryCode = searchParams.get('country')?.trim().toUpperCase();
    const search = searchParams.get('q')?.trim();
    const category = searchParams.get('category')?.trim().toLowerCase();

    let whereConditions = ['is_live = true'];
    let params: any[] = [];

    if (countryCode && countryCode !== 'ALL') {
      params.push(countryCode);
      whereConditions.push(`country_code = $${params.length}`);
    }

    if (category) {
      params.push(`%${category}%`);
      whereConditions.push(`LOWER(category) LIKE $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      whereConditions.push(`(title ILIKE $${params.length} OR host_nickname ILIKE $${params.length} OR room_number ILIKE $${params.length})`);
    }

    const whereClause = whereConditions.join(' AND ');
    const sql = `
      SELECT 
        id,
        room_number,
        title,
        collage_url,
        current_members,
        max_members,
        is_live,
        status,
        category,
        country,
        country_code,
        flag_emoji,
        host_nickname,
        host_avatar,
        tags,
        display_order
      FROM popolive.party_rooms
      WHERE ${whereClause}
      ORDER BY display_order ASC, created_at DESC
    `;

    const rows = await query<any>(sql, params);
    const rooms: PartyRoomDto[] = (rows || []).map((r) => ({
      id: r.id,
      roomNumber: r.room_number,
      title: r.title,
      collageUrl: r.collage_url,
      currentMembers: Number(r.current_members),
      maxMembers: Number(r.max_members || 9),
      seatCountFormatted: `${r.current_members} / ${r.max_members || 9}`,
      isLive: Boolean(r.is_live),
      status: r.status,
      category: r.category,
      country: r.country,
      countryCode: r.country_code,
      flagEmoji: r.flag_emoji,
      hostNickname: r.host_nickname,
      hostAvatar: r.host_avatar,
      tags: r.tags || [],
      displayOrder: Number(r.display_order),
    }));

    return NextResponse.json({
      success: true,
      rooms,
      total: rooms.length,
      tab: 'party',
      source: 'database',
    });
  } catch (error: any) {
    console.error('Error fetching party rooms:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch party rooms',
        rooms: [],
        total: 0,
      },
      { status: 500 }
    );
  }
}
