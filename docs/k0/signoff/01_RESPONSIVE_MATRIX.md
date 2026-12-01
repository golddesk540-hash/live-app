# K0 / Sign-Off Deliverable 08 — Official Responsive Verification Matrix

> **Phase:** K0 — Responsive Matrix + Acceptance Gates + Final K0 Sign-Off (`K0 / PROMPT 05`)  
> **Document ID:** `K0-SO-01`  
> **Date:** 1 December 2026  
> **Rule:** Planning & specification lock only. Zero responsive code edits performed during K0. Verification executes in **K4** and signs off in **K9** (`Gate B4`).  

---

## 1. Three Locked Breakpoint Standards

| Breakpoint | Target Class | Core Layout & Navigation Chrome | Mandatory Guardrails |
|---|---|---|---|
| **`375px`** | **Mobile Web** | Bottom tab bar (`Explore`, `Party`, `Square`, `Message`, `Me`); **no left rail**; full-bleed bottom sheets; **2-column** live room card grid. | Zero horizontal page scroll (`scrollWidth <= innerWidth`); zero clipped CTAs; zero overlapping controls; `>= 44px` tap targets; readable `>= 13px` body type. |
| **`768px`** | **Tablet / Hybrid** | Hybrid chrome (compact top navigation / collapsible or bottom-tab transition without crowded bars); **3-column** live room card grid; adaptive side/drawer panels. | Balanced grid gutters; zero crushed search fields; responsive panels keep full legibility without text collision. |
| **`1280px+`** | **Desktop Web** | Persistent **`WebLeftRail`** (6 canonical items + `Go Live` CTA) + **`WebTopNav`** (brand, rounded search, `Get Coins`, bell, profile); **4-column** room cards; dedicated side panels. | Max-width container discipline; crisp panel spacing; `GoLiveRedirectSheet` centered modal; zero broken desktop chrome. |

---

## 2. Critical Routes Verification Matrix (8 Required Routes × 3 Viewports)

| # | Route / Area | Actual Next.js Path | `375px` (Mobile Web) Expected Behavior | `768px` (Hybrid) Expected Behavior | `1280px+` (Desktop) Expected Behavior | Verification Phase |
|---:|---|---|---|---|---|---|
| **1** | **Marketing Homepage** | `/` | Stacked hero banner, readable **Kigio Live** headline, full-width primary CTA & Download button, hamburger/compact nav, zero horizontal scroll. | 2–3 column feature/popular host showcase, balanced hero padding, readable header links. | Full horizontal navbar (`KigioLogo`, links, `Get Coins` CTA), side-by-side hero, 4-col live preview grid, multi-column footer. | K4 / K9 |
| **2** | **Download Page** | `/download` | Single-column store badge stack, readable QR notice/mobile deep link CTA, clear SHA-256 / store eligibility copy (per K7), full-bleed FAQ accordions. | 2-column app preview + store download actions, readable QR card. | Split hero preview + QR/store download cards, 4-col feature strip, aligned FAQ & K7 badges. | K1 / K4 / K9 |
| **3** | **Login Page** | `/login` | Full-width centered white card on `#F4F0FA`, `44px+` touch inputs, full-width purple `ctaGradient` submit button, clear 18+ notice. | Centered modal/card (`max-w-md`) with crisp spacing & legible OTP/password toggle. | Centered elevated login card over clean purple-washed backdrop, clear Kigio header/brand mark. | K2 / K4 / K9 |
| **4** | **`/live` Discovery** | `/live` (`/live/explore`) | Bottom navigation bar (`pb-16`), `WebTopNav` search + logo, promo carousel, **2-column** `LiveRoomCard` grid with host name strictly UNDER card. | Hybrid nav chrome, **3-column** `LiveRoomCard` grid, accessible category filter chips (horizontal pill scroll without page overflow). | `WebLeftRail` + `WebTopNav` + banner carousel + **4-column** `LiveRoomCard` grid (`border-divider`, `group-hover:border-primary/40`). | K4 / K9 |
| **5** | **Live Viewer** | `/live/room/[id]` (`/live/web-watch`) | Video stage top/full viewport with bottom overlay chat, thumb-reachable gift/share/follow buttons, stacked gift bottom sheet (`full-bleed`). | Video stage + compact chat drawer/lower panel, responsive gift bar without clipped buttons. | Dark theatre stage + dedicated side chat & viewer presence panel, clear host pill + purple `Follow` CTA + gift bar. | K2 / K4 / K9 |
| **6** | **Party** | `/party` (`/live/party`) | Bottom tabs + **2-column** party room cards; in-room view stacks 9-seat circular grid (`3x3`) cleanly with readable seat controls. | Hybrid chrome + **3-column** party cards; clean 9-seat audio lounge layout with spacing. | `WebLeftRail` + `WebPartyPanel` **4-column** grid / spacious 9-seat lounge & purple `Join/Create` CTA. | K4 / K9 |
| **7** | **Message Panel** | `/inbox` (`/live` Message panel) | Full-width thread list with purple unread dots & `#FF3B30` count pill; tapping opens single-column chat thread with safe sticky composer. | Master-detail or responsive full-width panel with clear avatar/preview spacing. | Split master-detail `WebMessagePanel` inside `DiscoveryShell` (conversation list left + live chat thread right). | K2 / K4 / K9 |
| **8** | **Profile Panel** | `/profile` (`/live` Profile panel) | Full-width light header card, purple VIP/Level pills, Coins/Points cards, stacked clickable menu rows (`>= 44px` height). | Clean 2-column stat/wallet grid over white surface cards on `#F4F0FA`. | Structured `WebProfilePanel` inside `DiscoveryShell` with relation counts, wallet summary, and clean purple CTAs. | K4 / K9 |

---

## 3. Responsive Sign-Off Status

- **K0 Matrix Documentation:** **PREPARED** (`K0-SO-01`)
- **Runtime Verification Status:** **NOT RUN YET** (Scheduled for **K4** & **K9**; requires `B4` approval in K0).
