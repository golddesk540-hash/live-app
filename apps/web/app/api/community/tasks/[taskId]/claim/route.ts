import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { claimHostTaskReward } from '@/lib/hostTasks';

export const dynamic = 'force-dynamic';

/**
 * POST /api/community/tasks/[taskId]/claim
 * Atomically validates completion, prevents double claims, credits diamond points to user_wallets,
 * inserts a points_transactions audit record, and updates host task level.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to claim task reward.', code: 'UNAUTHORIZED' },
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

    const result = await claimHostTaskReward({
      userId: user.id,
      taskId,
    });

    return NextResponse.json({
      success: true,
      taskId: result.taskId,
      rewardPoints: result.rewardPoints,
      newDiamondPoints: result.newDiamondPoints,
      currentTaskLevel: result.currentTaskLevel,
      taskPointsTotal: result.taskPointsTotal,
      transactionId: result.transactionId,
    });
  } catch (err: any) {
    console.error('POST /api/community/tasks/[taskId]/claim error:', err);
    let status = 500;
    const msg = err.message || 'Failed to claim task reward.';
    if (msg.includes('TASK_NOT_COMPLETED')) status = 400;
    else if (msg.includes('REWARD_ALREADY_CLAIMED')) status = 400;
    else if (msg.includes('TASK_NOT_FOUND')) status = 404;

    return NextResponse.json(
      {
        success: false,
        error: msg,
        code: msg,
      },
      { status }
    );
  }
}
