# K0 / Document 04 — Eight Official Acceptance Gates

> **Phase:** K0 — Master Product Definition & Brand Lock  
> **Document ID:** `K0-DOC-04`  
> **Date:** 1 December 2026  
> **Lock Rule:** Do not alter gate requirements without formal stakeholder approval.  

---

## Master Acceptance Matrix (B1–B8)

| Gate | Requirement Summary | Verifiable Pass Criteria | Target Verification Phase |
|---|---|---|---|
| **B1 — Brand** | Zero public `Popo`/`poppo` wordmarks; approved Kigio/KL mark; `kigolive.com` | Public UI grep gate returns **0** user-facing `Popo Live` / `poppo` wordmarks; headers, splash, metadata, policies, emails, and `/download` show Kigio Live branding + approved logo asset + `kigolive.com`. | K1, K9 |
| **B2 — Purple** | Zero `#FF1A6C`/`#FF1768` primary; approved purple tokens | Grep audit across `apps/mobile/lib/**` (currently 39 files) and `apps/web/components/**` + `apps/web/app/**` (currently 94 files) yields **0** `#FF1A6C`/`#FF1768` UI primaries; all screens align to locked tokens (`#F4F0FA` / `#7B2BFF`). | K2, K9 |
| **B3 — Phone** | Every Poppo-class module reachable and working with flags ON | All 12 mobile modules (Auth, Explore/Search, Near, Live Host/Viewer, Party 9-seat, PK 1v1 & 4-host, Gifts & Lucky, Video Call, Message, Square, Me/Wallet/VIP/Store, Agency L1/L2) pass tap & density checks with API flags ON. | K3, K8, K9 |
| **B4 — Web + RWD** | Marketing and `/live` usable at `375` / `768` / `1280+` | Zero horizontal overflow or clipped CTAs on `375px` (bottom tab bar, no left rail), `768px` (3-col cards), and `1280px+` (left rail + top nav + 4-col cards + side panels) across marketing, `/live`, viewer, profile, and `/download`. | K4, K9 |
| **B5 — Realtime** | Chat, gifts and seats work over WebSocket without refresh | Live room chat messages, gift send events/banners, PK score ticks, and Party 9-seat mic/join/leave updates synchronize over `apps/api` WebSocket without manual page/screen reload. | K5, K9 |
| **B6 — Providers** | Staging OTP, Agora live, Party seat and sandbox payment proven | Timestamped staging proofs logged once each with real flags ON: (1) OTP delivery & login, (2) Agora host go-live + viewer stream, (3) Party seat mic token, (4) Gift via WS, (5) Sandbox payment crediting wallet ledger. | K5, K8 |
| **B7 — Production** | Production WS/media/payment match signed go-live matrix | Production `.env` and mobile release configuration match signed go-live provider matrix (no leftover all-false template); production smoke checks pass for health, auth, live, and wallet read. | K6, K7 |
| **B8 — Proof** | 12 module walks and responsive matrix signed | All 12 end-to-end module walkthroughs + responsive screenshot matrix (`375`/`768`/`1280+` + mobile devices) documented, verified, and formally signed off. | K9 |
