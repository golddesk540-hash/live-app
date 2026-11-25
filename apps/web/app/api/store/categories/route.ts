import { NextRequest, NextResponse } from 'next/server';
import { getStoreCategories } from '@/lib/storeApiService';
import { storeErrorJson } from '@/lib/storeRouteHelpers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get('includeInactive') === 'true';
    const includeProducts = searchParams.get('includeProducts') === 'true';

    const categories = await getStoreCategories({ includeInactive, includeProducts });
    return NextResponse.json({
      success: true,
      categories,
      total: categories.length,
    });
  } catch (err: any) {
    return storeErrorJson(err, 'Failed to load store categories.');
  }
}
