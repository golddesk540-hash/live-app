import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import { getPrizePools, createPrizePool } from '@/lib/luckyGifts/luckyGiftService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/gifts/lucky/pools
 * Lists all Lucky Gift Prize Pools.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const pools = await getPrizePools();

    return NextResponse.json({
      success: true,
      pools,
      count: pools.length,
    });
  } catch (err: any) {
    console.error('GET /api/admin/gifts/lucky/pools error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve prize pools.' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/gifts/lucky/pools
 * Creates or updates a Prize Pool.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const body = await req.json().catch(() => ({}));

    if (!body.poolName || !body.totalReserveCoins || !body.maxPayoutPerDrop) {
      return NextResponse.json(
        {
          success: false,
          error: 'poolName, totalReserveCoins, and maxPayoutPerDrop are required.',
          code: 'MISSING_FIELDS',
        },
        { status: 400 }
      );
    }

    const pool = await createPrizePool({
      poolName: body.poolName,
      poolType: body.poolType,
      totalReserveCoins: parseInt(String(body.totalReserveCoins), 10),
      maxPayoutPerDrop: parseInt(String(body.maxPayoutPerDrop), 10),
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Prize pool saved successfully.',
        pool,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('POST /api/admin/gifts/lucky/pools error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to save prize pool.' },
      { status: 500 }
    );
  }
}
