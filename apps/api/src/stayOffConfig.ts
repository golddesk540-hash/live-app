/**
 * POPO LIVE — OFFICIAL PRODUCTION STAY-OFF LIST (API ENGINE)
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
