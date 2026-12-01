# KIGIO LIVE — K4 / PROMPT 01
# COMPLETE WEB UX AUDIT & RESPONSIVE ARCHITECTURE
**Scope:** Read-only UX & Responsive Audit of `apps/web/` (zero source files modified in Prompt 01)  
**Brand Reference:** Official Kigio Live (`Kigo LIVE` + KL identity)  
**Design System:** Kigio Live Purple Design System (`#F4F0FA`, `#FFFFFF`, `#7B2BFF`, `#5B1FD6`, `#9B4DFF -> #6A1BFF`, `#1A1228`, `#6B6280`, `#FF2D55`, `#FF3B30`, `#EEEDF5`, `#E6E0F0`)

---

## 1. Web Architecture & Critical Route Inventory

| # | Route | Page Entry | Primary Components | Purpose |
|---|---|---|---|---|
| 1 | `/` | `apps/web/app/page.tsx` | `PoppoHeader`, `PoppoFooter`, Marketing hero/FAQ/CTA | Marketing homepage |
| 2 | `/download` | `apps/web/app/download/page.tsx` | `PoppoHeader`, `PoppoFooter`, App download CTAs | Download page |
| 3 | `/login` | `apps/web/app/login/page.tsx` | Auth card, OAuth/Phone/Email login, Terms modal | Web login |
| 4 | `/live` & `/live/[tab]` | `apps/web/app/live/page.tsx`, `app/live/[tab]/page.tsx` | `DiscoveryShell`, `WebTopNav`, `WebLeftRail`, `WebMobileNav`, `LiveRoomCard` | Live discovery shell |
| 5 | `/live/watch` & `/live/room/[roomId]` | `apps/web/app/live/watch/page.tsx`, `app/live/room/[roomId]/page.tsx` | `ViewerRoomScreen` | Live Viewer |
| 6 | `/live` (`tab=party`) & `/party` | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel`, `PartyRoomCard`, `PartySeatRedirectSheet` | Party panel & 9-seat rooms |
| 7 | `/inbox` & `/live` (`tab=message`) | `apps/web/app/inbox/page.tsx`, `WebMessagePanel.tsx` | `DiscoveryShell(initialTab="message")`, `WebMessagePanel` | Message panel & inbox |
| 8 | `/profile` & `/live` (`tab=profile`) | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | Profile panel |
| 9 | `/following` & `/live` (`tab=following`) | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel`, `FollowingUserCard` | Following panel |
| 10 | Near | `apps/web/components/discovery/NearScreen.tsx`, `NearDiscoveryPanel.tsx` | `NearScreen`, `NearDiscoveryPanel` | Near discovery |
| 11 | Video Call | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | 1-to-1 Video Call |
| 12 | Square | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen`, `SquarePostCard`, `SquareWebNavbar` | Square community feed |

---

## 2. Responsive Baseline Report (375px / 768px / 1280px+)

| Breakpoint | Navigation Chrome | Card Grid (`DiscoveryShell`) | Side Panels & Sheets | Current Status |
|---|---|---|---|---|
| **375px (Mobile Web)** | `WebMobileNav` (`fixed bottom-0 inset-x-0 md:hidden`), `WebTopNav` (search icon button, compact actions) | `grid-cols-2` (`gap-3`) | `DiscoveryShell` filter sheet uses full-bleed `items-end sm:items-center`; `WebPartyPanel`, `WebProfilePanel`, and `ViewerRoomScreen` modals use centered `items-center p-4` | **Partial Gap** (modals/gift grid) |
| **768px (Hybrid Web)** | `WebMobileNav` hidden (`md:hidden`); `WebLeftRail` visible (`md:w-20` compact icon rail); `WebTopNav` search bar visible (`md:block`) | **`md:grid-cols-4`** in `DiscoveryShell.tsx:435` and `:479` (renders 4 cols instead of required 3 cols!) | `WebPartyPanel` (`sm:grid-cols-2`) renders 2 cols; `WebMessagePanel` & `WebProfilePanel` adapt | **Gap Found** (`md:grid-cols-4` vs 3-col rule) |
| **1280px+ (Desktop Web)** | `WebLeftRail` expanded (`lg:` labels + promo + footer), `WebTopNav` full controls | `grid-cols-4` (`xl:grid-cols-4`) inside `max-w-7xl` | `ViewerRoomScreen` side chat (`lg:w-[380px] xl:w-[420px]`), `SquareDiscoveryScreen` `[1fr_340px]` | **Aligned** |

---

## 3. Responsive Gap Register

| ID | Route / Component | Current Problem | 375px | 768px | 1280px+ | Priority |
|---|---|---|---|---|---|---|
| **K4-GAP-01** | `/live` (`apps/web/components/discovery/DiscoveryShell.tsx:435,479`) | Uses `grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-4` — renders **4 columns at 768px (`md:`)** instead of the required **3 columns**. | 2 cols (OK) | **4 cols (Needs 3 cols)** | 4 cols (OK) | **P0** |
| **K4-GAP-02** | `/live` Party (`apps/web/components/discovery/WebPartyPanel.tsx:857,946`) | Modals use `items-center justify-center p-4` instead of full-bleed bottom-sheet (`items-end sm:items-center rounded-t-3xl sm:rounded-3xl`) on 375px. | **Centered modal** | OK | OK | **P1** |
| **K4-GAP-03** | `/profile` (`apps/web/components/discovery/WebProfilePanel.tsx:3102,3165,3198,3244,3343`) | Profile action modals use centered `items-center justify-center p-4` instead of full-bleed mobile bottom sheets on 375px; 8-icon grid (`grid-cols-4 sm:grid-cols-8` line 2772) is tight at 375px. | **Centered modals / tight 4-col icons** | OK | OK | **P1** |
| **K4-GAP-04** | Live Viewer (`apps/web/components/live/ViewerRoomScreen.tsx:1008,1120,1186`) | Gift modal grid (`grid-cols-4`) is cramped at 375px (should be `grid-cols-3 sm:grid-cols-4`); secondary modals at lines 1120 & 1186 lack `p-4` / mobile bottom-sheet `items-end sm:items-center`. | **Cramped 4-col gift grid & modal edges** | OK | OK | **P1** |
| **K4-GAP-05** | `WebPartyPanel.tsx:761` | Party room grid uses `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`; at 768px (`md:`) it stays 2-col rather than 3-col if 3-col hybrid density is desired. | 1 col (OK) | 2 cols | 3 cols (OK) | **P2** |
| **K4-GAP-06** | Marketing / Download / Login (`app/page.tsx`, `app/download/page.tsx`, `app/login/page.tsx`) | Verified `max-w-7xl` / `max-w-[430px]` responsive containers and `sm:/md:/lg:` breakpoints; minor padding/overflow verification needed in browser at 375px/768px/1280px. | Needs browser visual check | Needs browser visual check | Needs browser visual check | **P2** |

---

## 4. Implementation Order (for K4 / Prompt 02 & Prompt 03)
1. **Prompt 02 (`DiscoveryShell` + `WebTopNav` + `WebLeftRail` + `WebMobileNav` + Marketing/Download/Login):**
   - Fix `K4-GAP-01` in `DiscoveryShell.tsx` (`md:grid-cols-3 xl:grid-cols-4` for 2/3/4 column parity at 375px / 768px / 1280px+).
   - Verify zero horizontal overflow across `/`, `/download`, `/login`, `/live`.
2. **Prompt 03 (Panels, Sheets, Live Viewer, Near, Video Call, Square, Inbox):**
   - Fix `K4-GAP-02`, `K4-GAP-03`, `K4-GAP-04` (full-bleed bottom sheets `items-end sm:items-center rounded-t-3xl sm:rounded-3xl` at 375px, `grid-cols-3 sm:grid-cols-4` gift modal grid in `ViewerRoomScreen.tsx`).
   - Verify all 5 panels (`Party`, `Message`, `Following`, `Profile`, `GoLiveRedirectSheet`) + `Near`, `VideoCall`, `Square`, `Inbox` across 375px / 768px / 1280px+.
3. **Prompt 04 (Final Web QA & Responsive Sign-Off):**
   - Run `npx tsc --noEmit`, `npm run build`, Web purple suites, and responsive verification across all 3 breakpoints.

---

## 5. K4 Acceptance Checklist
- [ ] `375px`: Bottom tabs (`WebMobileNav`), full-bleed sheets (`items-end`), 2-column cards (`grid-cols-2`), 0 horizontal overflow.
- [ ] `768px`: Hybrid left icon rail (`md:w-20`), 3-column cards (`md:grid-cols-3`), responsive panels, 0 overflow.
- [ ] `1280px+`: Expanded left rail + top nav, 4-column cards (`xl:grid-cols-4`), aligned side panels (`max-w-7xl`).
- [ ] All 12 Kigio Purple tokens and official Kigio Live identity preserved; zero API/backend/database/route drift.
