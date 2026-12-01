# K0 / Document 01 — Official Product Definition

> **Phase:** K0 — Master Product Definition & Brand Lock  
> **Document ID:** `K0-DOC-01`  
> **Date:** 1 December 2026  
> **Status:** DRAFT — Awaiting Formal Stakeholder Approval  

---

## 1. Core Product Identity

| Attribute | Locked Specification |
|---|---|
| **Public Product Name** | **Kigio Live** *(subject to Decision `K0-DEC-01` regarding attached graphic spelling `Kigo LIVE` vs `Kigio Live`)* |
| **Official Website / Domain** | `https://kigolive.com` |
| **Product UX Target** | Poppo-class same-to-same functional density, navigation topology, and interaction workflows (100% original Kigio brand presentation; zero Poppo IP copying) |
| **Visual System** | Approved **Purple Design Kit** (`bgPage #F4F0FA`, `bgSurface #FFFFFF`, `primary #7B2BFF`, `primaryDeep #5B1FD6`, `ctaGradient #9B4DFF -> #6A1BFF`) |

---

## 2. Target Platforms & Distribution Surfaces

1. **Android Mobile (`apps/mobile`)**
   - Full-featured native Flutter application (Live Host Studio, Live Viewer, 9-Seat Party, 1v1 & 4-Host PK, Virtual Gifts & Lucky Rolls, 1:1 Paid Video Call, Square Social Feed, Real-time Messages, Wallet/Coins/Points, VIP/Store/Medals, Agency L1/L2, Daily Host Tasks).
   - Current Package / Bundle ID: `com.popolive.app` (internal identifier; store listing rename decision tracked in `K0-DEC-05`).
2. **Web Application (`apps/web`)**
   - Marketing landing pages, legal/policy pages, coin store/top-up, agency & creator portals, `/download`, and thin `/live` discovery + viewer shell (`DiscoveryShell`).
3. **Responsive Web (RWD)**
   - Breakpoints locked at **375px** (mobile browser), **768px** (tablet), and **1280px+** (desktop).
4. **Supported APK Distribution**
   - Subject to formal **K7** sign-off (`USE_HUAWEI_STORE`, `USE_DIRECT_APK`, and SHA-256 verification rules in `apps/web/lib/storeDistribution.ts`).

---

## 3. Architecture & Economy Locks (Preserved As-Is)

- **Single HTTP Backend:** `apps/web/app/api` backed by PostgreSQL (`popolive` schema, migrations `001`–`073`). No second HTTP backend allowed.
- **Realtime Transport:** `apps/api` WebSocket server for live chat, gifts, PK state, and party seat synchronization.
- **Locked Economy & Safety Rules:**
  - Host gift share: **70%**
  - Go-live wealth gate: **Lv.5**
  - Age gate: **18+**
  - Party audio lounge capacity: **9 seats** (1 host seat + 8 guest seats)
- **Fail-Fast Principle:** Whenever a module or real provider flag is `true`, errors must surface visibly rather than silently falling back to fixtures or mock success.

---

## 4. Internal Naming Separation

- Internal repository paths, database schema (`popolive`), Dart package/theme class names (`PopoTheme`, `PopoStrings`, `PopoTopHeader`), and backend identifiers remain intact to avoid risky architectural churn during cutover.
- **100% of user-facing strings, titles, metadata, emails, logos, headers, splash screens, and store listings** must present **Kigio Live** (Gate **B1**).
