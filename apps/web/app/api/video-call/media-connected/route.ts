import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { mediaConnectedVideoCallSession } from '@/lib/videoCall/videoCallService';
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
        { success: false, code: 'UNAUTHORIZED', error: 'Authentication required.' },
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

    const { sessionId } = body;
    if (!sessionId) {
      return NextResponse.json(
        { success: false, code: 'INVALID_SESSION', error: 'sessionId is required.' },
        { status: 400 }
      );
    }

    const result = await mediaConnectedVideoCallSession({
      sessionId,
      userId: authUser.id,
    });

    if (!result.success) {
      const status =
        result.code === 'INSUFFICIENT_COINS'
          ? 402
          : result.code === 'UNAUTHORIZED'
          ? 403
          : result.code === 'SESSION_NOT_FOUND'
          ? 404
          : 400;

      return NextResponse.json(
        { success: false, code: result.code || 'CONNECT_FAILED', error: result.error },
        { status }
      );
    }

    return NextResponse.json({
      success: true,
      session: result.session,
    });
  } catch (err: any) {
    console.error('Error in media-connected route:', err);
    return NextResponse.json(
      { success: false, code: 'INTERNAL_ERROR', error: err.message || 'Media connection notification failed.' },
      { status: 500 }
    );
  }
}
