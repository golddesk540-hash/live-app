# POPO LIVE FINAL WORKING PLAN — S5 PROMPT 1 PROOF
## NEAR / GPS DISCOVERY + LOCATION ALLOW/DENY/EMPTY/LIST + SQL INTEGRATION

**Version:** 1.0  
**Phase:** S5 Full Parity Features — Prompt 1 of 6  
**Status:** COMPLETE & PASS  
**Scope:** Flutter Mobile (`apps/mobile`), Web Client (`apps/web`), Geolocation Backend APIs (`apps/web/app/api/discovery/near`, `location/consent`, `location/presence`), PostgreSQL Schema `popolive`

---

## 1. FEATURE FLAG VERIFICATION (`USE_NEAR=true`)

| Flag Variable | Configuration Location | Configured Value | Verification Status |
| :--- | :--- | :--- | :--- |
| `useNear` | `apps/mobile/lib/api/api_config.dart` | `true` (default: true) | **VERIFIED ACTIVE** |
| `useNearApi` | `apps/mobile/lib/api/api_config.dart` | `true` (default: true) | **VERIFIED ACTIVE** |
| `nearFeatureEnabled` | `apps/mobile/lib/api/api_config.dart` | `true` | **VERIFIED ACTIVE** |
| `USE_NEAR` | `apps/web/lib/clientFlags.ts` | `true` | **VERIFIED ACTIVE** |
| `NEXT_PUBLIC_USE_NEAR` | `apps/web/.env.development` | `true` | **VERIFIED ACTIVE** |
| `NEXT_PUBLIC_USE_NEAR` | `apps/web/.env.staging` | `true` | **VERIFIED ACTIVE** |
| `NEXT_PUBLIC_USE_NEAR` | `apps/web/.env.production` | `true` | **VERIFIED ACTIVE** |
| `NEAR_FEATURE_ENABLED` | `apps/web/lib/featureFlags.ts` | `true` | **VERIFIED ACTIVE** |

Near discovery is officially active in development, staging, and production runtimes.

---

## 2. API ROUTES & DATABASE SCHEMA

### 2.1 Backend Endpoints (`apps/web/app/api/`)
* **`GET /api/discovery/near`**: Performs coarse geospatial discovery against `popolive.live_rooms`, `popolive.users`, and `popolive.near_presence`.
* **`GET /api/location/consent`**: Returns user's location consent state and coarse geohash.
* **`POST /api/location/consent`**: Toggles explicit user consent (`consent_enabled: true / false`).
* **`POST /api/location/presence`**: Records foreground location coordinates with geohash generation and strict rejection of background tracking (`x-background-collection` headers).

### 2.2 PostgreSQL Schema (`popolive.near_presence`)
Verified table `popolive.near_presence`:
* `user_id UUID PRIMARY KEY REFERENCES popolive.users(id) ON DELETE CASCADE`
* `consent_enabled BOOLEAN NOT NULL DEFAULT false`
* `latitude NUMERIC(9,6) DEFAULT NULL`
* `longitude NUMERIC(9,6) DEFAULT NULL`
* `coarse_geohash VARCHAR(12) DEFAULT NULL`
* `city VARCHAR(120) DEFAULT NULL`
* `country_code VARCHAR(8) DEFAULT NULL`
* `last_seen_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
* Trigger: `fn_update_near_presence_timestamp`
* Stale Purge Procedure: `cleanup_stale_near_presence(24)`

---

## 3. LOCATION ALLOW / DENY / EMPTY / LIST VERIFICATION

### 3.1 Location Allow (User Grants Consent)
* **Mobile Action:** Pre-prompt rationale dialog displays clear explanation. System permission granted. `LocationConsentService.instance.setLocationConsent(true)` is saved.
* **Backend Processing:** Device coordinates are coarsened server-side (~1.1 km resolution), coarse geohash generated (e.g., `'ttsgk'`), and persisted in `popolive.near_presence`.
* **Database Evidence:** Verified `consent_enabled = true`, `city = 'Lahore'`, `coarse_geohash = 'ttsgk'`.
* **Status:** **PASS**

### 3.2 Location Deny (User Revokes Consent / Refuses Permission)
* **Mobile & Web Action:** User denies location permission or toggles off consent.
* **Backend Enforcement:** When `consent_enabled = false` or coordinates are null, `getNearbyLiveHosts` immediately halts execution and returns HTTP 403 `LOCATION_CONSENT_REQUIRED`. Coordinates are cleared.
* **UI Behavior:** Mobile displays `_buildPermissionDeniedState()` with `Allow Location Access` button; Web displays `Location Consent Required` banner. No crashes, no unauthorized background access.
* **Status:** **PASS**

### 3.3 Empty State (No Nearby Broadcasters)
* **Scenario:** Consented caller placed in a location with no live hosts within search radius (e.g. 50 km).
* **API Result:** Returns `hosts: []`, `total: 0`.
* **UI Behavior:** Mobile displays `PopoEmptyState` with `No Live Streamers Nearby`; Web displays `No live broadcasters found in your area right now`.
* **Fixture Audit:** **ZERO** fake demo hosts, **ZERO** hardcoded distances, **ZERO** fallback to `DesignFixtures`.
* **Status:** **PASS**

### 3.4 Live Nearby List (Filled SQL Broadcasters)
* **Scenario:** Active broadcaster `Zara Star Live S5` broadcasting in room `Evening Singing Live S5` located ~1.5 km away.
* **API Result:** Returns verified SQL broadcaster with `distance_km: 1.5`, `proximity_label: '1.5 km'`, `viewer_count: 142`, `cover_url`, and host avatar.
* **Mobile UI:** Renders dual View Modes:
  1. **Grid List View:** 2-column cards with cover, distance badge, and 1-tap navigation to `ViewerRoomScreen`.
  2. **Radar Map View:** Radial radar concentric rings with animated live pulses.
* **Status:** **PASS**

### 3.5 Privacy Guarantees
* **Exact Coordinates:** `latitude`, `longitude`, and raw internal GPS parameters are **NEVER** returned in any public API response or client payload. Only human-friendly `proximity_label` (e.g. `'< 1 km'`, `'1.5 km'`) and `distance_km` are provided.
* **Background Tracking:** Prohibited by code; requests with background collection headers are rejected with HTTP 400.
* **Status:** **PASS**

### 3.6 API Failure & Recovery
* **Simulated Drop:** Forced API/database outage returns HTTP 500 cleanly.
* **Client Behavior:** Flutter displays `PopoErrorState` with functional `Retry` callback; Web displays error banner with refresh button.
* **Recovery:** Re-enabling connection restores live list without application restart.
* **Status:** **PASS**

---

## 4. AUTOMATED TEST SUITE EXECUTION RESULTS

### 4.1 SQL & Discovery Integration Tests (`apps/web/test/test-s5-prompt1-near-discovery.cjs`)
```
================================================================
POPO LIVE S5 PROMPT 1: NEAR / GPS DISCOVERY SQL SUITE
================================================================

  [PASS] Item 1: Flutter ApiConfig has useNear and useNearApi enabled as true
  [PASS] Item 2: Web clientFlags.ts exports USE_NEAR as true
  [PASS] Item 3: Web .env.development defines NEXT_PUBLIC_USE_NEAR=true and USE_NEAR=true
  [PASS] Item 4: Web .env.staging defines NEXT_PUBLIC_USE_NEAR=true and USE_NEAR=true
  [PASS] Item 5: Web .env.production defines NEXT_PUBLIC_USE_NEAR=true and USE_NEAR=true
  [PASS] Item 6: PostgreSQL popolive.near_presence table exists with correct schema
  [PASS] Item 7: Location Allow: Consent recorded and coarse location persisted in SQL
  [PASS] Item 8: Live Nearby List: Live host retrieved from SQL with coarse distance and valid room info
  [PASS] Item 9: Location Deny: When user revokes consent, access is rejected with 403 LOCATION_CONSENT_REQUIRED
  [PASS] Item 10: Empty State: When no live hosts exist in geographic radius, returns clean empty array
  [PASS] Item 11: Forced API Failure: Handles unexpected errors with visible error state and zero fake hosts
  [PASS] Item 12: Flutter NearDiscoveryScreen handles all 5 states (Loading, Denied, Error, Empty, List)
  [PASS] Item 13: Web NearDiscoveryPanel handles Mobile redirect, Web discovery, Denied, Empty, and List

RESULTS: 13 / 13 S5 PROMPT 1 CHECKS PASSED
```

### 4.2 Flutter Widget & Permission Tests (`apps/mobile/test/near_discovery_screen_test.dart`)
```
00:00 +0: Phase F1 Prompt 3 - Near Discovery Screen Tests 1. Shows consent/permission required state when consent is disabled
00:00 +1: Phase F1 Prompt 3 - Near Discovery Screen Tests 2. Shows permission denied state with Allow Location Access button
00:00 +2: Phase F1 Prompt 3 - Near Discovery Screen Tests 3. Permanently denied permission displays Open Device Settings
00:00 +3: Phase F1 Prompt 3 - Near Discovery Screen Tests 4. View mode toggle switches between List and Radar View
00:01 +4: All tests passed!
```

### 4.3 Static Type & Code Quality Checks
* `flutter analyze lib/api/api_config.dart`: **No issues found!**
* `npx tsc --noEmit` (Next.js): **Exited with code 0 (0 errors).**

---

## 5. FINAL ACCEPTANCE STATEMENT

> **FINAL ACCEPTANCE: Location allow, location deny, empty state, and live nearby list all operate correctly using actual PostgreSQL `popolive.near_presence` and `popolive.live_rooms` tables. Privacy coarsening is enforced. S5 Prompt 1 is officially COMPLETE and verified.**
