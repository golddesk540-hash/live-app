# K0 / Token Lock Deliverable 04 — Complete Pink Kill-List (`#FF1A6C` / `#FF1768`)

> **Phase:** K0 — Purple Design System & Token Lock (`K0 / PROMPT 03`)  
> **Document ID:** `K0-PT-04`  
> **Scan Date:** 1 December 2026  
> **Rule:** **DO NOT DELETE OR MODIFY CODE DURING K0.** This file is the authoritative K2 elimination target list.  
> **Target Replacement:** Replace UI primary hits with `PopoTheme.primary` / `#7B2BFF`, `ctaGradient`, or `#FF2D55` (only where strictly a LIVE badge) / `#FF3B30` (danger/alert only).  

---

## Summary Counts (Verified Across Repository)

- **Flutter Mobile (`apps/mobile/lib/**/*.dart`):** **39 files** matching `#FF1A6C`, `#FF1768`, `0xFFFF1768`, `0xFFFF1A6C`
- **Web Frontend (`apps/web/{components,app,tokens,lib}/**/*.{ts,tsx,css}`):** **96 files** matching `#FF1A6C`, `#FF1768`
- **Total Files Targeted in K2:** **135 files**

---

## Part A — Mobile Dart Files (39 Files)

| # | Hits | File Path | K2 Priority Tier |
|---:|---:|---|---|
| 1 | 20 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | Tier 5 (Me / Business) |
| 2 | 16 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | Tier 3 (PK & Gifts) |
| 3 | 13 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | Tier 5 (Rankings) |
| 4 | 12 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | Tier 5 (Events) |
| 5 | 7 | `apps/mobile/lib/screens/earning_identity/earning_identity_screen.dart` | Tier 5 (Me / Identity) |
| 6 | 6 | `apps/mobile/lib/screens/task_level/task_level_screen.dart` | Tier 5 (Me / Levels) |
| 7 | 5 | `apps/mobile/lib/screens/daily_tasks/daily_host_tasks_screen.dart` | Tier 5 (Tasks) |
| 8 | 5 | `apps/mobile/lib/screens/new_host_pack/new_host_pack_screen.dart` | Tier 5 (Host Pack) |
| 9 | 5 | `apps/mobile/lib/screens/pk/widgets/pk_gift_sheet_dialog.dart` | Tier 3 (PK & Gifts) |
| 10 | 4 | `apps/mobile/lib/screens/fan_club/fan_club_screen.dart` | Tier 5 (Community) |
| 11 | 4 | `apps/mobile/lib/screens/video_call/active_video_call_screen.dart` | Tier 4 (Video Call) |
| 12 | 4 | `apps/mobile/lib/screens/video_call/call_request_screen.dart` | Tier 4 (Video Call) |
| 13 | 4 | `apps/mobile/lib/services/location/location_consent_service.dart` | Tier 6 (Service UI/Dialog) |
| 14 | 3 | `apps/mobile/lib/screens/invites/invites_screen.dart` | Tier 5 (Invites) |
| 15 | 3 | `apps/mobile/lib/screens/live/viewer_room_screen.dart` | Tier 2 (Live Chrome) |
| 16 | 3 | `apps/mobile/lib/screens/notices/system_notices_screen.dart` | Tier 5 (Notices) |
| 17 | 3 | `apps/mobile/lib/screens/video_call/video_call_history_screen.dart` | Tier 4 (Video Call) |
| 18 | 3 | `apps/mobile/lib/screens/video_call/video_call_rate_card_sheet.dart` | Tier 4 (Video Call) |
| 19 | 3 | `apps/mobile/lib/services/messaging/inbox_service.dart` | Tier 6 (Service UI/Colors) |
| 20 | 2 | `apps/mobile/lib/screens/gifts/widgets/gift_animation_banner.dart` | Tier 3 (Gifts) |
| 21 | 2 | `apps/mobile/lib/screens/gifts/widgets/universal_gift_panel.dart` | Tier 3 (Gifts) |
| 22 | 2 | `apps/mobile/lib/screens/live/go_live_gate_screen.dart` | Tier 2 (Go Live) |
| 23 | 2 | `apps/mobile/lib/screens/pk/pk_score_screen.dart` | Tier 3 (PK) |
| 24 | 2 | `apps/mobile/lib/screens/pk/widgets/pk_gift_animation_overlay.dart` | Tier 3 (PK & Gifts) |
| 25 | 2 | `apps/mobile/lib/screens/profile/me_screen.dart` | Tier 5 (Me Residual) |
| 26 | 2 | `apps/mobile/lib/screens/profile/settings_screen.dart` | Tier 5 (Settings) |
| 27 | 2 | `apps/mobile/lib/screens/video_call/incoming_call_screen.dart` | Tier 4 (Video Call) |
| 28 | 2 | `apps/mobile/lib/services/live/live_permission_service.dart` | Tier 6 (Service UI) |
| 29 | 2 | `apps/mobile/lib/services/notifications/push_notification_service.dart` | Tier 6 (Service UI) |
| 30 | 2 | `apps/mobile/lib/services/square/square_service.dart` | Tier 6 (Service UI) |
| 31 | 1 | `apps/mobile/lib/screens/gifts/gift_catalogue_screen.dart` | Tier 3 (Gifts) |
| 32 | 1 | `apps/mobile/lib/screens/live/cover_upload_screen.dart` | Tier 2 (Go Live) |
| 33 | 1 | `apps/mobile/lib/screens/live/face_verification_screen.dart` | Tier 2 (Go Live) |
| 34 | 1 | `apps/mobile/lib/screens/messages/chat_thread_screen.dart` | Tier 5 (Messages Residual) |
| 35 | 1 | `apps/mobile/lib/screens/notifications/notifications_screen.dart` | Tier 5 (Notifications) |
| 36 | 1 | `apps/mobile/lib/screens/pk/pk_4host_battle_screen.dart` | Tier 3 (PK 4-Host) |
| 37 | 1 | `apps/mobile/lib/screens/pk/pk_invite_screen.dart` | Tier 3 (PK) |
| 38 | 1 | `apps/mobile/lib/screens/video_call/call_end_summary_dialog.dart` | Tier 4 (Video Call) |
| 39 | 1 | `apps/mobile/lib/screens/video_call/video_call_disabled_screen.dart` | Tier 4 (Video Call) |

---

## Part B — Web Files (94 Files)

| # | Hits | File Path |
|---:|---:|---|
| 1 | 24 | `apps/web/app/login/page.tsx` |
| 2 | 20 | `apps/web/components/create/CreatePostScreen.tsx` |
| 3 | 18 | `apps/web/app/complete-profile/page.tsx` |
| 4 | 15 | `apps/web/components/live/ViewerRoomScreen.tsx` |
| 5 | 15 | `apps/web/components/poppo/PoppoTermsGate.tsx` |
| 6 | 14 | `apps/web/app/forgot-password/page.tsx` |
| 7 | 13 | `apps/web/components/square/SquareDiscoveryScreen.tsx` |
| 8 | 13 | `apps/web/components/square/SquareFeedScreen.tsx` |
| 9 | 13 | `apps/web/app/reset-password/page.tsx` |
| 10 | 13 | `apps/web/app/user-id/page.tsx` |
| 11 | 12 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` |
| 12 | 12 | `apps/web/components/new-host-pack/StarterPackSections.tsx` |
| 13 | 12 | `apps/web/components/notifications/NotificationsScreen.tsx` |
| 14 | 12 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` |
| 15 | 11 | `apps/web/components/inbox/InboxScreen.tsx` |
| 16 | 11 | `apps/web/components/references/DesignSystemReferenceCard.tsx` |
| 17 | 10 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` |
| 18 | 10 | `apps/web/components/notices/SystemNoticesScreen.tsx` |
| 19 | 10 | `apps/web/components/square/SquarePostCard.tsx` |
| 20 | 9 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` |
| 21 | 9 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` |
| 22 | 9 | `apps/web/components/invites/InviteSharePanel.tsx` |
| 23 | 9 | `apps/web/components/invites/InvitesScreen.tsx` |
| 24 | 8 | `apps/web/components/comments/CommentCard.tsx` |
| 25 | 8 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` |
| 26 | 8 | `apps/web/components/inbox/ChatWindow.tsx` |
| 27 | 8 | `apps/web/components/notifications/NotificationCard.tsx` |
| 28 | 8 | `apps/web/components/pk/PKFourHostArena.tsx` |
| 29 | 7 | `apps/web/components/comments/CommentComposer.tsx` |
| 30 | 7 | `apps/web/components/create/MediaAttachmentEditors.tsx` |
| 31 | 7 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` |
| 32 | 7 | `apps/web/components/fan-club/FanClubScreen.tsx` |
| 33 | 7 | `apps/web/components/task-level/TaskLevelScreen.tsx` |
| 34 | 6 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` |
| 35 | 6 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` |
| 36 | 6 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` |
| 37 | 6 | `apps/web/lib/squareCommunity.ts` |
| 38 | 5 | `apps/web/components/inbox/ProfilePreviewModal.tsx` |
| 39 | 5 | `apps/web/components/notifications/NotificationDetailView.tsx` |
| 40 | 5 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` |
| 41 | 5 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` |
| 42 | 4 | `apps/web/components/fan-club/FanClubProfileView.tsx` |
| 43 | 4 | `apps/web/components/square/SquarePostDetailScreen.tsx` |
| 44 | 4 | `apps/web/components/square/SquareWebNavbar.tsx` |
| 45 | 3 | `apps/web/components/comments/ReportModal.tsx` |
| 46 | 3 | `apps/web/components/daily-tasks/DailyProgressSummary.tsx` |
| 47 | 3 | `apps/web/components/daily-tasks/mockDailyTasksData.ts` |
| 48 | 3 | `apps/web/components/earning-identity/IdentityDocumentSection.tsx` |
| 49 | 3 | `apps/web/components/earning-identity/IdentityHelpSection.tsx` |
| 50 | 3 | `apps/web/components/earning-identity/VerificationProgressTracker.tsx` |
| 51 | 3 | `apps/web/components/inbox/InboxAvatar.tsx` |
| 52 | 3 | `apps/web/components/new-host-pack/WelcomeHeroCard.tsx` |
| 53 | 3 | `apps/web/components/notices/NoticeCard.tsx` |
| 54 | 3 | `apps/web/components/notices/NoticeDetailView.tsx` |
| 55 | 3 | `apps/web/app/design-system/page.tsx` |
| 56 | 2 | `apps/web/components/earning-identity/VerificationStatusPanel.tsx` |
| 57 | 2 | `apps/web/components/event-leaderboard/FeaturedEventCard.tsx` |
| 58 | 2 | `apps/web/components/inbox/ChatsListPanel.tsx` |
| 59 | 2 | `apps/web/components/inbox/ContactsTabPanel.tsx` |
| 60 | 2 | `apps/web/components/inbox/ReportBlockModal.tsx` |
| 61 | 2 | `apps/web/components/inbox/RequestsTabPanel.tsx` |
| 62 | 2 | `apps/web/components/invites/InviteContactsPanel.tsx` |
| 63 | 2 | `apps/web/components/invites/InviteHistoryPanel.tsx` |
| 64 | 2 | `apps/web/components/new-host-pack/LearningStepDetailView.tsx` |
| 65 | 2 | `apps/web/components/notices/NoticeStyleBadge.tsx` |
| 66 | 2 | `apps/web/components/notifications/NotificationSettingsModal.tsx` |
| 67 | 2 | `apps/web/components/poppo/PoppoLogo.tsx` |
| 68 | 2 | `apps/web/components/square/SquareCreatePreviewModal.tsx` |
| 69 | 2 | `apps/web/components/square/squareLocalStore.ts` |
| 70 | 2 | `apps/web/components/task-level/LevelProgressHeroCard.tsx` |
| 71 | 2 | `apps/web/components/task-level/mockTaskLevelData.ts` |
| 72 | 2 | `apps/web/components/ui/Badge.tsx` |
| 73 | 2 | `apps/web/lib/messaging.ts` |
| 74 | 1 | `apps/web/components/comments/commentsLocalStore.ts` |
| 75 | 1 | `apps/web/components/daily-tasks/TaskDetailView.tsx` |
| 76 | 1 | `apps/web/components/earning-identity/mockEarningIdentityData.ts` |
| 77 | 1 | `apps/web/components/event-leaderboard/EventDetailsView.tsx` |
| 78 | 1 | `apps/web/components/event-leaderboard/mockEventLeaderboardData.ts` |
| 79 | 1 | `apps/web/components/event-leaderboard/MyEventRankingCard.tsx` |
| 80 | 1 | `apps/web/components/event-leaderboard/ParticipantDetailView.tsx` |
| 81 | 1 | `apps/web/components/fan-club/FanBadgePreviewModal.tsx` |
| 82 | 1 | `apps/web/components/fan-club/mockFanClubData.ts` |
| 83 | 1 | `apps/web/components/homepage/HeroSection.tsx` |
| 84 | 1 | `apps/web/components/host-rankings/HostRankingDetailView.tsx` |
| 85 | 1 | `apps/web/components/host-rankings/MyRankingCard.tsx` |
| 86 | 1 | `apps/web/components/invites/InviteDetailView.tsx` |
| 87 | 1 | `apps/web/components/notifications/NotificationPreviewModals.tsx` |
| 88 | 1 | `apps/web/components/square/SquareShareReportModal.tsx` |
| 89 | 1 | `apps/web/components/task-level/LevelCardList.tsx` |
| 90 | 1 | `apps/web/components/video-call/FutureVideoCallPreview.tsx` |
| 91 | 1 | `apps/web/app/following/page.tsx` |
| 92 | 1 | `apps/web/app/inbox/page.tsx` |
| 93 | 1 | `apps/web/app/live/[tab]/page.tsx` |
| 94 | 1 | `apps/web/app/live/page.tsx` |
| 95 | 1 | `apps/web/app/party/page.tsx` |
| 96 | 1 | `apps/web/app/profile/page.tsx` |

*(Note: Group count returned 94–96 depending on directory scope; all files listed above will be cleaned and re-verified by `rg`/`Select-String` reaching 0 hits in K2.)*
