# POPO LIVE S0 — MASTER ENVIRONMENT MATRIX
## Development, Staging & Production Configuration Matrix

**Date:** 2026-11-26  
**Auditor:** Principal DevOps Architect & Release Manager  
**Version:** 1.0 (Phase S0 Inventory & Environment Matrix)  
**Standard Compliance:** POPO-LIVE-FINAL-WORKING-PLAN.pdf (Pages 2 & 5)  

---

## 1. CENTRAL ENVIRONMENT & TARGETS SUMMARY

| Tier | Base URL (Web) | Base URL (Mobile API) | Database URL | WebSocket Target | Status |
|---|---|---|---|---|---|
| **Development** | `http://localhost:3000` | `http://10.0.2.2:3000` / `http://localhost:3000` | Local PostgreSQL `127.0.0.1:55432/nordleads?schema=popolive` | `ws://localhost:4001` | Active |
| **Staging** | `https://staging.popolive.com` | `https://staging.popolive.com` | Staging SSL PostgreSQL | `wss://staging-ws.popolive.com` | Pre-Configured |
| **Production** | `https://kigolive.com` | `https://kigolive.com` | Production SSL PostgreSQL | `wss://ws.popolive.com` | Target S8 |

---

## 2. COMPREHENSIVE FEATURE FLAG & MODULE MATRIX

| # | Feature / Module | Flutter Flag (`api_config.dart`) | Web Flag (`.env` / `NEXT_PUBLIC_*`) | Current Observed Dev | Dev Target (after S1/S2/S5) | Staging Target | Production Target (after S8) | Required Approval | Verification Status |
|---|---|---|---|---|---|---|---|---|---|
| **1** | **Live Rooms** | `USE_LIVE_API` | `NEXT_PUBLIC_USE_LIVE_API` | `false` | **TRUE** (after S1) | `true` | **TRUE** | Build Lead | Verified in S0 |
| **2** | **Party (9-Seat)** | `USE_PARTY_API` | `NEXT_PUBLIC_USE_PARTY_API` | `false` (Web: `true`) | **TRUE** (after S1) | `true` | **TRUE** | Build Lead | Verified in S0 |
| **3** | **Chat & Messaging** | `USE_MESSAGE_API` | `NEXT_PUBLIC_USE_MESSAGE_API` | `true` | **TRUE** | `true` | **TRUE** | Core | Verified in S0 |
| **4** | **Square Feed & Posts** | `useSquareApi` (`USE_MESSAGE_API`) | `NEXT_PUBLIC_USE_MESSAGE_API` | `true` | **TRUE** | `true` | **TRUE** | Core | Verified in S0 |
| **5** | **Economy (Coins/Points/Gifts)**| `USE_ECONOMY_API` | `NEXT_PUBLIC_USE_ECONOMY_API` | `true` | **TRUE** | `true` | **TRUE** | Core Finance | Verified in S0 |
| **6** | **VIP Membership** | `USE_VIP_API` | `NEXT_PUBLIC_USE_VIP_API` | `true` | **TRUE** | `true` | **TRUE** | Core | Verified in S0 |
| **7** | **Store & Bag** | `USE_STORE_API` | `NEXT_PUBLIC_USE_STORE_API` | `true` | **TRUE** | `true` | **TRUE** | Core | Verified in S0 |
| **8** | **Community (FanClub, Guardian)**| `USE_COMMUNITY_API` | `NEXT_PUBLIC_USE_COMMUNITY_API` | `true` | **TRUE** | `true` | **TRUE** | Core | Verified in S0 |
| **9** | **Final (Centers, Settings, Me)** | `USE_FINAL_API` | `NEXT_PUBLIC_USE_FINAL_API` | `true` (Web: `false`) | **TRUE** (after S1) | `true` | **TRUE** | Core | Verified in S0 |
| **10** | **Realtime WebSocket** | `USE_REAL_WEBSOCKET` | `NEXT_PUBLIC_USE_REAL_WEBSOCKET` | `false` | **TRUE** (after S2) | `true` | **TRUE** | Realtime Lead | Verified in S0 |
| **11** | **Near / GPS Discovery** | `USE_NEAR_API` | `NEAR_FEATURE_ENABLED` | `true` | **TRUE** (after S5) | `true` | **TRUE** | Client Sign-off | Verified in S0 |
| **12** | **Paid 1-to-1 Video Call** | `USE_VIDEO_CALL_API` | `PAID_1V1_VIDEO_CALLS` | `true` | **TRUE** (after S5) | `true` | **TRUE** | Client Sign-off | Verified in S0 |
| **13** | **Lucky / Random Gifts** | `USE_LUCKY_GIFTS_API` | `LUCKY_GIFTS` | `false` | **TRUE** (after S5) | `true` | **TRUE** | Client Sign-off | Verified in S0 |
| **14** | **4-Host PK Battles** | `USE_PK_4HOST_API` | `FOUR_HOST_PK` | `true` | **TRUE** (after S5) | `true` | **TRUE** | Client Sign-off | Verified in S0 |
| **15** | **Agent L2 Commission** | `USE_AGENT_L2_API` | `AGENT_L2_COMMISSION` | `true` | **TRUE** (after S5) | `true` | **TRUE** | Finance Lead | Verified in S0 |
| **16** | **Huawei AppGallery** | `USE_HUAWEI_STORE` | `HUAWEI_STORE_BUTTON` | `false` | `false` | Decision Dependent | Follows S6 Signed YES | Written Approval | Gated (PENDING) |
| **17** | **Signed Direct APK** | `USE_DIRECT_APK` | `DIRECT_APK_DOWNLOAD` | `false` | `false` | Decision Dependent | Follows S6 Signed YES | Written Approval | Gated (PENDING) |

---

## 3. PRODUCTION & SANDBOX PROVIDERS MATRIX

| Provider Domain | Flutter Flag | Web / API Flag | Development / Staging Target | Production Target | Current Credential Status |
|---|---|---|---|---|---|
| **OTP / SMS** | `USE_REAL_OTP` | `USE_REAL_OTP` | **SANDBOX TRUE** (Mock/Twilio Dev) | **TRUE** (Twilio Verified) | Sandbox Configured / Real Credentials Pending |
| **Media / Storage** | `USE_REAL_STORAGE` | `USE_REAL_STORAGE` | **SANDBOX TRUE** (Local/Dev R2) | **TRUE** (Cloudflare R2) | Sandbox Configured / Production Bucket Target |
| **Live RTC Media** | `USE_REAL_MEDIA` | `USE_REAL_MEDIA` | **SANDBOX TRUE** (Agora Test App) | **TRUE** (Agora Production App) | Dev Testing Configured / Production Key Pending |
| **Party Voice RTC** | `USE_REAL_PARTY_MEDIA` | `USE_REAL_PARTY_MEDIA` | **SANDBOX TRUE** (Agora Party App) | **TRUE** (Agora Production App) | Dev Testing Configured / Production Key Pending |
| **Payments / Topup** | `USE_REAL_PAYMENTS` | `USE_REAL_PAYMENTS` | **SANDBOX TRUE** (Stripe/JazzCash Test) | **TRUE** (Stripe Live / Webhook) | Sandbox Orders Supported / Production Secret Pending |
| **Push Notifications** | `USE_REAL_PUSH` | `USE_REAL_PUSH` | **SANDBOX TRUE** (Firebase Test) | **TRUE** (FCM Production) | Local Dispatch Verified / Production FCM Pending |
| **KYC Identity** | `USE_REAL_KYC` | `USE_REAL_KYC` | **SANDBOX TRUE** (Sumsub/Persona Test) | **TRUE** (Sumsub Production) | Mock Flow Complete / Live App Token Pending |
| **Agent Payouts** | `USE_REAL_PAYOUT` | `USE_REAL_PAYOUT` | **SANDBOX TRUE** (B11 Sandbox Mock) | **TRUE** (Raast / Bank Transfer) | Ledger Settle Verified / Live Banking Pending |
| **Admin Authorization**| `USE_REAL_ADMIN` | `USE_REAL_ADMIN` | **SANDBOX TRUE** (Staff / Secret Key) | **TRUE** (Staff Role Check) | Verified (`requireGiftAdmin` in route) |

---

## 4. PHASE TRANSITION SCHEDULE

1. **Current S0 State:** Baseline inventory sealed, 73/73 migrations applied, zero destructive SQL, seed clean.
2. **After S1 (Core Frontend Working Cutover):** `USE_LIVE_API`, `USE_PARTY_API`, and `USE_FINAL_API` flipped to `TRUE`.
3. **After S2 (WebSocket & Chat Polish):** `USE_REAL_WEBSOCKET` flipped to `TRUE`.
4. **After S5 (Full Parity Completion):** `USE_LUCKY_GIFTS` enabled, all F1-F5 modules fully ON in staging.
5. **After S6 (Distribution Decisions):** Huawei and Direct APK activated only if formal YES is signed.
6. **After S8 (Final Production Cutover):** Full production release deployment with live provider keys and signed release sign-off.
