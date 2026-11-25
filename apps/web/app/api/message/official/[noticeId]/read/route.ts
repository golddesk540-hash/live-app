import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { assertAdultMessage } from '@/lib/messageApiService';

export const dynamic = 'force-dynamic';

const CATEGORY_MAP: Record<string, string[]> = {
  achievements: ['achievements', 'milestone', 'reward', 'achievement'],
  system: ['system', 'platform', 'announcement'],
  security: ['security', 'account', 'security_safety'],
  'account security': ['security', 'account', 'security_safety'],
  'account_security': ['security', 'account', 'security_safety'],
  followers: ['followers', 'follow', 'social'],
  'new followers': ['followers', 'follow', 'social'],
  'new_followers': ['followers', 'follow', 'social'],
};

/**
 * POST /api/message/official/:noticeId/read
 * Marks a specific notice or an entire category as read for the authenticated user in PostgreSQL.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { noticeId: string } }
) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    assertAdultMessage(user, 'mark notice as read');

    const identifier = decodeURIComponent(params.noticeId || '').trim().toLowerCase();

    // 1. If identifier is a category slug or 'all', mark all matching notices read
    if (identifier === 'all') {
      const allNotices = await query<{ id: string }>(
        `SELECT id FROM popolive.system_notices WHERE target_user_id IS NULL OR target_user_id = $1`,
        [user.id]
      );
      for (const n of allNotices) {
        await query(
          `INSERT INTO popolive.user_notice_reads (id, notice_id, user_id, read_at)
           VALUES (gen_random_uuid(), $1, $2, CURRENT_TIMESTAMP)
           ON CONFLICT (notice_id, user_id) DO NOTHING`,
          [n.id, user.id]
        );
      }
      return NextResponse.json({
        success: true,
        category: 'all',
        markedReadCount: allNotices.length,
        isRead: true,
      });
    }

    const matchingCategories = CATEGORY_MAP[identifier];
    if (matchingCategories) {
      const catNotices = await query<{ id: string }>(
        `SELECT id FROM popolive.system_notices 
         WHERE category = ANY($2) AND (target_user_id IS NULL OR target_user_id = $1)`,
        [user.id, matchingCategories]
      );
      for (const n of catNotices) {
        await query(
          `INSERT INTO popolive.user_notice_reads (id, notice_id, user_id, read_at)
           VALUES (gen_random_uuid(), $1, $2, CURRENT_TIMESTAMP)
           ON CONFLICT (notice_id, user_id) DO NOTHING`,
          [n.id, user.id]
        );
      }
      return NextResponse.json({
        success: true,
        category: identifier,
        markedReadCount: catNotices.length,
        isRead: true,
      });
    }

    // 2. Query specific notice by UUID or reference_code
    const noticeRows = await query<any>(
      `SELECT id, target_user_id FROM popolive.system_notices WHERE id::text = $1 OR reference_code = $1 LIMIT 1`,
      [params.noticeId]
    );

    if (noticeRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Notice not found.', code: 'NOTICE_NOT_FOUND' },
        { status: 404 }
      );
    }

    const notice = noticeRows[0];

    // Security: verify user has permission to read targeted notice
    if (notice.target_user_id && notice.target_user_id.toString() !== user.id.toString()) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized to mark this notice as read.', code: 'UNAUTHORIZED_NOTICE_ACCESS' },
        { status: 403 }
      );
    }

    // Persist read state in PostgreSQL
    await query(
      `INSERT INTO popolive.user_notice_reads (id, notice_id, user_id, read_at)
       VALUES (gen_random_uuid(), $1, $2, CURRENT_TIMESTAMP)
       ON CONFLICT (notice_id, user_id) DO NOTHING`,
      [notice.id, user.id]
    );

    const readRecord = await query<any>(
      `SELECT id, read_at FROM popolive.user_notice_reads WHERE notice_id = $1 AND user_id = $2 LIMIT 1`,
      [notice.id, user.id]
    );

    return NextResponse.json({
      success: true,
      noticeId: notice.id,
      isRead: true,
      readAt: readRecord[0]?.read_at || new Date().toISOString(),
    });
  } catch (error: any) {
    const status = error.status || 500;
    return NextResponse.json(
      { success: false, error: error.message, code: error.code || 'INTERNAL_ERROR' },
      { status }
    );
  }
}
