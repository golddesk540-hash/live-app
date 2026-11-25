import { NextRequest } from 'next/server';
import { GET as getSquarePosts } from '@/app/api/square/posts/route';

export const dynamic = 'force-dynamic';

/**
 * GET /api/square/feed
 * Official alias for Square Feed with tabs, search, tags, and pagination
 */
export async function GET(req: NextRequest) {
  return getSquarePosts(req);
}
