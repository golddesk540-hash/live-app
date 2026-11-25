import { NextRequest, NextResponse } from 'next/server';
import { getStoreProducts } from '@/lib/storeApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/store/products?category=...&filter=...&search=...
 * Returns product grid for store screen.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || searchParams.get('categoryId') || undefined;
    const filter = searchParams.get('filter') || undefined;
    const search = searchParams.get('search') || searchParams.get('q') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10) || 1;
    const limit = parseInt(searchParams.get('limit') || '50', 10) || 50;

    const products = await getStoreProducts({ category, filter, search, page, limit });

    return NextResponse.json({
      success: true,
      products,
      items: products, // Alias for component flexibility
      count: products.length,
      total: products.length,
      page,
      limit,
    });
  } catch (err: any) {
    console.error('GET /api/store/products error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to load store products.' },
      { status: err.status || 500 }
    );
  }
}
