# K0 / Audit Deliverable 08 — K1 & K2 Migration Task List

> **Phase:** K0 — Complete Pink Kill-List & Project Gap Inventory (`K0 / PROMPT 04`)  
> **Document ID:** `K0-GA-08`  
> **Date:** 1 December 2026  
> **Prerequisite Gate:** Formal resolution of K0 Open Decisions (`K0-DEC-01`..`K0-DEC-04`, `K0-DEC-06`)  

---

## Execution Order: K1 (Brand Cutover) -> K2 (Purple Sweep)

### Phase K1 — Kigio Live Public Brand Cutover (Web + Mobile)
1. **K1-T1 — Brand Assets & Launcher Icons:** Install transparent header/splash/favicon/adaptive-icon assets derived from the approved brand graphic (`media_1796099575064_0488375c.jpg`) into `apps/web/public/` and `apps/mobile/android/app/src/main/res/mipmap-*`.
2. **K1-T2 — Global Mobile Strings & Manifest:** Update `apps/mobile/android/app/src/main/AndroidManifest.xml` (`android:label`), `apps/mobile/lib/app.dart`, `apps/mobile/lib/l10n/strings.dart` (15 strings), `design_fixtures.dart` (9 strings incl. `POPO-WELCOME-2026` -> `KIGIO-WELCOME-2026`), and Urdu `'پوپو لائیو'` strings.
3. **K1-T3 — Mobile Headers, Splash & Screens:** Replace `'PL'` mark in `popo_top_header.dart`, `splash_screen.dart`, and `login_screen.dart` with approved Kigio/KL mark; update `banners_carousel.dart`, `explore_home_screen.dart`, `me_screen.dart`, `wallet_screen.dart`, `phone_otp_screen.dart`, and remaining 35 mobile screens.
4. **K1-T4 — Web Logo & Metadata:** Rewrite `PoppoLogo.tsx` (`"po."` / `"poppo LIVE"` -> Kigio identity); update all `apps/web/app/**/layout.tsx` metadata titles/descriptions; generate favicons.
5. **K1-T5 — Web Public Pages, Policies & Emails:** Update `apps/web/app/download/page.tsx` (37 hits), `agency/page.tsx` (25 hits), `policies/*`, `about`, `contact`, `login`, `signup`, `PoppoTermsGate.tsx` (13 hits), `WebProfilePanel.tsx` (13 hits), `otpService.ts`, and `.env.production` public URL/email templates (`kigolive.com`, `noreply@kigolive.com`).
6. **K1-Gate — Verification:** Zero public `Popo Live` / `poppo LIVE` / `'PL'` / `'po.'` / `پوپو لائیو` grep hits; capture Splash, Header, Home, and Download screenshots.

---

### Phase K2 — Purple Sweep (`Zero #FF1A6C / #FF1768 Primary`)

#### Mobile Sweep (47 Files: 39 Strict + 8 `Colors.pink`)
1. **K2-M1 — Live & Pre-Live Chrome (Tier 2):** Clean `viewer_room_screen.dart`, `go_live_gate_screen.dart`, `cover_upload_screen.dart`, `face_verification_screen.dart`.
2. **K2-M2 — PK & Gifts (Tier 3):** Clean `pk_battle_screen.dart` (16 hits), `pk_gift_sheet_dialog.dart` (5 hits), `pk_4host_battle_screen.dart`, `pk_score_screen.dart`, `pk_invite_screen.dart`, `universal_gift_panel.dart`, `gift_animation_banner.dart`, `gift_catalogue_screen.dart`, `pk_gift_animation_overlay.dart`, plus `Colors.pink` gift/PK files.
3. **K2-M3 — Video Call Suite (Tier 4):** Clean all 7 `apps/mobile/lib/screens/video_call/*.dart` files (`active_video_call_screen`, `call_request_screen`, `video_call_history_screen`, `video_call_rate_card_sheet`, `incoming_call_screen`, `call_end_summary_dialog`, `video_call_disabled_screen`).
4. **K2-M4 — Me, Business, Community & Services (Tier 5–6):** Clean `agency_management_screen.dart` (20 hits), `host_rankings_screen.dart` (13 hits), `event_leaderboard_screen.dart` (12 hits), `earning_identity_screen.dart` (7 hits), `task_level_screen.dart` (6 hits), `daily_host_tasks_screen.dart`, `new_host_pack_screen.dart`, `fan_club_screen.dart`, `invites_screen.dart`, `system_notices_screen.dart`, `notifications_screen.dart`, `me_screen.dart`, `settings_screen.dart`, `chat_thread_screen.dart`, `wallet_screen.dart`, `coin_history_screen.dart`, and 5 service UI classes.

#### Web Sweep (96 Strict Files + Public `pink-*` Cleanups)
1. **K2-W1 — Auth & Gate Flows:** Clean `app/login/page.tsx` (24 hits), `app/complete-profile/page.tsx` (18 hits), `app/forgot-password/page.tsx` (14 hits), `app/reset-password/page.tsx` (13 hits), `app/user-id/page.tsx` (13 hits), `PoppoTermsGate.tsx` (15 hits).
2. **K2-W2 — Live, Discovery, Near, PK & Video Call:** Clean `ViewerRoomScreen.tsx` (15 hits), `WebVideoCallDashboard.tsx` (12 hits) + disabled screens, `NearDiscoveryPanel.tsx` (10 hits), `PKFourHostArena.tsx` (8 hits), route pages (`live/page.tsx`, `live/[tab]/page.tsx`, `party/page.tsx`, `following/page.tsx`, `inbox/page.tsx`, `profile/page.tsx`).
3. **K2-W3 — Square, Comments & Inbox:** Clean `CreatePostScreen.tsx` (20 hits), `SquareDiscoveryScreen.tsx` (13 hits), `SquareFeedScreen.tsx` (13 hits), `SquarePostCard.tsx` (10 hits), `InboxScreen.tsx` (11 hits), `ChatWindow.tsx` (8 hits), and `comments/*` components.
4. **K2-W4 — Host Business, Tasks, Ranks, Notices & Design System:** Clean `EarningIdentityScreen.tsx`, `StarterPackSections.tsx`, `NotificationsScreen.tsx`, `SystemNoticesScreen.tsx`, `DailyHostTasksScreen.tsx`, `EventLeaderboardScreen.tsx`, `InvitesScreen.tsx`, `FanClubScreen.tsx`, `TaskLevelScreen.tsx`, `HostRankingsScreen.tsx`, and `design-system/page.tsx`.
5. **K2-Gate — Final Verification:** Zero `#FF1A6C` / `#FF1768` (`0xFFFF1768` / `0xFFFF1A6C`) hits across public mobile & web codebases while retaining protected `#FF2D55` (`liveBadge`), `#FF3B30` (`dangerBadge`), `#FF5CA8` (`bannerGradient` stop), and gold wallet accents; all `purple_*` & `test-purple-*` suites pass.
