import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getHostEarningIdentity, submitHostEarningIdentity } from '@/lib/hostTasks';
import { saveEarningIdentity } from '@/lib/finalApiService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    const identity = await getHostEarningIdentity(user.id);
    return NextResponse.json({
      success: true,
      identity,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message, code: err.code || 'IDENTITY_ERROR' },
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

    const body = await req.json();
    let identity;
    if (body.documentNumber) {
      identity = await submitHostEarningIdentity({
        userId: user.id,
        legalName: body.legalName,
        country: body.country,
        documentType: body.documentType,
        documentNumber: body.documentNumber,
      });
    } else {
      identity = await saveEarningIdentity(user, body);
    }

    return NextResponse.json({
      success: true,
      identity,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message, code: err.code || 'IDENTITY_ERROR' },
      { status: err.status || 500 }
    );
  }
}
