import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import {
  getLuckyGiftConfigById,
  updateLuckyGiftOdds,
  OddsValidationError,
} from '@/lib/luckyGifts/luckyGiftService';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ configId: string }>;
}

/**
 * GET /api/admin/gifts/lucky/[configId]
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const { configId } = await params;
    const config = await getLuckyGiftConfigById(configId);

    if (!config) {
      return NextResponse.json(
        { success: false, error: 'Lucky gift configuration not found.', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, config });
  } catch (err: any) {
    console.error('GET /api/admin/gifts/lucky/[configId] error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve lucky gift configuration.' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/gifts/lucky/[configId]
 * Updates odds tiers, maximum returns, or active status.
 */
export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const { configId } = await params;
    const body = await req.json().catch(() => ({}));

    if (!body.oddsTiers || !Array.isArray(body.oddsTiers)) {
      return NextResponse.json(
        {
          success: false,
          error: 'oddsTiers array is required to update lucky gift odds configuration.',
          code: 'MISSING_ODDS_TIERS',
        },
        { status: 400 }
      );
    }

    const updated = await updateLuckyGiftOdds(
      configId,
      {
        maxReturnMultiplier:
          body.maxReturnMultiplier !== undefined ? parseFloat(body.maxReturnMultiplier) : undefined,
        maxReturnCoins:
          body.maxReturnCoins !== undefined ? parseInt(String(body.maxReturnCoins), 10) : undefined,
        prizePoolId: body.prizePoolId !== undefined ? body.prizePoolId : undefined,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
        oddsTiers: body.oddsTiers,
        changeReason: body.changeReason || 'Administrative odds adjustment',
      },
      auth.actor.user?.id || 'admin'
    );

    return NextResponse.json({
      success: true,
      message: 'Lucky gift odds and configuration updated successfully.',
      config: updated,
    });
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

    console.error('PUT /api/admin/gifts/lucky/[configId] error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to update lucky gift odds.' },
      { status: 500 }
    );
  }
}
