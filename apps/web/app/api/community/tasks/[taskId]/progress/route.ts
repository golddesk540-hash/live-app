import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { updateHostTaskProgress } from '@/lib/hostTasks';

export const dynamic = 'force-dynamic';

/**
 * POST /api/community/tasks/[taskId]/progress
 * Updates daily task progress for authenticated user.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to update task progress.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const { taskId } = await params;
    if (!taskId) {
      return NextResponse.json(
        { success: false, error: 'taskId is required.', code: 'INVALID_INPUT' },
        { status: 400 }
      );
    }

    let body: any = {};
    try {
      body = await req.json();
    } catch (_) {}

    const { increment, absoluteProgress } = body;

    const task = await updateHostTaskProgress({
      userId: user.id,
      taskId,
      increment: typeof increment === 'number' ? increment : undefined,
      absoluteProgress: typeof absoluteProgress === 'number' ? absoluteProgress : undefined,
    });

    return NextResponse.json({
      success: true,
      task,
    });
  } catch (err: any) {
    console.error('POST /api/community/tasks/[taskId]/progress error:', err);
    let status = 500;
    const msg = err.message || 'Failed to update task progress.';
    if (msg.includes('TASK_NOT_FOUND')) status = 404;

    return NextResponse.json(
      { success: false, error: msg, code: msg },
      { status }
    );
  }
}
