import { NextRequest } from 'next/server';
import { GET as getOfficialNotice } from '@/app/api/message/official/[noticeId]/route';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { noticeId: string } }
) {
  return getOfficialNotice(req, { params });
}
