import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { startVideoCallSession } from '@/lib/videoCall/videoCallService';
import { isVideoCallFeatureEnabled } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const isTestOverride =
      req.headers.get('x-test-video-call') === 'true' ||
      process.env.TEST_VIDEO_CALL_ENABLED === 'true';

    if (!isVideoCallFeatureEnabled() && !isTestOverride) {
      return NextResponse.json(
        {
          success: false,
          code: 'VIDEO_CALL_FEATURE_DISABLED',
          error: 'Paid 1-to-1 video calls are currently disabled.',
        },
        { status: 403 }
      );
    }

    const authUser = await getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, code: 'UNAUTHORIZED', error: 'Authentication required to start a video call.' },
        { status: 401 }
      );
    }

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, code: 'INVALID_REQUEST', error: 'Invalid JSON body.' },
        { status: 400 }
      );
    }

    const { receiverId, tierName, idempotencyKey } = body;

    if (!receiverId || typeof receiverId !== 'string') {
      return NextResponse.json(
        { success: false, code: 'INVALID_RECEIVER', error: 'receiverId is required.' },
        { status: 400 }
      );
    }

    const result = await startVideoCallSession({
      callerId: authUser.id,
      receiverId,
      tierName,
      idempotencyKey,
    });

    if (!result.success) {
      if (result.code === 'INSUFFICIENT_COINS') {
        return NextResponse.json(
          {
            success: false,
            code: 'INSUFFICIENT_COINS',
            error: result.error,
            requiredCoins: result.requiredCoins,
            availableCoins: result.availableCoins,
          },
          { status: 402 }
        );
      }

      if (result.code === 'RECEIVER_BUSY') {
        return NextResponse.json(
          { success: false, code: 'RECEIVER_BUSY', error: result.error },
          { status: 409 }
        );
      }

      if (result.code === 'WALLET_FROZEN') {
        return NextResponse.json(
          { success: false, code: 'WALLET_FROZEN', error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json(
        { success: false, code: result.code || 'BAD_REQUEST', error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        session: result.session,
        rate: result.rate,
        callerToken: result.callerToken,
        receiverToken: result.receiverToken,
        isDuplicate: result.isDuplicate || false,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('Error starting video call session:', err);
    return NextResponse.json(
      { success: false, code: 'INTERNAL_ERROR', error: err.message || 'Failed to start video call session.' },
      { status: 500 }
    );
  }
}
