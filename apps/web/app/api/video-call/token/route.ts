import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { generate1v1VideoCallToken } from '@/lib/videoCall/videoCallAgora';
import { isVideoCallFeatureEnabled } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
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

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { success: false, code: 'INVALID_SESSION', error: 'sessionId query parameter is required.' },
        { status: 400 }
      );
    }

    const result = await generate1v1VideoCallToken({
      sessionId,
      userId: authUser.id,
    });

    if (!result.success) {
      const status =
        result.code === 'UNAUTHORIZED'
          ? 403
          : result.code === 'SESSION_NOT_FOUND'
          ? 404
          : 400;

      return NextResponse.json(
        { success: false, code: result.code || 'TOKEN_FAILED', error: result.error },
        { status }
      );
    }

    return NextResponse.json({
      success: true,
      tokenResult: result.tokenResult,
    });
  } catch (err: any) {
    console.error('Error generating 1-to-1 Agora token:', err);
    return NextResponse.json(
      { success: false, code: 'INTERNAL_ERROR', error: err.message || 'Token generation failed.' },
      { status: 500 }
    );
  }
}
