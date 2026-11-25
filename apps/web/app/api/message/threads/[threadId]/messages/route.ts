import { NextRequest } from 'next/server';
import { GET as getMessages, POST as postMessage } from '@/app/api/message/conversations/[conversationId]/messages/route';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { threadId: string } }
) {
  return getMessages(req, { params: { conversationId: params.threadId } });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { threadId: string } }
) {
  return postMessage(req, { params: { conversationId: params.threadId } });
}
