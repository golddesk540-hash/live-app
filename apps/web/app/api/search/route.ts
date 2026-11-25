import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCountryFlag } from '@/lib/countries';

export const dynamic = 'force-dynamic';

export interface SearchUserResult {
  id: string;
  poppoId: string;
  nickname: string;
  avatarUrl: string;
  hostLevel: number;
  wealthLevel: number;
  isLive: boolean;
  liveRoomId?: string | null;
  followersCount?: number;
  profileUrl: string;
}

export interface SearchRoomResult {
  id: string;
  roomId: string;
  roomNumber: string;
  title: string;
  coverUrl: string;
  category: string;
  isLive: boolean;
  isPk: boolean;
  viewerCount: number;
  viewersFormatted: string;
  country: string;
  countryCode: string;
  flagEmoji: string;
  host: {
    nickname: string;
    avatarUrl: string;
    poppoId: string;
  };
}

export interface SearchPartyResult {
  id: string;
  roomNumber: string;
  title: string;
  collageUrl: string;
  currentMembers: number;
  maxMembers: number;
  seatCountFormatted: string;
  category: string;
  isLive: boolean;
  hostNickname: string;
}

function formatViewers(count: number): string {
  if (count >= 1000000) return (count / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (count >= 1000) return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return count.toString();
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawQ = searchParams.get('q')?.trim() || '';
    const typeFilter = searchParams.get('type')?.toLowerCase() || 'all';
    const limit = Math.min(30, Math.max(1, parseInt(searchParams.get('limit') || '15', 10)));

    if (!rawQ) {
      return NextResponse.json({
        success: true,
        query: '',
        counts: { users: 0, rooms: 0, party: 0, total: 0 },
        results: { users: [], rooms: [], party: [] },
      });
    }

    const searchPattern = `%${rawQ}%`;

    let matchedUsers: SearchUserResult[] = [];
    let matchedRooms: SearchRoomResult[] = [];
    let matchedParty: SearchPartyResult[] = [];

    // 1. Search Users
      if (typeFilter === 'all' || typeFilter === 'users') {
        const usersSql = `
          SELECT 
            u.id,
            u.poppo_id,
            u.nickname,
            COALESCE(u.avatar_url, '/avatars/default.png') AS avatar_url,
            COALESCE(u.host_level, 1) AS host_level,
            COALESCE(u.wealth_level, 1) AS wealth_level,
            lr.id AS live_room_id,
            lr.room_number AS live_room_number,
            (SELECT COUNT(*)::int FROM popolive.user_follows uf WHERE uf.following_id = u.id) AS followers_count
          FROM popolive.users u
          LEFT JOIN popolive.live_rooms lr ON lr.host_id = u.id AND lr.is_live = true AND lr.status = 'live'
          WHERE (u.nickname ILIKE $1 OR u.poppo_id ILIKE $1)
          ORDER BY u.host_level DESC
          LIMIT $2
        `;
        const userRows = await query<any>(usersSql, [searchPattern, limit]);
        matchedUsers = (userRows || []).map((u) => ({
          id: u.id,
          poppoId: u.poppo_id,
          nickname: u.nickname,
          avatarUrl: u.avatar_url,
          hostLevel: Number(u.host_level || 1),
          wealthLevel: Number(u.wealth_level || 1),
          isLive: Boolean(u.live_room_id),
          liveRoomId: u.live_room_number || u.live_room_id || null,
          followersCount: Number(u.followers_count || 0),
          profileUrl: `/user/${u.poppo_id || u.id}`,
        }));
      }

      // 2. Search Live Rooms
      if (typeFilter === 'all' || typeFilter === 'rooms') {
        const roomsSql = `
          SELECT 
            lr.id,
            lr.room_number,
            lr.title,
            COALESCE(lr.cover_url, '/avatars/default.png') AS cover_url,
            lr.category,
            lr.is_live,
            lr.is_pk,
            lr.viewer_count,
            lr.country,
            lr.country_code,
            u.nickname AS host_nickname,
            COALESCE(u.avatar_url, '/avatars/default.png') AS host_avatar,
            u.poppo_id AS host_poppo_id
          FROM popolive.live_rooms lr
          JOIN popolive.users u ON lr.host_id = u.id
          WHERE (lr.title ILIKE $1 OR u.nickname ILIKE $1 OR u.poppo_id ILIKE $1)
            AND lr.is_live = true
            AND lr.status = 'live'
          ORDER BY lr.viewer_count DESC
          LIMIT $2
        `;
        const roomRows = await query<any>(roomsSql, [searchPattern, limit]);
        matchedRooms = (roomRows || []).map((r) => ({
          id: r.id,
          roomId: r.room_number || r.id,
          roomNumber: r.room_number,
          title: r.title,
          coverUrl: r.cover_url,
          category: r.category || 'live',
          isLive: Boolean(r.is_live),
          isPk: Boolean(r.is_pk),
          viewerCount: Number(r.viewer_count || 0),
          viewersFormatted: formatViewers(Number(r.viewer_count || 0)),
          country: r.country || 'Popular',
          countryCode: r.country_code || 'ALL',
          flagEmoji: getCountryFlag(r.country_code || 'ALL'),
          host: {
            nickname: r.host_nickname,
            avatarUrl: r.host_avatar,
            poppoId: r.host_poppo_id,
          },
        }));
      }

      // 3. Search Party Rooms
      if (typeFilter === 'all' || typeFilter === 'party') {
        const partySql = `
          SELECT 
            id,
            room_number,
            title,
            collage_url,
            current_members,
            max_members,
            category,
            is_live,
            host_nickname
          FROM popolive.party_rooms
          WHERE (title ILIKE $1 OR host_nickname ILIKE $1 OR room_number ILIKE $1)
            AND is_live = true
          ORDER BY current_members DESC
          LIMIT $2
        `;
        const partyRows = await query<any>(partySql, [searchPattern, limit]);
        matchedParty = (partyRows || []).map((p) => ({
          id: p.id,
          roomNumber: p.room_number,
          title: p.title,
          collageUrl: p.collage_url,
          currentMembers: Number(p.current_members),
          maxMembers: Number(p.max_members || 9),
          seatCountFormatted: `${p.current_members} / ${p.max_members || 9}`,
          category: p.category || 'Party',
          isLive: Boolean(p.is_live),
          hostNickname: p.host_nickname,
        }));
      }

      const totalCount = matchedUsers.length + matchedRooms.length + matchedParty.length;

      return NextResponse.json({
        success: true,
        query: rawQ,
        counts: {
          users: matchedUsers.length,
          rooms: matchedRooms.length,
          party: matchedParty.length,
          total: totalCount,
        },
        results: {
          users: matchedUsers,
          rooms: matchedRooms,
          party: matchedParty,
        },
        source: 'database',
      });
  } catch (err: any) {
    console.error('Search API fatal error:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to execute search',
        counts: { users: 0, rooms: 0, party: 0, total: 0 },
        results: { users: [], rooms: [], party: [] },
      },
      { status: 500 }
    );
  }
}
