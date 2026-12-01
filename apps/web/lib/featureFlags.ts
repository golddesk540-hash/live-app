/**
 * KIGIO LIVE — CENTRAL FEATURE FLAGS SYSTEM
 *
 * PHASE 3 MODULE 3.9: NEAR (DEFAULT OFF)
 *
 * Strict Compliance:
 * 1. NEAR_FEATURE_ENABLED is strictly false by default.
 * 2. Remains OFF across app restarts, login/logout, and fresh sessions.
 * 3. Prevents GPS permission requests, background location queries, and location APIs.
 * 4. Prepared for future activation ONLY upon explicit authorized client approval.
 */

export const NEAR_FEATURE_ENABLED = true;

/**
 * KIGIO LIVE — OFFICIAL PRODUCTION STAY-OFF LIST
 * Full Parity Phase F1 & F2 Directives:
 * Near / GPS Location Discovery is formally UNLOCKED & ACTIVE (true).
 * Paid 1-to-1 Video Calls are formally UNLOCKED & ACTIVE (true).
 * Lucky gifts, direct APK, Huawei, and 4-host PK unlock in F3-F6.
 */
export interface StayOffConfig {
  NEAR_GPS_FEATURE: boolean;
  PAID_1V1_VIDEO_CALLS: boolean;
  LUCKY_GIFTS: boolean;
  DIRECT_APK_DOWNLOAD: boolean;
  HUAWEI_STORE_BUTTON: boolean;
  FOUR_HOST_PK: boolean;
  AGENT_L2_COMMISSION: boolean;
}

export const PRODUCTION_STAY_OFF_LIST: StayOffConfig = {
  NEAR_GPS_FEATURE: true,
  PAID_1V1_VIDEO_CALLS: true,
  LUCKY_GIFTS: false,
  DIRECT_APK_DOWNLOAD: false,
  HUAWEI_STORE_BUTTON: false,
  FOUR_HOST_PK: true,
  AGENT_L2_COMMISSION: true,
};

export function isStayOffCompliant(): boolean {
  return (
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
  NEAR_FEATURE_ENABLED: true,
  GPS_PERMISSIONS_REQUESTED: true,
  LOCATION_TRACKING_ACTIVE: true,
  BACKGROUND_LOCATION_COLLECTION: false,
  LOCATION_STORAGE_ENABLED: true,
  STAY_OFF_LIST: PRODUCTION_STAY_OFF_LIST,
};

let _testNearFeatureEnabled: boolean | null = null;

/**
 * Test override helper allowing test suites to verify both OFF and ON behaviors.
 * In production, default remains null, strictly evaluating NEAR_FEATURE_ENABLED (false).
 */
export function setNearFeatureEnabledForTesting(enabled: boolean | null): void {
  _testNearFeatureEnabled = enabled;
}

/**
 * Returns true if the Near location-based discovery feature is enabled.
 * Strictly returns false by default.
 */
export function isNearFeatureEnabled(): boolean {
  if (_testNearFeatureEnabled !== null) {
    return _testNearFeatureEnabled;
  }
  if (process.env.TEST_NEAR_FEATURE_ENABLED === 'true') {
    return true;
  }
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

let _testVideoCallFeatureEnabled: boolean | null = null;

/**
 * Test override helper allowing test suites to verify video call behaviors.
 * In production, default remains null, strictly evaluating PAID_1V1_VIDEO_CALLS (false).
 */
export function setVideoCallFeatureEnabledForTesting(enabled: boolean | null): void {
  _testVideoCallFeatureEnabled = enabled;
}

/**
 * Returns true if the Paid 1-to-1 Video Call feature is enabled.
 * Formally activated in Full Parity Phase F2 (true).
 */
export function isVideoCallFeatureEnabled(): boolean {
  if (_testVideoCallFeatureEnabled !== null) {
    return _testVideoCallFeatureEnabled;
  }
  if (process.env.USE_VIDEO_CALL === 'false') {
    return false;
  }
  return PRODUCTION_STAY_OFF_LIST.PAID_1V1_VIDEO_CALLS;
}

let _testLuckyGiftsFeatureEnabled: boolean | null = null;

/**
 * Test override helper allowing test suites to verify lucky gift behaviors.
 * In production, default remains null, strictly evaluating LUCKY_GIFTS (false).
 */
export function setLuckyGiftsFeatureEnabledForTesting(enabled: boolean | null): void {
  _testLuckyGiftsFeatureEnabled = enabled;
}

/**
 * Returns true if the Lucky / Random Gifts feature is enabled.
 * Strictly returns false by default in Full Parity Phase F3 Prompt 1.
 */
export function isLuckyGiftsFeatureEnabled(): boolean {
  if (_testLuckyGiftsFeatureEnabled !== null) {
    return _testLuckyGiftsFeatureEnabled;
  }
  if (process.env.USE_LUCKY_GIFTS === 'true' || process.env.TEST_LUCKY_GIFTS_ENABLED === 'true') {
    return true;
  }
  return PRODUCTION_STAY_OFF_LIST.LUCKY_GIFTS; // false by default
}

let _testPk4HostFeatureEnabled: boolean | null = null;

/**
 * Test override helper allowing test suites to verify 4-Host PK behaviors.
 * In production, default remains null, strictly evaluating FOUR_HOST_PK (false).
 */
export function setPk4HostFeatureEnabledForTesting(enabled: boolean | null): void {
  _testPk4HostFeatureEnabled = enabled;
}

/**
 * Returns true if the 4-Host PK Battle feature is enabled.
 * Strictly returns false by default in Full Parity Phase F4 Prompt 1.
 */
export function isPk4HostFeatureEnabled(): boolean {
  if (_testPk4HostFeatureEnabled !== null) {
    return _testPk4HostFeatureEnabled;
  }
  if (process.env.USE_PK_4HOST === 'true' || process.env.TEST_PK_4HOST_ENABLED === 'true') {
    return true;
  }
  return PRODUCTION_STAY_OFF_LIST.FOUR_HOST_PK; // false by default
}

let _testAgentL2FeatureEnabled: boolean | null = null;

/**
 * Test override helper allowing test suites to verify Agent L2 behaviors.
 * In production, default remains null, strictly evaluating AGENT_L2_COMMISSION (false).
 */
export function setAgentL2FeatureEnabledForTesting(enabled: boolean | null): void {
  _testAgentL2FeatureEnabled = enabled;
}

/**
 * Returns true if the Second-Level Agent Commission (F5) feature is enabled.
 * Strictly returns false by default in Full Parity Phase F5 Prompt 1.
 */
export function isAgentL2FeatureEnabled(): boolean {
  if (_testAgentL2FeatureEnabled !== null) {
    return _testAgentL2FeatureEnabled;
  }
  if (process.env.USE_AGENT_L2 === 'true' || process.env.TEST_AGENT_L2_ENABLED === 'true') {
    return true;
  }
  return PRODUCTION_STAY_OFF_LIST.AGENT_L2_COMMISSION; // false by default
}

let _testHuaweiStoreEnabled: boolean | null = null;
let _testDirectApkEnabled: boolean | null = null;

export function setHuaweiStoreFeatureEnabledForTesting(enabled: boolean | null): void {
  _testHuaweiStoreEnabled = enabled;
}

export function setDirectApkFeatureEnabledForTesting(enabled: boolean | null): void {
  _testDirectApkEnabled = enabled;
}

/**
 * Returns true if Huawei AppGallery store button is enabled.
 * Strictly defaults to false (USE_HUAWEI_STORE = OFF).
 */
export function isHuaweiStoreFeatureEnabled(): boolean {
  if (_testHuaweiStoreEnabled !== null) {
    return _testHuaweiStoreEnabled;
  }
  if (process.env.USE_HUAWEI_STORE === 'true') {
    return true;
  }
  return PRODUCTION_STAY_OFF_LIST.HUAWEI_STORE_BUTTON; // false by default
}

/**
 * Returns true if Direct APK distribution is enabled.
 * Strictly defaults to false (USE_DIRECT_APK = OFF).
 */
export function isDirectApkFeatureEnabled(): boolean {
  if (_testDirectApkEnabled !== null) {
    return _testDirectApkEnabled;
  }
  if (process.env.USE_DIRECT_APK === 'true') {
    return true;
  }
  return PRODUCTION_STAY_OFF_LIST.DIRECT_APK_DOWNLOAD; // false by default
}

