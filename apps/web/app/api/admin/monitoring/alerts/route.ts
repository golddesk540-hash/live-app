import { NextRequest, NextResponse } from 'next/server';
import { requireGiftAdmin } from '@/lib/giftAdminAuth';
import { evaluateProductionAlerts, MODULE_ALERT_RULES } from '@/lib/monitoringAlerts';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/monitoring/alerts
 * Staff-only endpoint returning real-time error-rate alerts for Near, Video Call, Lucky Gifts, and 4-Host PK.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await requireGiftAdmin(req);
    if (!auth.ok) return auth.response;

    const report = await evaluateProductionAlerts();

    return NextResponse.json({
      success: true,
      rules: MODULE_ALERT_RULES,
      ...report,
    });
  } catch (err: any) {
    console.error('GET /api/admin/monitoring/alerts error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to evaluate monitoring alerts.' },
      { status: 500 }
    );
  }
}
