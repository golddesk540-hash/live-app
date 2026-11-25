# POPO LIVE: FULL PARITY MASTER IMPLEMENTATION PLAN (F0–F7)
**Document:** POPO LIVE FULL PARITY · v1.0 CLIENT PACK · CONFIDENTIAL  
**Date:** 22 November 2026 / November 2026  
**Status:** **ACTIVE & SCHEDULED (Follows Backend B0–B12 Completion)**  
**Target:** 100% Feature Parity with Poppo-Class Live Streaming Platforms under Popo Live Brand

---

## 1. SEEDHA MATLAB (Core Executive Directive)

> **"Pehle Backend + Realtime (B0-B12) complete karo. Phir yeh plan: Near, video call, lucky gifts, 4-host PK, agent L2, Huawei, aur APK policy — sab on. Unka logo/art copy nahi. Feature complete, brand apna."**

Backend Phases B0–B12 have formally completed and passed all 12 official proof walks. The previous "Stay-Off List" that kept high-complexity monetization and location features disabled is now formally withdrawn. Phase F0–F7 unlocks every single feature to achieve total Poppo-class feature completeness.

---

## 2. ORDER OF WORK & ROADMAP

```mermaid
graph TD
  B12[Phase B0–B12: Backend Core + WebSocket + Providers] -->|COMPLETED & PASS| F0[Phase F0: Lock the Unlock & Extend Fixtures]
  F0 --> F1[Phase F1: Near / GPS Discovery]
  F1 --> F2[Phase F2: Paid 1-to-1 Video Call]
  F2 --> F3[Phase F3: Lucky / Random Gifts]
  F3 --> F4[Phase F4: 4-Host PK Launch]
  F4 --> F5[Phase F5: Second-Level Agent Commission L2]
  F5 --> F6[Phase F6: Store Buttons & APK Decision]
  F6 --> F7[Phase F7: Full Product Proof & Release Cleanup]
```

| Order | Plan | Scope & Result | Status |
| :---: | :--- | :--- | :---: |
| **1** | Design Completion + Design Remaining | Every core screen designed on fixtures | **DONE** |
| **2** | Web-App Split | Web thin, phone product, admin desk | **DONE** |
| **3** | Backend + Realtime B0–B12 | Core modules on PostgreSQL + WebSocket + providers | **DONE (100% Passed)** |
| **4** | **This Full Parity F0–F7** | Near, video call, lucky gifts, 4-host PK, agent L2, stores/APK | **NEXT / IN-PROGRESS** |

---

## 3. WHAT EARLIER PLANS LEFT OFF (THE UNLOCK MATRIX)

| Feature | Prior State (B0–B12) | Target State (Full Parity F0–F7) |
| :--- | :--- | :--- |
| **Near / GPS people** | `NEAR_FEATURE_ENABLED = false` | **ON:** Map/list of nearby live hosts with distance, permission flow, and coarse geohash |
| **Paid 1-to-1 video call** | Disabled screens only (`video_call_disabled`) | **ON:** Rate card, wallet check, call request, ringing, 1-to-1 Agora video, end summary, call history |
| **Lucky / random gifts** | Locked off in store rules | **ON:** Catalog items with server-side roll, prize pool, max return, and transparent ledger rules |
| **4-host PK** | Unlabeled / unreachable | **ON:** 4 hosts, 4 score lanes, stored battle result, and winner boost |
| **Second-level agent commission** | Not launched (L1 only) | **ON:** L2 agency tree and commission ledger in `finance_rules` (`agent_l1_percent`, `agent_l2_percent`) |
| **Huawei AppGallery button** | Removed from thin web | **ON:** Homepage + Download page button with official Popo Live listing |
| **Direct APK path** | Download FAQ says no APK | **ON:** Signed APK download with version and SHA-256 checksum on `/download` |

---

## 4. RULES FOR FULL PARITY

1. **Unified Stack Architecture:**
   - Both Flutter Mobile and Next.js Web call `apps/web/app/api`.
   - Single PostgreSQL schema: `popolive`.
   - Real-time bidirectional events via `apps/api` WebSocket server (`popolive-ws`).
   - Strictly NO second HTTP backend.
2. **Deterministic Staging & Test Discipline:**
   - Each feature follows: Design fixture first (filled / empty / error) -> PostgreSQL migration + API -> Feature flag enabled.
   - Failures stay visible. Zero silent fixture fallbacks when a flag is active.
3. **Invariable Economy Locks:**
   - Host gift share remains 70% on normal catalog gifts.
   - Wealth level 5 required to go live.
   - Strict age 18+ enforcement.
   - Exactly 9 party room seats.
   - Lucky gifts operate under their dedicated server-authoritative ledger rules.
4. **Transparent User Balances:**
   - Admin can configure platform rates, but end users must see real-time balance updates immediately after every transaction.
5. **Brand Sovereignty (Still Never In Scope):**
   - Strictly NO copying Poppo's trademark, logo, mascot, gift animations, host photos, or campaign creatives.
   - All assets, designs, copy, and icons remain original Popo Live brand assets.

---

## 5. DETAILED PHASE BREAKDOWN (F0 TO F7)

### PHASE F0: Lock the Unlock and Extend Fixtures
- **Objective:** Officially withdraw the stay-off list and introduce all 7 feature flags and mock fixtures without exposing unfinished features to the public.
- **Flags Introduced (Default `false`):**
  1. `USE_NEAR`
  2. `USE_VIDEO_CALL`
  3. `USE_LUCKY_GIFTS`
  4. `USE_PK_4HOST`
  5. `USE_AGENT_L2`
  6. `USE_HUAWEI_STORE`
  7. `USE_DIRECT_APK`
- **Deliverables:**
  - `apps/web/lib/featureFlags.ts`: Prepare `NEAR_FEATURE_ENABLED` and the 7 `USE_*` flags.
  - `apps/mobile/lib/api/api_config.dart`: Add the seven `USE_*` flags.
  - `design_fixtures.dart` & `designFixtures.ts`: Add sample data for Near people, video-call sessions, lucky gift items, 4-host PK room, L2 agent tree, and store buttons.
  - Video stubs: Retain `video_call_disabled_screen` and `VideoCallDisabledScreen` until Phase F2 replaces them.
- **Done When:** Fixtures and flags exist cleanly. No stay-off feature is public yet.

---

### PHASE F1: Near / GPS Discovery
- **Objective:** Enable location-based discovery of nearby live streamers and users with privacy-first permissions.
- **Database Migration:**
  - Table: `popolive.near_presence` or `popolive.user_locations` (columns: `user_id`, `latitude`, `longitude`, `geohash`, `city`, `country`, `consent_given`, `last_seen_at`).
  - Strict privacy: No background location tracking without explicit user consent. Coarse location support.
- **API Endpoint:**
  - `GET /api/discovery/near` -> Returns nearby live hosts when `NEAR_FEATURE_ENABLED = true`. Handles permission-denied, empty list, and distance sorting.
- **Client Integration:**
  - Mobile: Near tab/button on Explore/discovery screen opening list & radar map.
  - Web: Near discovery panel / mobile app sheet banner.
- **Done When:** With location permission allowed, nearby live hosts appear from PostgreSQL; denied and empty states render gracefully.

---

### PHASE F2: Paid 1-to-1 Video Call
- **Objective:** Launch real-time 1-to-1 private video calling between users and broadcasters with per-minute coin billing.
- **Database Migration:**
  - Tables: `popolive.video_call_rates` (host rates per minute), `popolive.video_call_sessions` (session state, channel name, participants, started_at, ended_at), `popolive.video_call_charges` (minute-by-minute coin debits).
- **Media Engine:**
  - `apps/api/src/media`: 1-to-1 Agora RTC tokens separate from multi-viewer live rooms.
- **API Endpoints (`/api/video-call/*`):**
  - `GET /rates`: Retrieve host call rates.
  - `POST /request`: Initiate call request (validates caller balance >= 1 min).
  - `POST /respond`: Host accepts or rejects.
  - `POST /heartbeat`: Periodic per-minute atomic ledger deduction. If coins deplete, disconnect call.
  - `POST /end`: End session and compute final billing summary.
  - `GET /history`: View past video call sessions.
- **Client UI:**
  - Replace disabled screens in `apps/mobile/lib/screens/video_call/` with live rate card, ringing screen, Agora video viewport, end summary, and call logs.
  - Toggle `USE_VIDEO_CALL = true`.
- **Done When:** Two users complete a paid 1-to-1 video call; coins deduct per minute in SQL; call history logs correctly.

---

### PHASE F3: Lucky / Random Gifts
- **Objective:** Introduce randomized return gifts where senders have a probability-based chance of winning bonus coins.
- **Catalog & Odds Configuration:**
  - Add lucky gift rows to catalog with odds table, prize multipliers (e.g. 10x, 50x, 500x), prize pool reserve, and maximum return limits.
  - Server-side cryptographically secure RNG roll decides outcome; client never dictates result.
- **Ledger Architecture:**
  - Debit sender coins -> Calculate lucky return -> Credit sender return (if won) -> Calculate host share according to `finance_rules` (`lucky_gift_host_share_percent`).
- **Client UI:**
  - Lucky gift badge on gift sheet, win multiplier animations, win/loss history tab, and transparent fair-play rules modal.
  - Toggle `USE_LUCKY_GIFTS = true`.
- **Done When:** Users send lucky gifts repeatedly; PostgreSQL confirms atomic debit, server roll, credit return, and immutable audit logs.

---

### PHASE F4: 4-Host PK Launch
- **Objective:** Expand battle system from 1v1 PK to 4-host simultaneous battle royale with 4 score tracks.
- **Database Schema:**
  - Enhance `popolive.pk_battles` with `battle_type = '4_host'`, host slots 1–4, and per-lane score tracking.
- **Real-Time WebSocket Events:**
  - Broadcast 4-lane score updates, timer sync, and multi-host gift animations via `popolive-ws`.
- **Client UI:**
  - 4-host split screen video layout, 4-lane progress bars, invitation management, and winner celebration boost.
  - Toggle `USE_PK_4HOST = true`.
- **Done When:** Four hosts complete a stored 4-host PK battle with live score sync and authoritative SQL result.

---

### PHASE F5: Second-Level Agent Commission (L2 Agency Tree)
- **Objective:** Enable multi-tier agency commissions where master agencies earn from sub-agencies and hosts.
- **Hierarchy:**
  - Master Agent (L1) -> Sub-Agent (L2) -> Broadcaster / Host.
- **Commission Ledger:**
  - Define `agent_l1_percent` and `agent_l2_percent` in `popolive.finance_rules`.
  - When host earns gifts or coin seller transacts, automatically credit L1 and L2 commission rows in `popolive.agent_earnings`.
- **Builder Center UI:**
  - Mobile & Web Builder Center displays hierarchical agency tree, L1 earnings, and L2 earnings breakdown.
  - Withdrawals flow through verified KYC/payout pipeline from B11.
  - Toggle `USE_AGENT_L2 = true`.
- **Done When:** A host earning creates synchronized L1 and L2 commission rows matching the rules table.

---

### PHASE F6: Store Buttons (Google Play, App Store, Huawei AppGallery, APK)
- **Objective:** Complete all download and distribution channels across web and mobile.
- **Deliverables:**
  - Homepage & `/download` page: Google Play, Apple App Store, and Huawei AppGallery buttons enabled (`USE_HUAWEI_STORE = true`).
  - Direct Signed APK: If `USE_DIRECT_APK = true`, serve signed APK with version number, changelog, and SHA-256 checksum on `/download`; update FAQ accordingly.
  - Assets: All store listings and badges use original Popo Live branding.
- **Done When:** Store links and APK downloads match official signed decisions without placeholder links.

---

### PHASE F7: Full-Product Proof, Release Audit & Staging Cutover
- **Objective:** Final end-to-end verification of all core modules (B0–B12) + full parity extensions (F1–F6) on Staging and Production.
- **The 9 Official Parity Proof Walks:**
  1. **Walk 1 (Prerequisite):** Backend B0–B12 twelve walks already verified and passing.
  2. **Walk 2 (F0):** Fixtures and flags ready; public product safe and unchanged.
  3. **Walk 3 (Near):** GPS allow / deny / empty / live list verified from SQL.
  4. **Walk 4 (Video Call):** Paid 1-to-1 video call completes; coins deduct per minute; history persisted.
  5. **Walk 5 (Lucky Gifts):** Server roll, atomic ledger debit/credit, host/viewer balances correct.
  6. **Walk 6 (4-Host PK):** Four hosts, 4 score tracks, stored public result.
  7. **Walk 7 (Agent L2):** L1 + L2 commission rows match `finance_rules`.
  8. **Walk 8 (Stores & APK):** Play Store, App Store, Huawei, and APK downloads verified.
  9. **Walk 9 (Full Sweep):** Core + F features on staging with real flags on; zero fake names; zero silent failures.
- **Done When:** All 9 proof walks pass on Staging with production sign-off.

---

## 6. DEFINITION OF DONE

Popo Live is declared **100% Feature-Complete** when:
1. **Backend B12** is verified and passing (COMPLETED).
2. **Full Parity F7** is verified and all 9 proof walks pass.
3. Every Poppo-class job works on Popo Live brand: Core Live, Party, Chat, Wallet, Me Centers, Near Discovery, Paid 1-to-1 Video Calls, Lucky Gifts, 4-Host PK, L2 Multi-tier Agency, and Signed Distribution Stores.
4. Brand assets, creatives, logos, and copy remain 100% authentic to Popo Live.
