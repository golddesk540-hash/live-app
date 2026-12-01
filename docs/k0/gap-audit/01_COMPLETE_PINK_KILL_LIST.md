# K0 / Audit Deliverable 01 — Complete Pink Kill-List (Mobile + Web)

> **Phase:** K0 — Complete Pink Kill-List & Project Gap Inventory (`K0 / PROMPT 04`)
> **Document ID:** `K0-GA-01`
> **Scan Scope:** `1,559` files scanned (`238` mobile `.dart` + manifest/pubspec; `1,321` web `.ts/.tsx/.css` + `.env.production`, excluding `test/`, `build/`, `.next/`, `node_modules/`)
> **Status:** READ-ONLY AUDIT — Zero source edits performed during K0

## 1. Executive Totals (Verified)

| Scope | Strict `#FF1A6C` / `#FF1768` Files | Strict Hits | Secondary UI Pink (`#FF4D8D`, `#e0125c`, `#FF85B3`, `pink-*`, `Colors.pink`) Hits | Total Pink-Affected Files |
|---|---:|---:|---:|---:|
| **Mobile (`apps/mobile/lib`)** | **39** | **153** | **19** | **47** |
| **Web (`apps/web`)** | **96** | **635** | **2746** | **332** *(incl. Admin & UI)* |
| **Combined** | **135** | **788** | **2765** | **379** |

## 2. Protected Red / Pink Assets (MUST NOT REMOVE)

| Asset / Token | Observed Occurrences | Classification | Rule |
|---|---:|---|---|
| `liveBadge` (`#FF2D55` / `0xFFFF2D55`) | 43 lines | Protected LIVE badge | MUST remain red `#FF2D55` |
| `dangerBadge` (`#FF3B30` / `0xFFFF3B30`) | 5 lines | Protected Notification/Error red | MUST remain red `#FF3B30` |
| `bannerGradient` stop (`#FF5CA8` / `0xFFFF5CA8`) | 6 lines | Protected Promotional Banner gradient | Permitted ONLY inside `bannerGradient` |
| Attached Brand Emblem (`Kigo LIVE` icon) | Reference graphic | Protected Original Brand Asset | Keep exact emblem colors inside logo icon |

## 3. Classification Breakdown (10 Categories)

Hits across strict `#FF1A6C` / `#FF1768` and UI pink shades classify into:
1. **Public primary color** (`text-[#FF1A6C]`, `Color(0xFFFF1768)` icons/accents)
2. **Button background** (CTA gradients `#FF1A6C -> #EC4899` / `#FF5E3A`, `bg-[#FF1A6C]`)
3. **Active navigation** (navbar/pill active indicators)
4. **Selected state** (selected filter pills, liked hearts, checked radios)
5. **Card border** (`border-[#FF1A6C]`, `ring-[#FF1A6C]`)
6. **Header accent** (`PoppoLogo.tsx` `"po."` box, header badges)
7. **Login accent** (`apps/web/app/login`, `forgot-password`, `reset-password`, `complete-profile`, `user-id`)
8. **Live chrome** (`ViewerRoomScreen`, `pk_battle_screen`, `pk_gift_sheet_dialog`, `video_call`)
9. **Banner styling** (non-standard promotional hero gradients)
10. **Legacy or unused styling** (`apps/web/app/design-system/page.tsx`, `DesignSystemReferenceCard.tsx`)

## 4. Strict Mobile Kill-List (39 Files)

| # | File | Strict Hits | Primary Classification | Target Token |
|---:|---|---:|---|---|
| 1 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` (L212) | 20 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 2 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` (L155) | 15 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 3 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` (L174) | 13 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 4 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` (L122) | 12 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 5 | `apps/mobile/lib/screens/earning_identity/earning_identity_screen.dart` (L146) | 7 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 6 | `apps/mobile/lib/screens/task_level/task_level_screen.dart` (L93) | 6 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 7 | `apps/mobile/lib/screens/daily_tasks/daily_host_tasks_screen.dart` (L254) | 5 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 8 | `apps/mobile/lib/screens/new_host_pack/new_host_pack_screen.dart` (L137) | 5 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 9 | `apps/mobile/lib/screens/pk/widgets/pk_gift_sheet_dialog.dart` (L165) | 5 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 10 | `apps/mobile/lib/screens/fan_club/fan_club_screen.dart` (L344) | 4 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 11 | `apps/mobile/lib/screens/video_call/active_video_call_screen.dart` (L302) | 4 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 12 | `apps/mobile/lib/screens/video_call/call_request_screen.dart` (L84) | 4 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 13 | `apps/mobile/lib/services/location/location_consent_service.dart` (L266) | 4 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 14 | `apps/mobile/lib/screens/invites/invites_screen.dart` (L212) | 3 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 15 | `apps/mobile/lib/screens/live/viewer_room_screen.dart` (L1920) | 3 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 16 | `apps/mobile/lib/screens/notices/system_notices_screen.dart` (L48) | 3 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 17 | `apps/mobile/lib/screens/video_call/video_call_history_screen.dart` (L96) | 3 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 18 | `apps/mobile/lib/screens/video_call/video_call_rate_card_sheet.dart` (L91) | 3 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 19 | `apps/mobile/lib/services/messaging/inbox_service.dart` (L28) | 3 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 20 | `apps/mobile/lib/screens/gifts/widgets/gift_animation_banner.dart` (L87) | 2 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 21 | `apps/mobile/lib/screens/gifts/widgets/universal_gift_panel.dart` (L142) | 2 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 22 | `apps/mobile/lib/screens/live/go_live_gate_screen.dart` (L118) | 2 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 23 | `apps/mobile/lib/screens/pk/pk_score_screen.dart` (L241) | 2 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 24 | `apps/mobile/lib/screens/pk/widgets/pk_gift_animation_overlay.dart` (L93) | 2 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 25 | `apps/mobile/lib/screens/profile/me_screen.dart` (L2943) | 2 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 26 | `apps/mobile/lib/screens/profile/settings_screen.dart` (L530) | 2 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 27 | `apps/mobile/lib/screens/video_call/incoming_call_screen.dart` (L95) | 2 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 28 | `apps/mobile/lib/services/live/live_permission_service.dart` (L86) | 2 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 29 | `apps/mobile/lib/services/notifications/push_notification_service.dart` (L134) | 2 | 5. Card border | `PopoTheme.primary` / `ctaGradient` |
| 30 | `apps/mobile/lib/services/square/square_service.dart` (L269) | 2 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 31 | `apps/mobile/lib/screens/gifts/gift_catalogue_screen.dart` (L42) | 1 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 32 | `apps/mobile/lib/screens/live/cover_upload_screen.dart` (L387) | 1 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 33 | `apps/mobile/lib/screens/live/face_verification_screen.dart` (L362) | 1 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 34 | `apps/mobile/lib/screens/messages/chat_thread_screen.dart` (L314) | 1 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 35 | `apps/mobile/lib/screens/notifications/notifications_screen.dart` (L19) | 1 | 1. Public primary color | `PopoTheme.primary` / `ctaGradient` |
| 36 | `apps/mobile/lib/screens/pk/pk_4host_battle_screen.dart` (L229) | 1 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 37 | `apps/mobile/lib/screens/pk/pk_invite_screen.dart` (L372) | 1 | 8. Live chrome | `PopoTheme.primary` / `ctaGradient` |
| 38 | `apps/mobile/lib/screens/video_call/call_end_summary_dialog.dart` (L130) | 1 | 2. Button background / CTA | `PopoTheme.primary` / `ctaGradient` |
| 39 | `apps/mobile/lib/screens/video_call/video_call_disabled_screen.dart` (L34) | 1 | 5. Card border | `PopoTheme.primary` / `ctaGradient` |

### 4.1 Secondary Mobile Pink (`Colors.pink` — 8 Additional Files)

- 1. `apps/mobile/lib/screens/admin/admin_home_screen.dart` (7 hits, `Colors.pink`, lines: 1425, 1426, 1525, 1530, 1531, 1548)
- 2. `apps/mobile/lib/screens/gifts/gift_catalog_screen.dart` (2 hits, `Colors.pink`, lines: 434, 566)
- 3. `apps/mobile/lib/screens/gifts/gift_detail_sheet.dart` (3 hits, `Colors.pink`, lines: 217, 222, 302)
- 4. `apps/mobile/lib/screens/pk/pk_activity_slot_screen.dart` (1 hits, `Colors.pink`, lines: 470)
- 5. `apps/mobile/lib/screens/pk/pk_discovery_tab_screen.dart` (1 hits, `Colors.pink`, lines: 676)
- 6. `apps/mobile/lib/screens/recognition/recognition_screen.dart` (3 hits, `Colors.pink`, lines: 799, 847, 1146)
- 7. `apps/mobile/lib/screens/wallet/coin_history_screen.dart` (1 hits, `Colors.pink`, lines: 237)
- 8. `apps/mobile/lib/screens/wallet/wallet_screen.dart` (1 hits, `Colors.pink`, lines: 1681)

## 5. Strict Web Kill-List (96 Files — `#FF1A6C` / `#FF1768`)

| # | File | Strict Hits | Primary Classification | Target Token |
|---:|---|---:|---|---|
| 1 | `apps/web/app/login/page.tsx` (L342) | 24 | 7. Login accent | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 2 | `apps/web/components/create/CreatePostScreen.tsx` (L573) | 20 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 3 | `apps/web/app/complete-profile/page.tsx` (L284) | 18 | 7. Login accent | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 4 | `apps/web/components/live/ViewerRoomScreen.tsx` (L501) | 15 | 5. Card border | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 5 | `apps/web/components/poppo/PoppoTermsGate.tsx` (L193) | 15 | 3. Active navigation | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 6 | `apps/web/app/forgot-password/page.tsx` (L75) | 14 | 7. Login accent | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 7 | `apps/web/app/reset-password/page.tsx` (L89) | 13 | 7. Login accent | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 8 | `apps/web/app/user-id/page.tsx` (L157) | 13 | 7. Login accent | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 9 | `apps/web/components/square/SquareDiscoveryScreen.tsx` (L280) | 13 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 10 | `apps/web/components/square/SquareFeedScreen.tsx` (L534) | 13 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 11 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` (L259) | 12 | 5. Card border | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 12 | `apps/web/components/new-host-pack/StarterPackSections.tsx` (L75) | 12 | 5. Card border | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 13 | `apps/web/components/notifications/NotificationsScreen.tsx` (L397) | 12 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 14 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` (L151) | 12 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 15 | `apps/web/components/inbox/InboxScreen.tsx` (L362) | 11 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 16 | `apps/web/components/references/DesignSystemReferenceCard.tsx` (L8) | 11 | 10. Legacy or unused styling (Reference) | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 17 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` (L107) | 10 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 18 | `apps/web/components/notices/SystemNoticesScreen.tsx` (L221) | 10 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 19 | `apps/web/components/square/SquarePostCard.tsx` (L44) | 10 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 20 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` (L276) | 9 | 5. Card border | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 21 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` (L232) | 9 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 22 | `apps/web/components/invites/InviteSharePanel.tsx` (L80) | 9 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 23 | `apps/web/components/invites/InvitesScreen.tsx` (L188) | 9 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 24 | `apps/web/components/comments/CommentCard.tsx` (L87) | 8 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 25 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` (L253) | 8 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 26 | `apps/web/components/inbox/ChatWindow.tsx` (L142) | 8 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 27 | `apps/web/components/notifications/NotificationCard.tsx` (L24) | 8 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 28 | `apps/web/components/pk/PKFourHostArena.tsx` (L174) | 8 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 29 | `apps/web/components/comments/CommentComposer.tsx` (L67) | 7 | 5. Card border | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 30 | `apps/web/components/create/MediaAttachmentEditors.tsx` (L98) | 7 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 31 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` (L132) | 7 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 32 | `apps/web/components/fan-club/FanClubScreen.tsx` (L206) | 7 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 33 | `apps/web/components/task-level/TaskLevelScreen.tsx` (L145) | 7 | 5. Card border | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 34 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` (L183) | 6 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 35 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` (L181) | 6 | 5. Card border | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 36 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` (L14) | 6 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 37 | `apps/web/lib/squareCommunity.ts` (L310) | 6 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 38 | `apps/web/components/inbox/ProfilePreviewModal.tsx` (L30) | 5 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 39 | `apps/web/components/notifications/NotificationDetailView.tsx` (L50) | 5 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 40 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` (L39) | 5 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 41 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` (L36) | 5 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 42 | `apps/web/components/fan-club/FanClubProfileView.tsx` (L219) | 4 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 43 | `apps/web/components/square/SquarePostDetailScreen.tsx` (L517) | 4 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 44 | `apps/web/components/square/SquareWebNavbar.tsx` (L55) | 4 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 45 | `apps/web/app/design-system/page.tsx` (L74) | 3 | 10. Legacy or unused styling (Reference) | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 46 | `apps/web/components/comments/ReportModal.tsx` (L217) | 3 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 47 | `apps/web/components/daily-tasks/DailyProgressSummary.tsx` (L37) | 3 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 48 | `apps/web/components/daily-tasks/mockDailyTasksData.ts` (L62) | 3 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 49 | `apps/web/components/earning-identity/IdentityDocumentSection.tsx` (L159) | 3 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 50 | `apps/web/components/earning-identity/IdentityHelpSection.tsx` (L50) | 3 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 51 | `apps/web/components/earning-identity/VerificationProgressTracker.tsx` (L91) | 3 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 52 | `apps/web/components/inbox/InboxAvatar.tsx` (L14) | 3 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 53 | `apps/web/components/new-host-pack/WelcomeHeroCard.tsx` (L49) | 3 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 54 | `apps/web/components/notices/NoticeCard.tsx` (L29) | 3 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 55 | `apps/web/components/notices/NoticeDetailView.tsx` (L37) | 3 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 56 | `apps/web/components/earning-identity/VerificationStatusPanel.tsx` (L96) | 2 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 57 | `apps/web/components/event-leaderboard/FeaturedEventCard.tsx` (L23) | 2 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 58 | `apps/web/components/inbox/ChatsListPanel.tsx` (L93) | 2 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 59 | `apps/web/components/inbox/ContactsTabPanel.tsx` (L67) | 2 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 60 | `apps/web/components/inbox/ReportBlockModal.tsx` (L99) | 2 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 61 | `apps/web/components/inbox/RequestsTabPanel.tsx` (L54) | 2 | 5. Card border | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 62 | `apps/web/components/invites/InviteContactsPanel.tsx` (L137) | 2 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 63 | `apps/web/components/invites/InviteHistoryPanel.tsx` (L200) | 2 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 64 | `apps/web/components/new-host-pack/LearningStepDetailView.tsx` (L124) | 2 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 65 | `apps/web/components/notices/NoticeStyleBadge.tsx` (L37) | 2 | 5. Card border | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 66 | `apps/web/components/notifications/NotificationSettingsModal.tsx` (L100) | 2 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 67 | `apps/web/components/poppo/PoppoLogo.tsx` (L26) | 2 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 68 | `apps/web/components/square/SquareCreatePreviewModal.tsx` (L63) | 2 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 69 | `apps/web/components/square/squareLocalStore.ts` (L81) | 2 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 70 | `apps/web/components/task-level/LevelProgressHeroCard.tsx` (L63) | 2 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 71 | `apps/web/components/task-level/mockTaskLevelData.ts` (L262) | 2 | 5. Card border | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 72 | `apps/web/components/ui/Badge.tsx` (L21) | 2 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 73 | `apps/web/lib/messaging.ts` (L133) | 2 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 74 | `apps/web/app/following/page.tsx` (L16) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 75 | `apps/web/app/inbox/page.tsx` (L16) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 76 | `apps/web/app/live/[tab]/page.tsx` (L38) | 1 | 8. Live chrome | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 77 | `apps/web/app/live/page.tsx` (L23) | 1 | 8. Live chrome | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 78 | `apps/web/app/party/page.tsx` (L16) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 79 | `apps/web/app/profile/page.tsx` (L16) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 80 | `apps/web/components/comments/commentsLocalStore.ts` (L12) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 81 | `apps/web/components/daily-tasks/TaskDetailView.tsx` (L143) | 1 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 82 | `apps/web/components/earning-identity/mockEarningIdentityData.ts` (L118) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 83 | `apps/web/components/event-leaderboard/EventDetailsView.tsx` (L156) | 1 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 84 | `apps/web/components/event-leaderboard/mockEventLeaderboardData.ts` (L475) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 85 | `apps/web/components/event-leaderboard/MyEventRankingCard.tsx` (L56) | 1 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 86 | `apps/web/components/event-leaderboard/ParticipantDetailView.tsx` (L193) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 87 | `apps/web/components/fan-club/FanBadgePreviewModal.tsx` (L63) | 1 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 88 | `apps/web/components/fan-club/mockFanClubData.ts` (L29) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 89 | `apps/web/components/homepage/HeroSection.tsx` (L137) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 90 | `apps/web/components/host-rankings/HostRankingDetailView.tsx` (L193) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 91 | `apps/web/components/host-rankings/MyRankingCard.tsx` (L55) | 1 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 92 | `apps/web/components/invites/InviteDetailView.tsx` (L51) | 1 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 93 | `apps/web/components/notifications/NotificationPreviewModals.tsx` (L209) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 94 | `apps/web/components/square/SquareShareReportModal.tsx` (L52) | 1 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 95 | `apps/web/components/task-level/LevelCardList.tsx` (L84) | 1 | 2. Button background / CTA | `primary` (`#7B2BFF`) / `bg-cta-gradient` |
| 96 | `apps/web/components/video-call/FutureVideoCallPreview.tsx` (L70) | 1 | 1. Public primary color | `primary` (`#7B2BFF`) / `bg-cta-gradient` |

> Note: An additional **236 web files** contain Tailwind `*-pink-*` classes or secondary hexes (`#FF4D8D`, `#e0125c`, etc.), including `118` Admin UI files — inspect public UI hits in K2 after strict `#FF1A6C`/`#FF1768` removal.