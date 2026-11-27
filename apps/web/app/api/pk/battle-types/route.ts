import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { PKBattleType, CANONICAL_PK_BATTLE_TYPES } from '@/lib/pk';
import { isPk4HostFeatureEnabled } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const pk4HostGlobalEnabled = isPk4HostFeatureEnabled();

    // 1. Fetch feature flags
    const flagsRows = await query(
      `SELECT flag_key, is_enabled FROM popolive.pk_feature_flags`
    );

    const flagsMap: Record<string, boolean> = {};
    (flagsRows || []).forEach((r) => {
      flagsMap[r.flag_key] = Boolean(r.is_enabled);
    });

    const pk1v1Enabled = flagsMap['pk_1v1_enabled'] ?? true;
    const pk4hostEnabled = pk4HostGlobalEnabled;

    // 2. Fetch battle types from database
    const typeRows = await query(
      `SELECT id, name, name_ur, description, description_ur, max_hosts, 
              is_enabled, is_locked, feature_flag, display_order, badge_text, badge_text_ur
       FROM popolive.pk_battle_types
       ORDER BY display_order ASC`
    );

    let battleTypes: PKBattleType[] = [];

    if (typeRows && typeRows.length > 0) {
      battleTypes = typeRows.map((r) => {
        const is4Host = r.id === '4_host';
        const isEnabled = is4Host ? pk4hostEnabled : Boolean(pk1v1Enabled);
        const isLocked = is4Host ? !pk4hostEnabled : Boolean(r.is_locked);

        return {
          id: r.id,
          name: r.name,
          nameUr: r.name_ur,
          description: is4Host && pk4hostEnabled
            ? 'Four hosts battle simultaneously across four independent score lanes.'
            : r.description,
          descriptionUr: r.description_ur,
          maxHosts: Number(r.max_hosts),
          isEnabled,
          isLocked,
          featureFlag: r.feature_flag,
          displayOrder: Number(r.display_order),
          badgeText: is4Host && pk4hostEnabled ? 'Active' : r.badge_text,
          badgeTextUr: is4Host && pk4hostEnabled ? 'فعال' : r.badge_text_ur,
        };
      });
    } else {
      battleTypes = CANONICAL_PK_BATTLE_TYPES;
    }

    const { searchParams } = new URL(req.url);
    const includeLocked = searchParams.get('includeLocked') === 'true';

    // When pk4hostEnabled is true, return both 1v1 and 4_host; when false, return 1v1 only unless includeLocked
    const displayedBattleTypes =
      includeLocked || pk4hostEnabled
        ? battleTypes
        : battleTypes.filter((t) => t.id === '1v1');

    return NextResponse.json({
      success: true,
      battleTypes: displayedBattleTypes,
      defaultType: '1v1',
      pk1v1Enabled,
      pk4hostEnabled,
      featureFlags: {
        pk1v1Enabled,
        pk4hostEnabled,
      },
    });
  } catch (error: any) {
    console.error('Error fetching PK battle types:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error fetching PK battle types' },
      { status: 500 }
    );
  }
}
