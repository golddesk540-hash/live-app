import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getHostDailyTasks } from '@/lib/hostTasks';

export const dynamic = 'force-dynamic';

/**
 * GET /api/community/tasks
 * Returns active daily tasks and caller's progress from PostgreSQL (popolive.host_daily_tasks & popolive.user_daily_task_progress).
 * Authenticated user required.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to view daily tasks.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const data = await getHostDailyTasks(user.id);

    return NextResponse.json({
      success: true,
      tasks: data.tasks,
      completedCount: data.completedCount,
      totalCount: data.totalCount,
      completionRatio: data.completionRatio,
      dateLabel: data.dateLabel,
      serverTime: data.serverTime,
    });
  } catch (err: any) {
    console.error('GET /api/community/tasks error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to fetch daily tasks.' },
      { status: err.status || 500 }
    );
  }
}
