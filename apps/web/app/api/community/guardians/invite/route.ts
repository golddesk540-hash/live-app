import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { createGuardianInvitation } from '@/lib/communityApiService';

export const dynamic = 'force-dynamic';

/**
 * POST /api/community/guardians/invite
 * Invites a user to become a broadcaster's guardian (or user requests to guard a host).
 * Creates a record in popolive.guardians with status = 'pending'.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to invite guardians.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const hostId = typeof body.hostId === 'string' ? body.hostId : user.id;
    const targetUserId = typeof body.targetUserId === 'string' ? body.targetUserId : (typeof body.guardianUserId === 'string' ? body.guardianUserId : '');
    const tier = typeof body.tier === 'string' ? body.tier : 'guardian_angel';

    const result = await createGuardianInvitation({
      inviter: user,
      hostId,
      targetUserId,
      tier,
    });

    return NextResponse.json({
      success: true,
      guardianId: result.guardianId,
      hostId: result.hostId,
      guardianUserId: result.guardianUserId,
      tier: result.tier,
      status: result.status,
      message: 'Guardian invitation sent successfully.',
    });
  } catch (err: any) {
    if (err.code === 'AGE_RESTRICTION_18_PLUS') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'AGE_RESTRICTION_18_PLUS' },
        { status: 403 }
      );
    }
    if (err.code === 'DUPLICATE_GUARDIAN_RELATIONSHIP') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'DUPLICATE_GUARDIAN_RELATIONSHIP' },
        { status: 409 }
      );
    }
    if (err.code === 'FORBIDDEN') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    console.error('POST /api/community/guardians/invite error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to create guardian invitation.', code: err.code || 'GUARDIAN_INVITE_FAILED' },
      { status: err.status || 500 }
    );
  }
}
