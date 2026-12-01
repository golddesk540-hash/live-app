# KIGIO LIVE — K7 / PROMPT 01
# HUAWEI / APK CLIENT DECISION & DISTRIBUTION STRATEGY
**Phase:** K7 / Prompt 01  
**Official Package Identity:** `com.popolive.app` (`apps/mobile/android/app/build.gradle`, `apps/web/lib/storeDistribution.ts`)  

---

## 1. Official Client Decision Record

| Field | Value |
|---|---|
| **Project** | Kigio Live |
| **Phase** | K7 |
| **Decision** | **NO** (`NO — Keep Huawei AppGallery and Direct APK disabled (Google Play / App Store only)`) |
| **Approved by** | Client (`ask_question` confirmation) |
| **Approval date** | 2026-12-01 |
| **Huawei distribution** | **Disabled** (`USE_HUAWEI_STORE` = `false` / `PRODUCTION_STAY_OFF_LIST.HUAWEI_STORE_BUTTON === false`) |
| **APK distribution** | **Disabled** (`USE_DIRECT_APK` = `false` / `PRODUCTION_STAY_OFF_LIST.DIRECT_APK_DOWNLOAD === false`) |
| **Evidence** | User confirmation recorded in K7/P1 session (`2026-12-01T17:31:16+05:00`) |

---

## 2. Existing Implementation Verification (Option B — NO)
- **`apps/web/lib/featureFlags.ts`:** `PRODUCTION_STAY_OFF_LIST.HUAWEI_STORE_BUTTON` and `PRODUCTION_STAY_OFF_LIST.DIRECT_APK_DOWNLOAD` strictly default to `false`.
- **`apps/web/lib/storeDistribution.ts`:** `OFFICIAL_PACKAGE_ID = 'com.popolive.app'`; Huawei and Direct APK remain hidden when disabled.
- **`apps/web/app/download/page.tsx`:** Fetches `/api/release/stores` and hides disabled channels.
- **`apps/mobile/android/app/build.gradle`:** Android build & `com.popolive.app` identity remain intact.

**K7 / PROMPT 01 STATUS: `APPROVED NO`**
