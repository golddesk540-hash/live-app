import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getAchievementPosterPayload } from '@/lib/communityApiService';
import { storageService } from '@/lib/storageService';

export const dynamic = 'force-dynamic';

/**
 * POST /api/community/poster/generate
 * Generates genuine PNG achievement poster from user stats, stores it in popo-posters bucket,
 * and returns the public CDN URL.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to generate poster.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    // 1. Validate optional request input
    let body: any = {};
    try {
      const text = await req.text();
      if (text && text.trim().length > 0) {
        body = JSON.parse(text);
      }
    } catch (_) {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON payload provided.', code: 'INVALID_INPUT' },
        { status: 400 }
      );
    }

    if (body.badgeLabel !== undefined && (typeof body.badgeLabel !== 'string' || body.badgeLabel.length > 50)) {
      return NextResponse.json(
        { success: false, error: 'badgeLabel must be a string with maximum 50 characters.', code: 'INVALID_INPUT' },
        { status: 400 }
      );
    }

    // 2. Get user achievement payload
    const payload = await getAchievementPosterPayload(user);

    // 3. Generate and store PNG poster
    const posterData = {
      userId: user.id,
      nickname: user.nickname || 'User',
      poppoId: user.poppo_id || user.id.slice(0, 8),
      wealthLevel: payload.honorSummary?.wealthLevel || 1,
      hostLevel: payload.honorSummary?.honorLevel || 1,
      medalsCount: payload.highlightMedals?.length || 0,
      badgeLabel: body.badgeLabel || payload.honorSummary?.honorName || 'Rising Star',
    };

    const result = await storageService.generateAndStorePoster(user.id, posterData);

    return NextResponse.json({
      success: true,
      message: 'Achievement poster generated successfully',
      posterUrl: result.posterUrl,
      sizeBytes: result.sizeBytes,
      isLocal: !storageService.isRealPosterGenEnabled(),
      metadata: payload,
    });
  } catch (err: any) {
    console.error('Error generating achievement poster:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to generate achievement poster.' },
      { status: err.status || 500 }
    );
  }
}
