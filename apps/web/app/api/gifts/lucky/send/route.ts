import { NextRequest, NextResponse } from 'next/server';
import { isLuckyGiftsFeatureEnabled } from '@/lib/featureFlags';
import { resolveWalletActor } from '@/lib/walletAuth';
import {
  executeLuckyGiftRoll,
  OddsValidationError,
} from '@/lib/luckyGifts/luckyGiftService';

export const dynamic = 'force-dynamic';

/**
 * POST /api/gifts/lucky/send
 * Real-Time Lucky Gift Send & Server-Side Random Roll Execution.
 *
 * Requirements:
 *  - Authenticated session: sender derived strictly from verified auth token.
 *  - Authoritative PostgreSQL price, odds, and prize pool retrieval.
 *  - CSPRNG random roll generated exclusively on server.
 *  - Transaction-safe atomic wallet debit and reward credit.
 *  - Idempotency protection against double-spends and repeated requests.
 *  - Never trusts client-supplied prices, odds, or outcomes.
 */
export async function POST(req: NextRequest) {
  try {
    // 1. Verify feature flag
    if (!isLuckyGiftsFeatureEnabled()) {
      return NextResponse.json(
        {
          success: false,
          error: 'Lucky gifts feature is currently unavailable.',
          code: 'FEATURE_DISABLED',
        },
        { status: 403 }
      );
    }

    // 2. Authenticate session
    const actor = await resolveWalletActor(req);
    if (!actor.user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized: You must be logged in to send lucky gifts.',
          code: 'UNAUTHENTICATED',
        },
        { status: 401 }
      );
    }

    // 3. Parse input
    const body = await req.json().catch(() => ({}));
    const giftId = body.giftId;
    const recipientId = body.recipientId || body.receiverId || body.hostUserId;
    const liveRoomId = body.liveRoomId || body.roomId || null;
    const idempotencyKey =
      body.idempotencyKey || req.headers.get('x-idempotency-key') || null;

    if (!giftId || !recipientId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required parameters: giftId and recipientId are required.',
          code: 'MISSING_PARAMETERS',
        },
        { status: 400 }
      );
    }

    // 4. Execute server-side roll in atomic transaction
    // Strictly pass actor.user.id as senderId (ignore body.senderId)
    const rollResult = await executeLuckyGiftRoll({
      senderId: actor.user.id,
      giftId,
      recipientId,
      liveRoomId,
      idempotencyKey,
    });

    return NextResponse.json({
      success: true,
      roll: {
        rollId: rollResult.rollId,
        giftId: rollResult.giftId,
        giftName: rollResult.giftName,
        recipientId: rollResult.recipientId,
        liveRoomId: rollResult.liveRoomId,
        coinSpend: rollResult.coinSpend,
        multiplier: rollResult.multiplier,
        rewardCoins: rollResult.rewardCoins,
        isWin: rollResult.isWin,
        isJackpot: rollResult.isJackpot,
        displayLabel: rollResult.displayLabel,
        senderNewBalance: rollResult.senderNewBalance,
        hostPointsEarned: rollResult.hostPointsEarned,
        hostSharePercentage: rollResult.hostSharePercentage,
        netSpendCoins: rollResult.netSpendCoins,
        platformCoinsEarned: rollResult.platformCoinsEarned,
        createdAt: rollResult.createdAt,
        isDuplicate: rollResult.isDuplicate,
      },
    });
  } catch (err: any) {
    if (err.code === 'FINANCE_RULE_MISSING') {
      return NextResponse.json(
        {
          success: false,
          error: err.message,
          code: 'FINANCE_RULE_MISSING',
        },
        { status: 500 }
      );
    }

    if (err instanceof OddsValidationError) {
      const statusMap: Record<string, number> = {
        INSUFFICIENT_COINS: 402,
        LUCKY_GIFT_NOT_FOUND: 404,
        LUCKY_GIFT_PAUSED: 400,
        LUCKY_GIFTS_PAUSED: 403,
        SELF_SEND_FORBIDDEN: 400,
        INVALID_RECIPIENT: 400,
        INVALID_PARAMETERS: 400,
        WALLET_NOT_FOUND: 404,
        WALLET_FROZEN: 403,
      };
      const status = statusMap[err.code] || 400;

      return NextResponse.json(
        {
          success: false,
          error: err.message,
          code: err.code,
        },
        { status }
      );
    }

    console.error('POST /api/gifts/lucky/send unexpected error:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process lucky gift send.',
        code: 'LUCKY_ROLL_FAILED',
      },
      { status: 500 }
    );
  }
}
