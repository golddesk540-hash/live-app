import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { isPk4HostFeatureEnabled } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ battleId: string }>;
}

/**
 * GET /api/pk/4host/[battleId]/result
 * Returns the public stored PostgreSQL result, 4-lane rankings, winner, and winner boost.
 */
export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    if (!isPk4HostFeatureEnabled()) {
      return NextResponse.json(
        { success: false, error: '4-Host PK feature is currently disabled.', code: 'PK_4HOST_DISABLED' },
        { status: 403 }
      );
    }

    const { battleId } = await params;
    const rows = await query(
      `SELECT r.*, b.boost_title, b.boost_description, b.multiplier_percentage, b.duration_minutes, b.expires_at AS boost_expires_at, b.status AS boost_status
       FROM popolive.pk_battle_results r
       LEFT JOIN popolive.pk_winner_boosts b ON r.winner_boost_id = b.id
       WHERE r.battle_id = $1
       LIMIT 1;`,
      [battleId]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Final battle result is not yet available.', code: 'RESULT_NOT_FOUND' },
        { status: 404 }
      );
    }

    const r = rows[0];
    return NextResponse.json({
      success: true,
      result: {
        battleId: r.battle_id,
        battleType: r.battle_type,
        resultType: r.result_type,
        winnerHostId: r.winner_host_id || null,
        winnerSlot: r.winner_slot || null,
        winnerNickname: r.winner_nickname || null,
        winnerAvatar: r.winner_avatar || null,
        winnerScore: r.winner_score !== null ? parseInt(String(r.winner_score), 10) : null,
        rankings: Array.isArray(r.rankings) ? r.rankings : [],
        durationSeconds: parseInt(String(r.duration_seconds || 300), 10),
        endedAt: new Date(r.ended_at).toISOString(),
        winnerBoost: r.winner_boost_id
          ? {
              id: r.winner_boost_id,
              title: r.boost_title,
              description: r.boost_description,
              multiplierPercentage: r.multiplier_percentage,
              durationMinutes: r.duration_minutes,
              status: r.boost_status,
              expiresAt: r.boost_expires_at ? new Date(r.boost_expires_at).toISOString() : null,
            }
          : null,
      },
    });
  } catch (err: any) {
    console.error('GET /api/pk/4host/[battleId]/result error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to load 4-host PK result.' },
      { status: 500 }
    );
  }
}
