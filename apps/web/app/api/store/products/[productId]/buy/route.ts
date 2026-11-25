import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { buyStoreProductAtomic } from '@/lib/storeApiService';
import { rejectIfStoreTampered } from '@/lib/storeRouteHelpers';

export const dynamic = 'force-dynamic';

/**
 * POST /api/store/products/:productId/buy
 * Atomically debits coins via B5 ledger, creates inventory row, checks stock and limits.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to purchase store products.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const { productId } = params;
    const body = await req.json().catch(() => ({}));

    // Server-authoritative protection: reject client-supplied pricing or status fields
    const tampered = rejectIfStoreTampered(body);
    if (tampered) return tampered;

    const autoEquip = Boolean(body.autoEquip);
    const idempotencyKey =
      req.headers.get('x-idempotency-key') ||
      req.headers.get('idempotency-key') ||
      (typeof body.idempotencyKey === 'string' ? body.idempotencyKey : null);
    const quantity = body.quantity;

    const result = await buyStoreProductAtomic({
      user,
      productId,
      autoEquip,
      idempotencyKey,
      quantity,
    });

    return NextResponse.json({
      success: true,
      deduplicated: Boolean(result.deduplicated),
      purchase: result.purchase,
      inventory: result.inventory,
      wallet: result.wallet,
    });
  } catch (err: any) {
    if (err.code === 'AGE_RESTRICTION_18_PLUS') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'AGE_RESTRICTION_18_PLUS' },
        { status: 403 }
      );
    }
    if (
      err.code === 'DUPLICATE_OWNERSHIP' ||
      err.code === 'STORE_USAGE_LIMIT_REACHED' ||
      err.code === 'STORE_OUT_OF_STOCK'
    ) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: 409 }
      );
    }
    if (err.code === 'INSUFFICIENT_COINS') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'INSUFFICIENT_COINS' },
        { status: 400 }
      );
    }
    if (err.code === 'STORE_ITEM_NOT_FOUND' || err.code === 'PRODUCT_NOT_FOUND') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'STORE_ITEM_NOT_FOUND' },
        { status: 404 }
      );
    }
    if (err.code === 'INVALID_QUANTITY' || err.code === 'INVALID_STORE_QUANTITY') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'INVALID_QUANTITY' },
        { status: 400 }
      );
    }
    if (err.code === 'STORE_ITEM_UNAVAILABLE' || err.code === 'STORE_EVENT_ENDED') {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: 400 }
      );
    }
    if (err.code === 'IDEMPOTENCY_KEY_CONFLICT') {
      return NextResponse.json(
        { success: false, error: err.message, code: 'IDEMPOTENCY_KEY_CONFLICT' },
        { status: 403 }
      );
    }
    if (err.code === 'STORE_VIP_REQUIRED' || err.code === 'STORE_TAMPERING_FORBIDDEN') {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: 403 }
      );
    }

    console.error('POST /api/store/products/[productId]/buy error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Store purchase failed.', code: err.code || 'PURCHASE_FAILED' },
      { status: err.status || 500 }
    );
  }
}
