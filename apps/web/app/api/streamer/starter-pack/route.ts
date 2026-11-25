import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getStreamerStarterPack, assertAdult } from '@/lib/finalApiService';
import { claimNewHostPack } from '@/lib/hostTasks';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    assertAdult(user, 'view starter pack');

    const starterPack = await getStreamerStarterPack(user.id);
    return NextResponse.json({
      success: true,
      starterPack,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message, code: err.code || 'STARTER_PACK_ERROR' },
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
    assertAdult(user, 'claim starter pack');

    const result = await claimNewHostPack(user.id);
    return NextResponse.json(result);
  } catch (err: any) {
    let status = 500;
    const msg = err.message || 'STARTER_PACK_CLAIM_ERROR';
    if (msg.includes('PACK_ALREADY_CLAIMED')) status = 400;
    else if (msg.includes('PACK_NOT_FOUND')) status = 404;

    return NextResponse.json(
      { success: false, error: msg, code: msg },
      { status }
    );
  }
}
