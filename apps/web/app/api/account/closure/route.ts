import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, clearAuthSessionCookie } from '@/lib/auth';
import { closeAccount, assertAdult } from '@/lib/finalApiService';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    const rows = await query<any>(
      `SELECT r.id, r.request_number, r.user_id, r.reason, r.status, r.requested_date, r.completed_date,
              u.status as user_status
       FROM popolive.account_closure_requests r
       JOIN popolive.users u ON r.user_id = u.id
       WHERE r.user_id = $1
       ORDER BY r.created_at DESC
       LIMIT 1`,
      [user.id]
    );

    if (rows.length === 0) {
      return NextResponse.json({
        success: true,
        hasClosureRequest: false,
        userStatus: user.status,
      });
    }

    return NextResponse.json({
      success: true,
      hasClosureRequest: true,
      request: rows[0],
      userStatus: rows[0].user_status,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message, code: err.code || 'GET_CLOSURE_ERROR' },
      { status: err.status || 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    assertAdult(user, 'close account');

    let reason = 'User requested account closure';
    try {
      const body = await req.json();
      if (body?.reason) reason = body.reason;
    } catch {}

    const res = await closeAccount(user, reason);
    const response = NextResponse.json(res);
    clearAuthSessionCookie(response);
    return response;
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message, code: err.code || 'CLOSE_ACCOUNT_ERROR' },
      { status: err.status || 500 }
    );
  }
}
