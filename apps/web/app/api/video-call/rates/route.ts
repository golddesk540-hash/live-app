import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getVideoCallRates, getActiveRateForHost } from '@/lib/videoCall/videoCallService';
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
    const hostUserId = searchParams.get('hostUserId') || undefined;
    const tierName = searchParams.get('tier') || undefined;

    if (hostUserId) {
      const activeRate = await getActiveRateForHost(hostUserId);
      return NextResponse.json({
        success: true,
        rates: [activeRate],
        defaultRate: activeRate,
      });
    }

    const rates = await getVideoCallRates({ tierName });
    const defaultRate = rates.find((r) => r.tierName === 'standard') || rates[0] || null;

    return NextResponse.json({
      success: true,
      rates,
      defaultRate,
    });
  } catch (err: any) {
    console.error('Error fetching video call rates:', err);
    return NextResponse.json(
      { success: false, code: 'INTERNAL_ERROR', error: err.message || 'Failed to retrieve rates.' },
      { status: 500 }
    );
  }
}
