import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { acceptInvitation } from '@/lib/communityApiService';

export const dynamic = 'force-dynamic';

/**
 * POST /api/community/invite/accept
 * Accepts an invitation code, binding authenticated user to inviter.
 * Strictly derives invitee identity from session token.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to accept an invitation.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawCode = typeof body.code === 'string' ? body.code : (typeof body.inviteCode === 'string' ? body.inviteCode : '');

    const result = await acceptInvitation({ user, rawCode });

    return NextResponse.json({
      success: true,
      invitationId: result.invitationId,
      codeUsed: result.codeUsed,
      inviterId: result.inviterId,
      inviterNickname: result.inviterNickname,
      bonusCoins: result.bonusCoins,
      message: result.message,
    });
  } catch (err: any) {
    if (err.code === 'AGE_RESTRICTION_18_PLUS') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'AGE_RESTRICTION_18_PLUS' },
        { status: 403 }
      );
    }
    if (err.code === 'ALREADY_INVITED' || err.code === 'DUPLICATE_INVITATION') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'ALREADY_INVITED' },
        { status: 409 }
      );
    }
    if (err.code === 'SELF_INVITE_NOT_ALLOWED' || err.code === 'INVALID_CODE' || err.code === 'EMPTY_CODE') {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: 400 }
      );
    }

    console.error('POST /api/community/invite/accept error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to accept invitation.', code: err.code || 'ACCEPT_FAILED' },
      { status: err.status || 500 }
    );
  }
}
