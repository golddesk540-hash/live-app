# K0 / Document 05 — In-Scope / Out-of-Scope Register

> **Phase:** K0 — Master Product Definition & Brand Lock  
> **Document ID:** `K0-DOC-05`  
> **Date:** 1 December 2026  

---

## 1. IN-SCOPE (K0–K9 Cutover Program)

| Category | Included Workstreams | Phase |
|---|---|---|
| **Brand Lock & Identity** | Lock public product name, official logo identity from attached reference, brand usage rules, domain (`kigolive.com`), and K1 cutover across Mobile & Web UI, metadata, policies, emails, and `/download`. | K0–K1 |
| **Full Purple UI Sweep** | Eliminate all remaining `#FF1A6C` / `#FF1768` UI primary colors (~39 mobile Dart files, ~94 web TS/TSX/CSS files) and enforce locked Purple Design Tokens everywhere public. | K2 |
| **Mobile UX Same-to-Same** | Visual density, safe areas, >= 44px touch targets, and Poppo-class layout polish across all 12 mobile modules while preserving Kigio Live branding. | K3 |
| **Web + Responsive Polish** | Audit & polish `DiscoveryShell`, `ViewerRoomScreen`, Near, Video Call, Square, Inbox, Marketing, and `/download` at `375px`, `768px`, and `1280px+`. | K4 |
| **Provider Activation & Proof** | Enable and verify real staging OTP, Agora live/party media, WebSocket realtime, and sandbox payments; enforce fail-fast error handling when flags are ON. | K5, K8 |
| **Production Cutover & Store Decision** | Apply signed production flag/secret matrix; execute formal K7 decision for Huawei AppGallery & Direct APK distribution; complete 12-walk final QA sign-off. | K6, K7, K9 |

---

## 2. STRICTLY OUT OF SCOPE

| Excluded Item | Reason / Governance Lock |
|---|---|
| **Feature coding during K0** | K0 is strictly definition, inspection, documentation, and approval lock only. |
| **Copying Poppo IP / Trademarks** | Never copy Poppo trademarks, `"po."` logo, mascot, gift Lottie/SVGA art, campaign graphics, or host photos. |
| **Inventing or Replacing Logo** | Must preserve the user's attached brand image identity; no AI-invented replacement mark without formal sign-off. |
| **Second HTTP Backend** | Single backend architecture (`apps/web/app/api` + `apps/api` WS) is locked; no separate Nest/Express REST backend. |
| **Database / API / Auth / Payment Rewrites** | Existing Postgres schema (`001`–`073`), API endpoints, authentication logic, and payment pipelines are preserved without structural rewrites. |
| **Economy Constant Changes** | Host share (`70%`), go-live wealth gate (`Lv.5`), age gate (`18+`), and party capacity (`9 seats`) cannot change without a separate signed business spec. |
| **Renaming Internal Code Classes Unnecessarily** | Internal identifiers (`PopoTheme`, schema `popolive`, internal repo folders) stay intact to avoid breaking tests and migrations. |
