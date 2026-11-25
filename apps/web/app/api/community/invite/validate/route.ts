import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { validateInviteCode } from '@/lib/communityApiService';

export const dynamic = 'force-dynamic';

/**
 * POST /api/community/invite/validate
 * Read-only validation of an invite code. Zero DB mutations.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    const body = await req.json().catch(() => ({}));
    const rawCode = typeof body.code === 'string' ? body.code : (typeof body.inviteCode === 'string' ? body.inviteCode : '');

    const result = await validateInviteCode(user, rawCode);

    return NextResponse.json({
      success: true,
      isValid: result.isValid,
      code: result.code,
      inviter: result.inviter,
      bonusCoins: result.bonusCoins,
      message: result.message,
      errorCode: result.errorCode,
    });
  } catch (err: any) {
    console.error('POST /api/community/invite/validate error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to validate invite code.', code: 'VALIDATE_FAILED' },
      { status: err.status || 500 }
    );
  }
}
