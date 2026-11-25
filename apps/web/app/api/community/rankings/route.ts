import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCountryFlag } from '@/lib/countries';

export const dynamic = 'force-dynamic';

export interface CommunityRankingEntry {
  rank: number;
  userId: string;
  poppoId?: string;
  hostNickname: string;
  avatarUrl: string;
  score: number;
  diamondsEarned?: number;
  coinsSpent?: number;
  popularityScore?: number;
  country: string;
  countryCode: string;
  countryFlag: string;
  level: number;
}

/**
 * GET /api/community/rankings
 * Authoritative SQL-derived rankings for creator community.
 * Categories: host, wealth, popularity, events
 * Periods: daily, weekly, monthly
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = (searchParams.get('category') || 'host').toLowerCase();
    const period = (searchParams.get('period') || searchParams.get('range') || 'daily').toLowerCase();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(searchParams.get('limit') || '20', 10) || 20));
    const offset = (page - 1) * limit;

    let intervalString = '24 hours';
    if (period === 'weekly' || period === 'week' || period === '7d') {
      intervalString = '7 days';
    } else if (period === 'monthly' || period === 'month' || period === '30d') {
      intervalString = '30 days';
    }

    let rows: any[] = [];
    let totalCount = 0;

    if (category === 'wealth') {
      const countRes = await query<any>(
        `SELECT COUNT(DISTINCT u.id) as total FROM popolive.users u WHERE u.status = 'active'`
      );
      totalCount = parseInt(countRes[0]?.total || '0', 10);

      rows = await query<any>(
        `SELECT u.id, u.poppo_id, u.nickname, u.avatar_url, u.country, u.country_code, u.wealth_level as level,
                COALESCE(SUM(ct.coin_amount), w.total_spent_coins, 0) as score_value
         FROM popolive.users u
         LEFT JOIN popolive.user_wallets w ON u.id::text = w.user_id OR u.poppo_id = w.user_id
         LEFT JOIN popolive.coin_transactions ct 
                ON (ct.user_id = u.id::text OR ct.user_id = u.poppo_id)
               AND ct.direction = 'debit'
               AND ct.created_at >= NOW() - INTERVAL '${intervalString}'
         WHERE u.status = 'active'
         GROUP BY u.id, u.poppo_id, u.nickname, u.avatar_url, u.country, u.country_code, u.wealth_level, w.total_spent_coins
         ORDER BY score_value DESC, u.nickname ASC
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
    } else if (category === 'popularity') {
      const countRes = await query<any>(
        `SELECT COUNT(DISTINCT u.id) as total FROM popolive.users u WHERE u.status = 'active'`
      );
      totalCount = parseInt(countRes[0]?.total || '0', 10);

      rows = await query<any>(
        `SELECT u.id, u.poppo_id, u.nickname, u.avatar_url, u.country, u.country_code, u.host_level as level,
                COALESCE(
                  (SELECT SUM(viewer_count) FROM popolive.live_rooms WHERE host_id = u.id),
                  (SELECT COUNT(*) FROM popolive.user_follows WHERE following_id = u.id) * 15,
                  0
                ) as score_value
         FROM popolive.users u
         WHERE u.status = 'active'
         ORDER BY score_value DESC, u.nickname ASC
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
    } else if (category === 'events') {
      // Event rankings from active events
      const eventsRes = await query<any>(
        `SELECT ep.user_id as id, ep.score as score_value, ep.rank, u.poppo_id, u.nickname, u.avatar_url, u.country, u.country_code, u.host_level as level
         FROM popolive.event_participants ep
         JOIN popolive.users u ON ep.user_id = u.id
         JOIN popolive.events ev ON ep.event_id = ev.id
         WHERE ev.status IN ('active', 'upcoming')
         ORDER BY ep.score DESC, ep.rank ASC
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      rows = eventsRes;
      const countRes = await query<any>(
        `SELECT COUNT(*) as total
         FROM popolive.event_participants ep
         JOIN popolive.events ev ON ep.event_id = ev.id
         WHERE ev.status IN ('active', 'upcoming')`
      );
      totalCount = parseInt(countRes[0]?.total || '0', 10);
    } else {
      // Default: 'host' ranking
      const countRes = await query<any>(
        `SELECT COUNT(DISTINCT u.id) as total FROM popolive.users u WHERE u.status = 'active'`
      );
      totalCount = parseInt(countRes[0]?.total || '0', 10);

      rows = await query<any>(
        `SELECT u.id, u.poppo_id, u.nickname, u.avatar_url, u.country, u.country_code, u.host_level as level,
                COALESCE(SUM(pt.points_amount), w.total_received_points, 0) as score_value
         FROM popolive.users u
         LEFT JOIN popolive.user_wallets w ON u.id::text = w.user_id OR u.poppo_id = w.user_id
         LEFT JOIN popolive.points_transactions pt 
                ON (pt.host_user_id = u.id::text OR pt.host_user_id = u.poppo_id)
               AND pt.direction = 'credit'
               AND pt.created_at >= NOW() - INTERVAL '${intervalString}'
         WHERE u.status = 'active'
         GROUP BY u.id, u.poppo_id, u.nickname, u.avatar_url, u.country, u.country_code, u.host_level, w.total_received_points
         ORDER BY score_value DESC, u.nickname ASC
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
    }

    const rankings: CommunityRankingEntry[] = rows.map((r, idx) => {
      const code = r.country_code || (r.country && r.country.toLowerCase() === 'pakistan' ? 'PK' : 'US');
      let flag = '🇵🇰';
      try {
        flag = getCountryFlag(code);
      } catch (_) {
        flag = code === 'PK' ? '🇵🇰' : '🌐';
      }

      const scoreNum = Number(r.score_value || 0);

      return {
        rank: offset + idx + 1,
        userId: r.id,
        poppoId: r.poppo_id,
        hostNickname: r.nickname || `Host ${String(r.id).substring(0, 6)}`,
        avatarUrl: r.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        score: scoreNum,
        diamondsEarned: category === 'host' ? scoreNum : undefined,
        coinsSpent: category === 'wealth' ? scoreNum : undefined,
        popularityScore: category === 'popularity' ? scoreNum : undefined,
        country: r.country || 'Pakistan',
        countryCode: code,
        countryFlag: flag,
        level: Number(r.level || 1),
      };
    });

    const podium = rankings.length >= 3 ? {
      first: rankings[0],
      second: rankings[1],
      third: rankings[2],
    } : null;

    return NextResponse.json({
      success: true,
      category,
      period,
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit) || 1,
      rankings,
      podium,
    });
  } catch (err: any) {
    console.error('GET /api/community/rankings error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve rankings.' },
      { status: err.status || 500 }
    );
  }
}
