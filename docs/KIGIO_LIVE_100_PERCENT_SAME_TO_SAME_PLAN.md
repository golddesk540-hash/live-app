# KIGIO LIVE — 100% SAME-TO-SAME IMPLEMENTATION PLAN
> **Document Version:** 1.0  
> **Date:** 1 December 2026  
> **Status:** ACTIVE — Master cutover for 100% Poppo-class UX under **Kigio Live** brand  
> **Surfaces:** Flutter phone (Android + iOS) + Next.js web (marketing + thin LIVE)  
> **Source of truth for this cutover:** This file supersedes older “Popo Live” public brand wording in UI plans. Internal repo folder names may stay. Public product name is **Kigio Live**.  
> **Design sequence (scattered UI fix):** Follow `docs/KIGIO_LIVE_DESIGN_SEQUENCE_SAME_TO_SAME_PLAN.md` (S0→S11) for visual order before / beside K2–K4. PDF: `Kigio-Live-DESIGN-SEQUENCE-SAME-TO-SAME-PLAN.pdf`.

---

## 1. SEEDHA MATLAB (Locked Directives)

1. **Brand = Kigio Live.** Public UI, metadata, emails, policies titles, splash, headers, store listings: **Kigio Live**. Not “Popo Live”, not “poppo LIVE”, not sample crown-K from purple screenshot.
2. **UX / features = Poppo same-to-same 100%.** Layout density, tabs, flows, room chrome, discovery composition, party 9-seat, PK, gifts, wallet, Me rows — match Poppo-class product behavior. **Do not copy** Poppo trademark, logo, mascot, gift animations, host photos, or campaign creatives.
3. **Web + Mobile both proper responsive UX.** Phone app feels native Poppo-class. Web works correctly on mobile browser, tablet, and desktop (thin web: watch / discovery / coins / marketing; full go-live product stays phone-first).
4. **One backend.** Phone and web call `apps/web/app/api`. Realtime via `apps/api` WebSocket. **No second HTTP Nest API.**
5. **Fail-fast.** When a module / provider flag is ON, never silently fall back to fixtures or fake success.
6. **Economy locks stay:** host gift share 70%, go-live wealth Lv.5, age 18+, party 9 seats.

### What “100%” means (acceptance)
| Gate | Pass rule |
| :--- | :--- |
| **B1 Brand** | Zero public “Popo Live” / “poppo” wordmarks; logo mark reads **Kigio** / **KL**; domain copy uses kigolive.com |
| **B2 Purple UX** | Zero neon-pink primary (`#FF1A6C` / `#FF1768`) on public screens; purple kit only (`#F4F0FA` / `#7B2BFF`) |
| **B3 Phone parity** | Every Poppo-class module reachable and working with flags ON |
| **B4 Web thin + responsive** | Marketing + `/live` + panels usable at 375 / 768 / 1280+ without broken chrome |
| **B5 Realtime** | Chat, gifts, seats update over WebSocket without refresh |
| **B6 Providers** | Staging: real OTP, Agora live + party seat, sandbox payment each succeed once |
| **B7 Production** | Production WS/media/pay flags match signed go-live matrix |
| **B8 Proof** | 12 module walks + responsive matrix signed |

**Current audit baseline (1 Dec 2026):** ~90–92% feature/module; purple UI ~70–75%; public brand still “Popo Live” / “poppo”; production WS/media still false; phone `useRealMedia` / `useRealPayments` default false; Huawei/APK still false.

---

## 2. DO NOT REBUILD (Already Done — Preserve)

| Block | Evidence |
| :--- | :--- |
| Design + design remaining fixtures | Design pack / fixtures exist |
| Web–App split (web thin, phone product) | DiscoveryShell + Flutter product |
| Backend Postgres + modules | migrations `001`–`073`, `popolive` schema |
| Full parity unlocks (Near, video, lucky, 4-host, L2) | Flags ON in mobile + `.env.development` |
| Purple theme foundation + Explore sample layout | `PopoTheme` tokens; Explore banner / Top Hosts / shortcuts |
| Bottom bar destinations | Live · Party · Square · Message · Me |
| People relation lists | `UserRelationListScreen` / web profile relations |
| Public Zara Live purge | Public UI/API clean |

---

## 3. GAP MATRIX (What Blocks 100%)

| # | Gap | Evidence now | Phase |
| :---: | :--- | :--- | :---: |
| G1 | Public brand still Popo / poppo | `PoppoLogo` shows “poppo LIVE”; layouts titles “Popo Live”; phone copy “Popo Live”; mark “PL” | **K0–K1** |
| G2 | Pink leftover primaries | ~39 mobile Dart files + ~96 web files still `#FF1A6C` / `#FF1768` | **K2** |
| G3 | Phone media/pay defaults OFF | `api_config.dart`: `useRealMedia` / `useRealPayments` default `false` | **K5** |
| G4 | Production realtime/media OFF | `.env.production`: `USE_REAL_WEBSOCKET=false`, media/pay false | **K6** |
| G5 | Huawei / APK unsigned | `useHuaweiStore` / `useDirectApk` default `false` | **K7** |
| G6 | Responsive / UX polish incomplete | No dedicated responsive plan; web viewer/Near/video still pink; density mismatches vs sample | **K3–K4** |
| G7 | Runtime proof incomplete | Code ON ≠ 12 walks passed on staging/prod | **K8–K9** |

---

## 4. MASTER SEQUENCE (K0 → K9)

```mermaid
flowchart TD
  K0["K0: Lock 100% Definition + Brand Kit"] --> K1["K1: Kigio Live Brand Cutover"]
  K1 --> K2["K2: Purple Sweep — Zero Pink Primary"]
  K2 --> K3["K3: Phone UX Same-to-Same"]
  K3 --> K4["K4: Web UX + Responsive Same-to-Same"]
  K4 --> K5["K5: Staging Providers ON + Prove"]
  K5 --> K6["K6: Production Cutover Matrix"]
  K6 --> K7["K7: Store Huawei / APK Decision"]
  K7 --> K8["K8: Fail-Fast + Fixture Purge Audit"]
  K8 --> K9["K9: 12 Walks + Responsive Sign-Off = 100%"]
```

**Rule:** Do not skip phases. Do not open new product modules outside this matrix. Finish what blocks 100%.

---

## 5. DETAILED PHASES

### K0 — Lock 100% Definition + Brand Kit
**Objective:** Freeze acceptance gates and visual kit before mass edits.

**Work**
1. Sign this document as the cutover plan (Kigio Live brand + Poppo UX).
2. Paste Poppo-class reference screenshots (layout only) into `docs/references/` for side-by-side QA — **no Poppo logo reuse**.
3. Lock purple token table (already in `PopoTheme` / web `tokens/colors.ts`):
   - `bgPage #F4F0FA` · `primary #7B2BFF` · `ctaGradient #9B4DFF→#6A1BFF` · `bannerGradient` · `searchFill #EEEDF5` · `liveBadge #FF2D55`
4. Brand kit lock:
   - Display name: **Kigio Live**
   - Short mark: **KL** or approved logo asset (original)
   - Domain: `https://kigolive.com`
   - Bundle / package: keep existing IDs unless store listing requires change (document if changed)
5. Publish pink-hardcode inventory (mobile + web file lists) as the K2 kill list.
6. Publish responsive breakpoint matrix (see §6).

**DONE WHEN:** Brand kit + token kit + gap inventory signed. No feature code in K0 except inventory scripts if needed.

---

### K1 — Kigio Live Brand Cutover (Web + Mobile)
**Objective:** Every user-visible string and mark says Kigio Live.

**Work — Mobile**
1. Replace public “Popo Live” / “POPO” user strings in screens, banners, wallet, chat shield, Me verified lines, OTP toasts, l10n.
2. `PopoTopHeader` mark: “PL” → **KL** (or image logo). Keep purple CTA gradient.
3. Splash / login / register titles → Kigio Live.
4. Leave code comments / class names `PopoTheme` OK (internal). **User-facing only** must change.
5. Promo codes / example text: stop advertising `POPO-WELCOME-*` in UI; use `KIGIO-…` if shown.

**Work — Web**
1. Rewrite `PoppoLogo` (or replace with `KigioLogo`): remove “poppo LIVE” and pink rainbow mark; purple Kigio mark + **Kigio Live** wordmark.
2. All `app/**/layout.tsx` titles/descriptions: Popo Live → **Kigio Live**.
3. Marketing hero, download, agency, policies, auth pages, emails `SMTP_FROM`, env template display names.
4. Admin chrome labels if user-visible.
5. `.env.production` public URL templates: align to `kigolive.com` (secrets stay vault placeholders).

**Tests**
- Grep gate: public bundles must not contain user-facing `Popo Live` / `poppo LIVE` (allowlisted internal package paths only if documented).
- Screenshot: splash, header, marketing home, download page.

**DONE WHEN:** Grep gate + 4 brand screenshots pass. No Poppo trademark art introduced.

---

### K2 — Purple Sweep (Zero Pink Primary)
**Objective:** Same purple UX system on every public screen.

**Work — Mobile (~39 files with pink)**
Priority order:
1. Shared widgets (`popo_primary_button`, sheets, chips) — if any pink remains
2. Live viewer / studio / go-live / cover / face
3. PK (1v1 + 4-host) + gift panels
4. Video call suite
5. Me / settings / agency / rankings / tasks / events / fan club / invites / notices
6. Services only if they paint UI colors

Replace `#FF1768` / `#FF1A6C` with `PopoTheme.primary` / tokens. Live video stage may stay dark scrim; chrome accents purple. LIVE badge stays red `#FF2D55`.

**Work — Web (~96 files)**
1. Discovery already partly on `bgPage` — finish rail/nav leftovers.
2. `ViewerRoomScreen`, Near, video-call, Square, inbox, create post, rankings, tasks, auth pages, `PoppoTermsGate`, badges.
3. Prefer CSS variables / Tailwind tokens (`primary`, `bgPage`) over raw hex.

**Tests**
- Extend existing `purple_*` Flutter tests + `verify_web_purple_theme.cjs`.
- Grep: zero `#FF1A6C` / `#FF1768` outside deprecated design-system reference page (or delete reference pink).

**DONE WHEN:** Grep kill-list empty for public UI; purple tests green.

---

### K3 — Phone UX Same-to-Same (Poppo-Class)
**Objective:** Phone composition, density, and flows match Poppo-class product (Kigio skin).

**Screen checklist (must all pass visual + tap parity)**

| Area | Must match |
| :--- | :--- |
| Shell | 5 tabs Live/Party/Square/Message/Me; purple active; light bar |
| Explore | Banner, Top Hosts, Event/Rank/Agency/Wallet, room cards, Following/Explore/For You |
| Near | Permission → list/empty/error; distance sort |
| Party | List + 9-seat room controls |
| Live | Go-live gates → studio; viewer chat/gifts/PK entry |
| PK | 1v1 + 4-host when flag ON |
| Gifts / Lucky | Catalog + send + lucky roll rules when ON |
| Video call | Rate → ring → Agora 1:1 → summary → history |
| Message | Inbox, thread, notices |
| Square | Feed, create, detail |
| Me | Profile, relations, wallet, VIP, store, agency, tasks, settings |
| Auth | Splash, 18+, login, OTP, register, complete profile |

**UX rules**
- One job per section; no dashboard clutter on first Explore viewport.
- Touch targets ≥ 44px; safe areas respected.
- Empty / loading / error distinct (fail-fast; no fake success).
- Orientation: portrait primary; landscape live viewer acceptable if already supported — document.

**DONE WHEN:** Phone checklist signed against reference screenshots (Kigio brand).

---

### K4 — Web UX + Responsive Same-to-Same
**Objective:** Thin web looks Poppo-class and works on phone browser + desktop.

**Responsive breakpoints (locked)**

| Name | Width | Expected chrome |
| :--- | ---: | :--- |
| Phone | 375 | Bottom tab bar; no left rail; sheets full-bleed bottom |
| Tablet | 768 | Optional compact rail or top nav; 3-col cards |
| Desktop | 1280+ | Left rail + top nav; 4-col cards; side panels |

**Work**
1. Audit `DiscoveryShell`, live viewer, party panel, message, profile, Near, video-call dashboard at 375/768/1280.
2. Fix overflow, clipped CTAs, horizontal scroll bugs, font scale.
3. Viewer room: mobile = stacked chat under / overlay; desktop = side chat if product already uses it — keep thin-web rules (no full host studio on web beyond existing companion).
4. Marketing pages: hero + download CTAs readable on 375; no broken sticky headers.
5. Match purple tokens after K2; brand after K1.
6. Touch: bottom nav `pb-16 md:pb-0` already present — verify all `/live` child routes inherit shell.

**Tests**
- Playwright or existing `test-purple-web-*.cjs` extended with viewport 375 and 1280 smoke.
- Manual matrix checklist in K9.

**DONE WHEN:** Three viewport screenshots per critical route pass; no horizontal page scroll on 375.

---

### K5 — Staging Providers ON + Prove
**Objective:** Realtime and providers work with flags ON (no fixture mask).

**Flags to ON on staging**
- `USE_REAL_WEBSOCKET` / `NEXT_PUBLIC_USE_REAL_WEBSOCKET`
- `USE_REAL_MEDIA` / party media
- `USE_REAL_PAYMENTS` (sandbox)
- `USE_REAL_OTP` (sandbox SMS/email)
- Phone dart-defines or staging build: `USE_REAL_MEDIA=true`, `USE_REAL_PAYMENTS=true`, `USE_REAL_WEBSOCKET=true`

**Prove once each**
1. OTP delivered and login
2. Host go-live Agora + second device watch
3. Party seat mic token
4. Gift over WS without refresh
5. Sandbox coin top-up credits ledger

**Fail-fast:** provider error must surface; no mock success while real flag ON.

**DONE WHEN:** Five staging proofs logged with timestamps.

---

### K6 — Production Cutover Matrix
**Objective:** Production env matches signed go-live, not leftover “all providers false” template.

**Work**
1. Replace `.env.production` template values with vault-backed real secrets (not committed).
2. Set provider flags per signed matrix (WS/media/pay/OTP/push/KYC/payout/admin).
3. `NEXT_PUBLIC_APP_URL` / media CDN → `kigolive.com` / media subdomain.
4. Phone production build points at `https://kigolive.com` (already default base).
5. Smoke: health, auth, one live, one wallet read.

**DONE WHEN:** Production smoke checklist signed; WS connected in prod browser/app when matrix says ON.

---

### K7 — Store Huawei / APK Decision
**Objective:** Close F6 ambiguity.

1. Client signs **Huawei AppGallery YES/NO** and **Direct APK YES/NO**.
2. Write into `storeDistribution` / migration rules / flags.
3. If YES: show buttons with Kigio Live listing + signed APK SHA-256 on `/download`.
4. If NO: keep hidden; FAQ states official stores only; flags stay false.

**DONE WHEN:** Decision recorded in repo config + download page matches decision.

---

### K8 — Fail-Fast + Fixture Purge Audit
**Objective:** Flags ON never look “successful empty” from fixtures.

**Work**
1. Audit Live/Party/Message/Economy/Near/Video/Lucky/PK services: when flag ON + API fail → visible error.
2. Remove or hard-gate any remaining silent `catch → fixtures` paths.
3. Add/keep negative tests for required failures.

**DONE WHEN:** Negative tests prove failure visibility for each critical module.

---

### K9 — 12 Module Walks + Responsive Sign-Off = 100%
**12 walks (staging then production as allowed)**
1. Auth + Me profile  
2. Explore discovery + search  
3. Near  
4. Solo live host + viewer + chat WS  
5. Party 9-seat  
6. PK 1v1  
7. PK 4-host  
8. Gifts + lucky  
9. Wallet top-up sandbox/prod-allowed  
10. Video call  
11. Square + Message  
12. Agency L2 / host business path  

**Responsive sign-off**
- Phone app: Pixel / iPhone class device  
- Web 375 / 768 / 1280: home, `/live`, viewer, profile, download  

**DONE WHEN:** All walks pass + brand grep gate + purple grep gate + responsive matrix → **declare 100% Kigio Live Poppo-class same-to-same**.

---

## 6. RESPONSIVE UX MATRIX (Quick Reference)

| Route / Screen | 375 | 768 | 1280+ | Owner |
| :--- | :---: | :---: | :---: | :--- |
| Marketing home | ✓ | ✓ | ✓ | Web K4 |
| Download / login | ✓ | ✓ | ✓ | Web K1+K4 |
| Discovery `/live` | bottom tabs | hybrid | left rail | Web K4 |
| Live viewer | overlay chat | hybrid | side chat OK | Web K4 |
| Party / Message / Me panels | full width | panels | panels | Web K4 |
| Flutter Explore → Me | native | n/a | n/a | Phone K3 |
| Flutter live / party / PK | native safe areas | n/a | n/a | Phone K3 |

---

## 7. IMPLEMENTATION ORDER (Execution Sprints)

| Sprint | Phases | Exit |
| :---: | :--- | :--- |
| **S1** | K0 + K1 | Brand = Kigio Live everywhere public |
| **S2** | K2 | Zero pink primary; purple tests green |
| **S3** | K3 + K4 | Phone + web UX/responsive same-to-same |
| **S4** | K5 + K8 | Staging providers + fail-fast proven |
| **S5** | K6 + K7 + K9 | Prod cutover + store decision + 100% sign-off |

---

## 8. STRICT OUT OF SCOPE

- Copying Poppo / Poppo.com trademarks, logos, mascots, gift Lottie packs, or host photos  
- Building a second HTTP backend  
- Changing economy locks (70% / Lv.5 / 18+ / 9 seats) without a new signed business doc  
- Rewriting already-complete modules from scratch “for cleanliness”

---

## 9. FILE HOTSPOTS (Start Here)

| Phase | Primary paths |
| :--- | :--- |
| K1 | `apps/web/components/poppo/PoppoLogo.tsx`, `apps/web/app/**/layout.tsx`, `apps/mobile/lib/widgets/popo_top_header.dart`, `apps/mobile/lib/l10n/strings.dart`, banners / Me / wallet copy |
| K2 | Pink grep hits under `apps/mobile/lib/**`, `apps/web/components/**`, `apps/web/app/login/**` |
| K3 | `explore_home_screen.dart`, live/party/pk/gifts/video_call/me screens |
| K4 | `DiscoveryShell.tsx`, `ViewerRoomScreen.tsx`, Near/video-call/Square/inbox |
| K5–K6 | `api_config.dart`, `.env.development`, `.env.production`, `apps/api` WS/media/payments |
| K7 | `featureFlags.ts`, `storeDistribution.ts`, `/download` |
| K8 | Live/Party API services — fixture fallback branches |

---

## 10. DEFINITION OF DONE (One Page)

- [ ] Public name **Kigio Live** only (B1)  
- [ ] Purple kit only; no pink primary (B2)  
- [ ] Phone Poppo-class UX checklist (B3)  
- [ ] Web responsive 375/768/1280 (B4)  
- [ ] WS realtime proven (B5)  
- [ ] Staging providers proven (B6)  
- [ ] Production matrix applied (B7)  
- [ ] Huawei/APK decision locked (K7)  
- [ ] Fail-fast when flags ON (K8)  
- [ ] 12 walks + responsive sign-off (B8)  

**When every box is checked → product is 100% Poppo-class same-to-same under Kigio Live.**
