import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { respondGuardianInvitation } from '@/lib/communityApiService';

export const dynamic = 'force-dynamic';

/**
 * POST /api/community/guardians/:guardianId/respond
 * Responds to a pending guardian invitation (action: 'accept' | 'reject').
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { userId?: string; guardianId?: string } }
) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to respond to guardian invitation.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const guardianId = params.guardianId || params.userId || '';
    const body = await req.json().catch(() => ({}));
    const rawAction = typeof body.action === 'string' ? body.action.toLowerCase() : '';

    if (rawAction !== 'accept' && rawAction !== 'reject') {
      return NextResponse.json(
        { success: false, error: 'Invalid action. Must be "accept" or "reject".', code: 'INVALID_ACTION' },
        { status: 400 }
      );
    }

    const result = await respondGuardianInvitation({
      user,
      guardianId,
      action: rawAction as 'accept' | 'reject',
    });

    return NextResponse.json({
      success: true,
      guardianId: result.guardianId,
      status: result.status,
      message: result.message,
    });
  } catch (err: any) {
    if (err.code === 'FORBIDDEN') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'FORBIDDEN' },
        { status: 403 }
      );
    }
    if (err.code === 'INVALID_GUARDIAN_STATUS') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'INVALID_GUARDIAN_STATUS' },
        { status: 400 }
      );
    }
    if (err.code === 'GUARDIAN_RECORD_NOT_FOUND') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'GUARDIAN_RECORD_NOT_FOUND' },
        { status: 404 }
      );
    }

    console.error('POST /api/community/guardians/[guardianId]/respond error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to respond to guardian invitation.', code: err.code || 'GUARDIAN_RESPONSE_FAILED' },
      { status: err.status || 500 }
    );
  }
}
