import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import {
  getAdminLuckyGifts,
  createLuckyGiftConfig,
  OddsValidationError,
} from '@/lib/luckyGifts/luckyGiftService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/gifts/lucky
 * Lists all Lucky Gift configurations with authoritative odds tiers for administrative audit.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const configs = await getAdminLuckyGifts();

    return NextResponse.json({
      success: true,
      configs,
      count: configs.length,
    });
  } catch (err: any) {
    console.error('GET /api/admin/gifts/lucky error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve admin lucky gift configurations.' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/gifts/lucky
 * Creates or configures a lucky gift with authoritative server-side odds.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const body = await req.json().catch(() => ({}));

    if (!body.giftId || !body.coinPrice || !body.oddsTiers) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: giftId, coinPrice, and oddsTiers are required.',
          code: 'MISSING_FIELDS',
        },
        { status: 400 }
      );
    }

    const config = await createLuckyGiftConfig(
      {
        giftId: body.giftId,
        luckyType: body.luckyType,
        coinPrice: parseInt(String(body.coinPrice), 10),
        prizePoolId: body.prizePoolId,
        minReturnMultiplier: body.minReturnMultiplier !== undefined ? parseFloat(body.minReturnMultiplier) : 0.00,
        maxReturnMultiplier: parseFloat(body.maxReturnMultiplier || 500),
        maxReturnCoins: parseInt(String(body.maxReturnCoins || 250000), 10),
        hostPointsSharePercent: body.hostPointsSharePercent !== undefined ? parseFloat(body.hostPointsSharePercent) : 70.00,
        description: body.description,
        bannerUrl: body.bannerUrl,
        iconUrl: body.iconUrl,
        oddsTiers: body.oddsTiers,
      },
      auth.actor.user?.id || 'admin'
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Lucky gift configuration created successfully with validated odds distribution.',
        config,
      },
      { status: 201 }
    );
  } catch (err: any) {
    if (err instanceof OddsValidationError) {
      return NextResponse.json(
        {
          success: false,
          error: err.message,
          code: err.code,
        },
        { status: 422 }
      );
    }

    console.error('POST /api/admin/gifts/lucky error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to create lucky gift configuration.' },
      { status: 500 }
    );
  }
}
