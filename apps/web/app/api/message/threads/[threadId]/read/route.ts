import { NextRequest } from 'next/server';
import { POST as postConversationRead } from '@/app/api/message/conversations/[conversationId]/read/route';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: { threadId: string } }
) {
  return postConversationRead(req, { params: { conversationId: params.threadId } });
}
