# K0 / Sign-Off Deliverable 11 — Official Sprint Map Lock

> **Phase:** K0 — Responsive Matrix + Acceptance Gates + Final K0 Sign-Off (`K0 / PROMPT 05`)  
> **Document ID:** `K0-SO-03`  
> **Date:** 1 December 2026  
> **Lock Rule:** Do not change phase ownership or merge requirements without formal approval.  

---

## Locked Execution Sprints (S1–S5)

| Sprint | Phases Included | Core Execution Focus | Mandatory Exit Requirement | Acceptance Gates Verified |
|---|---|---|---|---|
| **S1** | **K0 + K1** | Lock product definition, official brand kit, purple tokens, responsive matrix & gap inventory (**K0**); execute full Web + Mobile public brand cutover (**K1**). | Public brand = **Kigio Live** everywhere visible; zero public `Popo`/`poppo`/`PL`/`po.`/`پوپو لائیو`; official logo & `kigolive.com` live across headers, splash, policies, emails, `/download`. | **B1** (Brand) |
| **S2** | **K2** | Execute full Purple Sweep across all `39` strict + `8` `Colors.pink` mobile files and `96` strict + public `pink-*` web files (`04_PINK_KILL_LIST.md`). | Zero `#FF1A6C` / `#FF1768` UI primary colors remaining; all `purple_*` Flutter & `test-purple-*` Web suites green; protected `#FF2D55` / `#FF3B30` / `bannerGradient` / gold intact. | **B2** (Purple) |
| **S3** | **K3 + K4** | Mobile same-to-same layout/density/touch-target UX polish (**K3**); Web thin-client polish & `375px` / `768px` / `1280px+` responsive matrix execution (**K4**). | Phone checklist signed (`>= 44px` touch targets, `SafeArea`, distinct loading/empty/error); Web `375`/`768`/`1280+` screenshots pass with zero overflow. | **B3** (Phone) & **B4** (Web + RWD) |
| **S4** | **K5 + K8** | Activate real Staging provider flags (`OTP`, `Agora Live`, `Party Seat`, `WebSocket`, `Sandbox Payments`) & record 5 proofs (**K5**); audit & eliminate silent fixture fallbacks when flags are ON (**K8**). | All 5 staging provider proofs timestamped; negative tests prove errors surface cleanly when API/provider fails (fail-fast enforced). | **B5** (Realtime) & **B6** (Providers) |
| **S5** | **K6 + K7 + K9** | Apply signed production flag/secret matrix to `.env.production` & release build (**K6**); record formal Huawei AppGallery & Direct APK distribution decision (**K7**); complete all **12 Module Walks** & responsive matrix sign-off (**K9**). | Production smoke checks pass; K7 config & `/download` match signed decision; all 12 module walks + brand/purple/RWD gates **100% signed off**. | **B7** (Production) & **B8** (Final Proof) |
