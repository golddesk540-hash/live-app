import { NextRequest, NextResponse } from 'next/server';
import { getMedalCatalog } from '@/lib/vipApiService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/medals/catalog
 * Master Plan Reference: Migration 062, Section 7 — B10, page 4
 * Returns authoritative medal definitions from popolive.medal_catalog.
 * Does not hardcode medal catalog records.
 */
export async function GET(req: NextRequest) {
  try {
    const catalog = await getMedalCatalog();
    return NextResponse.json({
      success: true,
      catalog,
      medals: catalog,
      count: catalog.length,
    });
  } catch (err: any) {
    console.error('GET /api/medals/catalog error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve medal catalog.' },
      { status: 500 }
    );
  }
}
