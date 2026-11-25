import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { getUserSettings, updateUserSettings } from '@/lib/finalApiService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized. Please log in.' }, { status: 401 });
    }

    const settings = await getUserSettings(user.id);

    const userRow = (
      await query(
        `SELECT preferred_language, display_theme, stream_quality, is_pin_enabled, pin_locked_until, created_at 
         FROM popolive.users WHERE id = $1`,
        [user.id]
      )
    )[0];

    const isPinLocked = userRow?.pin_locked_until
      ? new Date(userRow.pin_locked_until) > new Date()
      : false;

    const blockCountRes = await query(
      `SELECT COUNT(*)::int AS count FROM popolive.user_blocks WHERE blocker_id = $1`,
      [user.id]
    );
    const blockedCount = blockCountRes[0]?.count || 0;

    return NextResponse.json({
      success: true,
      settings,
      account: {
        id: user.id,
        poppoId: user.poppo_id,
        nickname: user.nickname,
        avatarUrl: user.avatar_url,
        email: user.email,
        phone: user.phone,
        country: user.country || 'Pakistan',
        memberSince: userRow?.created_at
          ? new Date(userRow.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
          : 'November 2026',
        createdAt: userRow?.created_at,
      },
      security: {
        isPinEnabled: Boolean(userRow?.is_pin_enabled),
        isPinLocked,
        pinLockedUntil: userRow?.pin_locked_until,
      },
      language: {
        preferred: settings.language,
      },
      displayTheme: settings.theme,
      streamQuality: settings.streamQuality,
      blacklist: {
        count: blockedCount,
      },
      privacy: settings.privacy,
      notifications: settings.notifications,
    });
  } catch (err: any) {
    console.error('Error in GET /api/settings:', err);
    return NextResponse.json({ success: false, error: 'Failed to retrieve account settings.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { preferredLanguage, language, displayTheme, theme, streamQuality, isPinEnabled, notifications, privacy } = body;

    const updates: any = {};
    if (language || preferredLanguage) updates.language = language || preferredLanguage;
    if (theme || displayTheme) updates.theme = theme || displayTheme;
    if (streamQuality) updates.streamQuality = streamQuality;
    if (notifications) updates.notifications = notifications;
    if (privacy) updates.privacy = privacy;

    if (typeof isPinEnabled === 'boolean') {
      await query(`UPDATE popolive.users SET is_pin_enabled = $1 WHERE id = $2`, [isPinEnabled, user.id]);
    }

    const updated = await updateUserSettings(user.id, updates);

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully.',
      settings: updated,
      language: updated.language,
      displayTheme: updated.theme,
      streamQuality: updated.streamQuality,
    });
  } catch (err: any) {
    console.error('Error in PATCH /api/settings:', err);
    return NextResponse.json({ success: false, error: 'Failed to update settings.' }, { status: 500 });
  }
}

export const PUT = PATCH;
