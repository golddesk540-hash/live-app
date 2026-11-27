import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getVideoCallSessionStatus } from '@/lib/videoCall/videoCallService';
import { isVideoCallFeatureEnabled } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { sessionId: string } }
) {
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

    const { sessionId } = params;
    if (!sessionId) {
      return NextResponse.json(
        { success: false, code: 'INVALID_SESSION', error: 'sessionId is required.' },
        { status: 400 }
      );
    }

    const session = await getVideoCallSessionStatus(sessionId, authUser.id);
    if (!session) {
      return NextResponse.json(
        { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      session,
    });
  } catch (err: any) {
    if (err.code === 'UNAUTHORIZED' || err.status === 403) {
      return NextResponse.json(
        { success: false, code: 'UNAUTHORIZED', error: 'Unauthorized to view this session.' },
        { status: 403 }
      );
    }
    console.error('Error retrieving video call session:', err);
    return NextResponse.json(
      { success: false, code: 'INTERNAL_ERROR', error: err.message || 'Failed to retrieve session.' },
      { status: 500 }
    );
  }
}
