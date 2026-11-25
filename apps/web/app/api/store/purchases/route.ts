import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { resolveStoreUserScope, storeErrorJson } from '@/lib/storeRouteHelpers';

export const dynamic = 'force-dynamic';

/**
 * GET /api/store/purchases
 * Authoritative purchase history retrieval for the authenticated user.
 * Users can only access their own private purchase records.
 */
export async function GET(req: NextRequest) {
  try {
    const scope = await resolveStoreUserScope(req);
    if (!scope.ok) return scope.response;
    if (!scope.targetUserId) {
      return NextResponse.json(
        { success: false, errorCode: 'UNAUTHORIZED', code: 'UNAUTHORIZED', error: 'Authentication required.' },
        { status: 401 }
      );
    }

    const userId = scope.targetUserId;
    const url = new URL(req.url);
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '50', 10)));
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
    const offset = (page - 1) * limit;

    const [purchasesRes, totalRes] = await Promise.all([
      query<any>(
        `SELECT sp.*,
                si.name AS item_name,
                si.name_ur AS item_name_ur,
                si.thumbnail_url,
                si.preview_image_url,
                si.animation_asset_url,
                si.visual_style,
                si.duration_type,
                si.duration_label,
                si.duration_label_ur,
                si.equip_slot,
                c.name AS category_name,
                c.slug AS category_slug
         FROM popolive.store_purchases sp
         LEFT JOIN popolive.store_items si ON si.item_id = sp.item_id
         LEFT JOIN popolive.store_categories c ON c.category_id = sp.category_id
         WHERE sp.user_id = $1
         ORDER BY sp.created_at DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      ),
      query<any>(
        `SELECT COUNT(*)::int AS count FROM popolive.store_purchases WHERE user_id = $1`,
        [userId]
      ),
    ]);

    const total = totalRes[0]?.count ?? 0;
    const purchases = purchasesRes.map((r: any) => ({
      purchaseId: r.purchase_id,
      productId: r.item_id,
      itemId: r.item_id,
      categoryId: r.category_id,
      categoryName: r.category_name || r.category_id,
      categorySlug: r.category_slug || r.category_id,
      itemName: r.item_name_snapshot || r.item_name || r.item_id,
      itemNameUr: r.item_name_ur || '',
      quantity: Number(r.quantity),
      unitCoinPrice: Number(r.unit_coin_price),
      totalCoins: Number(r.total_coins),
      coinTxId: r.coin_tx_id,
      inventoryId: r.inventory_id,
      status: r.status,
      failureCode: r.failure_code,
      failureReason: r.failure_reason,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      item: {
        itemId: r.item_id,
        name: r.item_name || r.item_name_snapshot,
        nameUr: r.item_name_ur || '',
        thumbnailUrl: r.thumbnail_url || '',
        previewImageUrl: r.preview_image_url || '',
        equipSlot: r.equip_slot || 'none',
        durationType: r.duration_type || 'limited_duration',
        durationLabel: r.duration_label || '',
        durationLabelUr: r.duration_label_ur || '',
      },
    }));

    return NextResponse.json({
      success: true,
      purchases,
      items: purchases,
      history: purchases,
      total,
      page,
      limit,
    });
  } catch (err: any) {
    return storeErrorJson(err, 'Failed to retrieve store purchases history.');
  }
}
