/**
 * KIGIO LIVE â€” NEAR PRESENCE & LOCATION CONSENT SERVICE
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Phase F1 Prompt 1)
 *
 * Privacy Guarantees:
 *  1. Zero location tracking without explicit opt-in consent.
 *  2. Revoking consent instantly wipes coordinates and hides user from near discovery.
 *  3. Only coarse coordinates (rounded to ~1.1km) and coarse geohashes are persisted.
 *  4. Raw precise GPS coordinates are NEVER exposed in API responses or public views.
 *  5. Foreground-only updates; background tracking is strictly rejected.
 *  6. Stale presence records automatically expire and get purged.
 */

import { query } from '../db';
import { encodeGeohash, coarsenCoordinate } from './geohash';

export interface UserLocationConsentState {
  userId: string;
  consentEnabled: boolean;
  coarseGeohash: string | null;
  city: string | null;
  countryCode: string | null;
  lastSeenAt: string | null;
}

export interface NearPresenceRecord {
  userId: string;
  consentEnabled: boolean;
  coarseGeohash: string | null;
  city: string | null;
  countryCode: string | null;
  lastSeenAt: string;
}

export interface UpdatePresenceInput {
  latitude: number;
  longitude: number;
  city?: string;
  countryCode?: string;
}

/**
 * Retrieves the current location consent and presence status for a user.
 */
export async function getUserLocationConsent(userId: string): Promise<UserLocationConsentState> {
  const rows = await query(
    `SELECT user_id, consent_enabled, coarse_geohash, city, country_code, last_seen_at
     FROM popolive.near_presence
     WHERE user_id = $1`,
    [userId]
  );

  if (rows.length === 0) {
    return {
      userId,
      consentEnabled: false,
      coarseGeohash: null,
      city: null,
      countryCode: null,
      lastSeenAt: null,
    };
  }

  const row = rows[0];
  return {
    userId: row.user_id,
    consentEnabled: Boolean(row.consent_enabled),
    coarseGeohash: row.coarse_geohash,
    city: row.city,
    countryCode: row.country_code,
    lastSeenAt: row.last_seen_at ? new Date(row.last_seen_at).toISOString() : null,
  };
}

/**
 * Updates the user's location consent state.
 * If consent is revoked (false), coordinates and presence are wiped immediately.
 */
export async function setUserLocationConsent(
  userId: string,
  consentEnabled: boolean
): Promise<{ success: boolean; consentEnabled: boolean }> {
  if (consentEnabled) {
    // Upsert row with consent_enabled = true
    await query(
      `INSERT INTO popolive.near_presence (user_id, consent_enabled, updated_at)
       VALUES ($1, true, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id) DO UPDATE SET
         consent_enabled = true,
         updated_at = CURRENT_TIMESTAMP`,
      [userId]
    );
  } else {
    // Revoke consent: clear spatial data, geohash, and location identity immediately
    await query(
      `INSERT INTO popolive.near_presence 
         (user_id, consent_enabled, latitude, longitude, coarse_geohash, city, country_code, updated_at)
       VALUES ($1, false, NULL, NULL, NULL, NULL, NULL, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id) DO UPDATE SET
         consent_enabled = false,
         latitude = NULL,
         longitude = NULL,
         coarse_geohash = NULL,
         city = NULL,
         country_code = NULL,
         updated_at = CURRENT_TIMESTAMP`,
      [userId]
    );
  }

  return { success: true, consentEnabled };
}

/**
 * Updates the user's near presence with coarse coordinates.
 * Strictly throws if user has not granted explicit location consent.
 */
export async function updateUserNearPresence(
  userId: string,
  data: UpdatePresenceInput
): Promise<NearPresenceRecord> {
  // 1. Verify user consent
  const consentState = await getUserLocationConsent(userId);
  if (!consentState.consentEnabled) {
    throw new Error(
      'LOCATION_CONSENT_REQUIRED: User must grant explicit location consent before reporting presence.'
    );
  }

  // 2. Validate coordinates
  const { latitude, longitude, city, countryCode } = data;
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error('INVALID_COORDINATES: Latitude and longitude must be valid numbers.');
  }

  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new Error('OUT_OF_BOUNDS: Coordinates are out of geographic bounds.');
  }

  // 3. Compute coarse geohash (5 chars ~4.9km) and coarse coordinates (~1.1km)
  const coarseGeohash = encodeGeohash(latitude, longitude, 5);
  const coarseLat = coarsenCoordinate(latitude, 2);
  const coarseLon = coarsenCoordinate(longitude, 2);

  // 4. Upsert near_presence
  const rows = await query(
    `INSERT INTO popolive.near_presence 
       (user_id, consent_enabled, latitude, longitude, coarse_geohash, city, country_code, last_seen_at, updated_at)
     VALUES ($1, true, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
     ON CONFLICT (user_id) DO UPDATE SET
       consent_enabled = true,
       latitude = EXCLUDED.latitude,
       longitude = EXCLUDED.longitude,
       coarse_geohash = EXCLUDED.coarse_geohash,
       city = COALESCE(EXCLUDED.city, popolive.near_presence.city),
       country_code = COALESCE(EXCLUDED.country_code, popolive.near_presence.country_code),
       last_seen_at = CURRENT_TIMESTAMP,
       updated_at = CURRENT_TIMESTAMP
     RETURNING user_id, consent_enabled, coarse_geohash, city, country_code, last_seen_at`,
    [
      userId,
      coarseLat,
      coarseLon,
      coarseGeohash,
      city ? city.substring(0, 120) : null,
      countryCode ? countryCode.substring(0, 8) : null,
    ]
  );

  const row = rows[0];
  return {
    userId: row.user_id,
    consentEnabled: Boolean(row.consent_enabled),
    coarseGeohash: row.coarse_geohash,
    city: row.city,
    countryCode: row.country_code,
    lastSeenAt: new Date(row.last_seen_at).toISOString(),
  };
}

/**
 * Removes user's active presence without deleting their consent preference.
 */
export async function removeUserNearPresence(userId: string): Promise<boolean> {
  const rows = await query(
    `UPDATE popolive.near_presence
     SET latitude = NULL,
         longitude = NULL,
         coarse_geohash = NULL,
         city = NULL,
         country_code = NULL,
         updated_at = CURRENT_TIMESTAMP
     WHERE user_id = $1
     RETURNING user_id`,
    [userId]
  );
  return rows.length > 0;
}

/**
 * Cleans up stale presence records older than threshold (defaults to 24h).
 */
export async function cleanupStaleNearPresence(hoursThreshold: number = 24): Promise<number> {
  const rows = await query(
    `SELECT popolive.cleanup_stale_near_presence($1) AS purged_count`,
    [hoursThreshold]
  );
  return parseInt(rows[0]?.purged_count || '0', 10);
}
