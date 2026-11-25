/**
 * POPO LIVE — CENTRAL FEATURE FLAGS SYSTEM
 *
 * PHASE 3 MODULE 3.9: NEAR (DEFAULT OFF)
 *
 * Strict Compliance:
 * 1. NEAR_FEATURE_ENABLED is strictly false by default.
 * 2. Remains OFF across app restarts, login/logout, and fresh sessions.
 * 3. Prevents GPS permission requests, background location queries, and location APIs.
 * 4. Prepared for future activation ONLY upon explicit authorized client approval.
 */

export const NEAR_FEATURE_ENABLED = false;

/**
 * POPO LIVE — OFFICIAL PRODUCTION STAY-OFF LIST
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf, Section 7 / Page 5
 * 
 * Strict Compliance:
 * 1. Near / GPS location discovery = OFF
 * 2. Paid 1-to-1 video calls = OFF
 * 3. Lucky gifts = OFF
 * 4. Direct APK download = OFF
 * 5. Huawei store button = OFF
 * 6. 4-host PK = unreachable / OFF (strictly 1v1 PK only)
 */
export interface StayOffConfig {
  NEAR_GPS_FEATURE: boolean;
  PAID_1V1_VIDEO_CALLS: boolean;
  LUCKY_GIFTS: boolean;
  DIRECT_APK_DOWNLOAD: boolean;
  HUAWEI_STORE_BUTTON: boolean;
  FOUR_HOST_PK: boolean;
}

export const PRODUCTION_STAY_OFF_LIST: StayOffConfig = {
  NEAR_GPS_FEATURE: false,
  PAID_1V1_VIDEO_CALLS: false,
  LUCKY_GIFTS: false,
  DIRECT_APK_DOWNLOAD: false,
  HUAWEI_STORE_BUTTON: false,
  FOUR_HOST_PK: false,
};

export function isStayOffCompliant(): boolean {
  return (
    PRODUCTION_STAY_OFF_LIST.NEAR_GPS_FEATURE === false &&
    PRODUCTION_STAY_OFF_LIST.PAID_1V1_VIDEO_CALLS === false &&
    PRODUCTION_STAY_OFF_LIST.LUCKY_GIFTS === false &&
    PRODUCTION_STAY_OFF_LIST.DIRECT_APK_DOWNLOAD === false &&
    PRODUCTION_STAY_OFF_LIST.HUAWEI_STORE_BUTTON === false &&
    PRODUCTION_STAY_OFF_LIST.FOUR_HOST_PK === false
  );
}

export interface FeatureFlagsConfig {
  NEAR_FEATURE_ENABLED: boolean;
  GPS_PERMISSIONS_REQUESTED: boolean;
  LOCATION_TRACKING_ACTIVE: boolean;
  BACKGROUND_LOCATION_COLLECTION: boolean;
  LOCATION_STORAGE_ENABLED: boolean;
  STAY_OFF_LIST: StayOffConfig;
}

export const FEATURE_FLAGS: FeatureFlagsConfig = {
  NEAR_FEATURE_ENABLED: false,
  GPS_PERMISSIONS_REQUESTED: false,
  LOCATION_TRACKING_ACTIVE: false,
  BACKGROUND_LOCATION_COLLECTION: false,
  LOCATION_STORAGE_ENABLED: false,
  STAY_OFF_LIST: PRODUCTION_STAY_OFF_LIST,
};

/**
 * Returns true if the Near location-based discovery feature is enabled.
 * Strictly returns false by default.
 */
export function isNearFeatureEnabled(): boolean {
  return NEAR_FEATURE_ENABLED;
}

/**
 * Validates that Near is disabled. Throws an error if attempted without authorization.
 */
export function assertNearDisabled(): void {
  if (NEAR_FEATURE_ENABLED) {
    throw new Error(
      'UNAUTHORIZED_ACTIVATION: The Near feature must remain OFF until explicit client approval.'
    );
  }
}

/**
 * Public accessor for current feature flags snapshot.
 */
export function getFeatureFlags(): FeatureFlagsConfig {
  return { ...FEATURE_FLAGS };
}
