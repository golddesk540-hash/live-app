import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { endVideoCallSession } from '@/lib/videoCall/videoCallService';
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
        { success: false, code: 'UNAUTHORIZED', error: 'Authentication required to end call.' },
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

    const { sessionId, reason, clientDurationSeconds } = body;
    if (!sessionId) {
      return NextResponse.json(
        { success: false, code: 'INVALID_SESSION', error: 'sessionId is required.' },
        { status: 400 }
      );
    }

    const result = await endVideoCallSession({
      sessionId,
      userId: authUser.id,
      reason,
      clientDurationSeconds,
    });

    if (!result.success) {
      const status =
        result.code === 'UNAUTHORIZED'
          ? 403
          : result.code === 'SESSION_NOT_FOUND'
          ? 404
          : 400;

      return NextResponse.json(
        { success: false, code: result.code || 'END_FAILED', error: result.error },
        { status }
      );
    }

    return NextResponse.json({
      success: true,
      session: result.session,
      summary: result.summary,
    });
  } catch (err: any) {
    console.error('Error ending video call session:', err);
    return NextResponse.json(
      { success: false, code: 'INTERNAL_ERROR', error: err.message || 'Failed to end call.' },
      { status: 500 }
    );
  }
}
