/**
 * KIGIO LIVE — NEARBY LIVE HOSTS DISCOVERY SERVICE
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Phase F1 Prompt 2)
 *
 * Core Capabilities:
 *  1. Authenticated user validation & location consent verification
 *  2. Real-time PostgreSQL geospatial proximity query via coarse presence
 *  3. Comprehensive eligibility rules: live status, active account, non-stale presence
 *  4. Strict block-list mutual exclusion (caller cannot see blocked/blocker hosts)
 *  5. Privacy settings compliance (respects 'only_me' / 'private' visibility)
 *  6. Absolute privacy guarantee: exact GPS lat/lng are NEVER exposed or returned
 *  7. Human-friendly proximity labels ('< 1 km', '2.4 km')
 *  8. Pagination with accurate total count
 */

import { query } from '../db';
import { isNearFeatureEnabled } from '../featureFlags';
import { formatProximity } from './geohash';

export interface NearbyLiveHost {
  host_id: string;
  host_poppo_id: string;
  nickname: string;
  avatar_url: string;
  gender: string;
  host_level: number;
  room_id: string;
  room_number: string;
  room_title: string;
  cover_url: string;
  category: string;
  viewer_count: number;
  coins_earned: number;
  started_at: string;
  city: string | null;
  country_code: string | null;
  distance_km: number;
  proximity_label: string;
}

export interface NearbyDiscoveryOptions {
  page?: number;
  limit?: number;
  maxRadiusKm?: number;
  category?: string;
}

export interface NearbyDiscoveryResponse {
  success: boolean;
  data?: {
    hosts: NearbyLiveHost[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      has_more: boolean;
    };
    caller_location: {
      city: string | null;
      country_code: string | null;
    };
  };
  error?: string;
  message?: string;
  statusCode?: number;
}

/**
 * Discovers nearby live hosts from PostgreSQL with privacy-first coarse proximity.
 */
export async function getNearbyLiveHosts(
  callerUserId: string,
  options: NearbyDiscoveryOptions = {}
): Promise<NearbyDiscoveryResponse> {
  // 1. Feature Flag Check
  if (!isNearFeatureEnabled()) {
    return {
      success: false,
      error: 'FEATURE_DISABLED',
      message: 'Near discovery feature is currently disabled.',
      statusCode: 403,
    };
  }

  // 2. Caller Presence & Consent Verification
  const callerPresenceRows = await query(
    `SELECT user_id, consent_enabled, latitude, longitude, coarse_geohash, city, country_code, last_seen_at
     FROM popolive.near_presence
     WHERE user_id = $1`,
    [callerUserId]
  );

  if (callerPresenceRows.length === 0 || !callerPresenceRows[0].consent_enabled) {
    return {
      success: false,
      error: 'LOCATION_CONSENT_REQUIRED',
      message: 'User must grant location consent to discover nearby hosts.',
      statusCode: 403,
    };
  }

  const caller = callerPresenceRows[0];
  if (caller.latitude == null || caller.longitude == null || !caller.coarse_geohash) {
    return {
      success: false,
      error: 'LOCATION_UNAVAILABLE',
      message: 'User location coordinates are unavailable. Please report presence first.',
      statusCode: 400,
    };
  }

  // Check for expired caller location (> 24 hours stale)
  const lastSeenTime = caller.last_seen_at ? new Date(caller.last_seen_at).getTime() : 0;
  const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;
  if (lastSeenTime < twentyFourHoursAgo) {
    return {
      success: false,
      error: 'LOCATION_EXPIRED',
      message: 'Your location presence has expired. Please refresh your location.',
      statusCode: 400,
    };
  }

  const callerLat = parseFloat(caller.latitude);
  const callerLon = parseFloat(caller.longitude);

  // 3. Pagination & Options
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(50, Math.max(1, options.limit || 20));
  const offset = (page - 1) * limit;
  const maxRadiusKm = Math.min(2000, Math.max(1, options.maxRadiusKm || 500)); // Default: 500km radius

  // 4. PostgreSQL Spatial Proximity Query
  const categoryFilter = options.category && options.category !== 'all' ? options.category : null;

  const countSql = `
    WITH nearby_candidates AS (
      SELECT
        lr.id AS room_id,
        ROUND(
          (6371 * acos(
            least(1.0, greatest(-1.0,
              cos(radians($1)) * cos(radians(np.latitude)) * cos(radians(np.longitude) - radians($2)) +
              sin(radians($1)) * sin(radians(np.latitude))
            ))
          ))::numeric,
          1
        ) AS distance_km
      FROM popolive.live_rooms lr
      JOIN popolive.users u ON lr.host_id = u.id
      JOIN popolive.near_presence np ON lr.host_id = np.user_id
      LEFT JOIN popolive.user_privacy_settings ups ON lr.host_id = ups.user_id
      WHERE lr.is_live = true
        AND lr.status = 'live'
        AND np.consent_enabled = true
        AND np.latitude IS NOT NULL
        AND np.longitude IS NOT NULL
        AND np.coarse_geohash IS NOT NULL
        AND np.last_seen_at >= CURRENT_TIMESTAMP - INTERVAL '24 hours'
        AND u.status = 'active'
        AND lr.host_id != $3
        AND COALESCE(ups.profile_visibility, 'everyone') NOT IN ('only_me', 'private')
        AND ($4::varchar IS NULL OR lr.category = $4)
        AND NOT EXISTS (
          SELECT 1 FROM popolive.user_blocks ub
          WHERE (ub.blocker_id = $3 AND ub.blocked_id = lr.host_id)
             OR (ub.blocker_id = lr.host_id AND ub.blocked_id = $3)
        )
    )
    SELECT COUNT(*)::int AS total
    FROM nearby_candidates
    WHERE distance_km <= $5;
  `;

  const countRows = await query<{ total: number }>(countSql, [
    callerLat,
    callerLon,
    callerUserId,
    categoryFilter,
    maxRadiusKm,
  ]);
  const total = countRows[0]?.total || 0;

  const querySql = `
    WITH nearby_candidates AS (
      SELECT
        lr.id AS room_id,
        lr.room_number,
        lr.title AS room_title,
        lr.cover_url AS room_cover_url,
        lr.category AS room_category,
        lr.viewer_count,
        lr.coins_earned,
        lr.started_at,
        u.id AS host_id,
        u.poppo_id AS host_poppo_id,
        u.nickname AS host_nickname,
        u.avatar_url AS host_avatar_url,
        u.gender AS host_gender,
        u.host_level,
        np.city AS host_city,
        np.country_code AS host_country_code,
        ROUND(
          (6371 * acos(
            least(1.0, greatest(-1.0,
              cos(radians($1)) * cos(radians(np.latitude)) * cos(radians(np.longitude) - radians($2)) +
              sin(radians($1)) * sin(radians(np.latitude))
            ))
          ))::numeric,
          1
        ) AS distance_km
      FROM popolive.live_rooms lr
      JOIN popolive.users u ON lr.host_id = u.id
      JOIN popolive.near_presence np ON lr.host_id = np.user_id
      LEFT JOIN popolive.user_privacy_settings ups ON lr.host_id = ups.user_id
      WHERE lr.is_live = true
        AND lr.status = 'live'
        AND np.consent_enabled = true
        AND np.latitude IS NOT NULL
        AND np.longitude IS NOT NULL
        AND np.coarse_geohash IS NOT NULL
        AND np.last_seen_at >= CURRENT_TIMESTAMP - INTERVAL '24 hours'
        AND u.status = 'active'
        AND lr.host_id != $3
        AND COALESCE(ups.profile_visibility, 'everyone') NOT IN ('only_me', 'private')
        AND ($4::varchar IS NULL OR lr.category = $4)
        AND NOT EXISTS (
          SELECT 1 FROM popolive.user_blocks ub
          WHERE (ub.blocker_id = $3 AND ub.blocked_id = lr.host_id)
             OR (ub.blocker_id = lr.host_id AND ub.blocked_id = $3)
        )
    )
    SELECT *
    FROM nearby_candidates
    WHERE distance_km <= $5
    ORDER BY distance_km ASC, viewer_count DESC, started_at DESC
    LIMIT $6 OFFSET $7;
  `;

  const rows = await query<any>(querySql, [
    callerLat,
    callerLon,
    callerUserId,
    categoryFilter,
    maxRadiusKm,
    limit,
    offset,
  ]);

  const hosts: NearbyLiveHost[] = rows.map((r: any) => {
    const dist = parseFloat(r.distance_km);
    return {
      host_id: r.host_id,
      host_poppo_id: r.host_poppo_id,
      nickname: r.host_nickname,
      avatar_url: r.host_avatar_url,
      gender: r.host_gender || 'unspecified',
      host_level: parseInt(r.host_level || '1', 10),
      room_id: r.room_id,
      room_number: r.room_number,
      room_title: r.room_title,
      cover_url: r.room_cover_url,
      category: r.room_category,
      viewer_count: parseInt(r.viewer_count || '0', 10),
      coins_earned: parseInt(r.coins_earned || '0', 10),
      started_at: r.started_at ? new Date(r.started_at).toISOString() : '',
      city: r.host_city,
      country_code: r.host_country_code,
      distance_km: dist,
      proximity_label: formatProximity(dist),
    };
  });

  return {
    success: true,
    data: {
      hosts,
      pagination: {
        total,
        page,
        limit,
        has_more: offset + hosts.length < total,
      },
      caller_location: {
        city: caller.city,
        country_code: caller.country_code,
      },
    },
  };
}
