# K0 / Audit Deliverable 02 — Public Branding Audit (Popo / poppo / PL / popolive.com)

> **Phase:** K0 — Complete Pink Kill-List & Project Gap Inventory (`K0 / PROMPT 04`)
> **Document ID:** `K0-GA-02`
> **Date:** 1 December 2026

## 1. Summary Findings

- **Mobile User-Facing / Legacy Brand Hits:** **87** occurrences across **46** files (includes Urdu `پوپو لائیو`, `'PL'` mark, `@popolive.com` demo accounts, `POPO-WELCOME-2026`).
- **Web User-Facing / Metadata / Policy Brand Hits:** **823** occurrences across **298** files (excluding `apps/web/app/api/` internal backend handlers).
- **Total Public / Legacy Brand Findings:** **910** hits across **344** files.

## 2. Classification: Public Branding vs. Permitted Internal Technical Identifiers

### 2.1 Permitted Internal Identifiers (DO NOT Rename Unless Store Packaging Demands It)
- Flutter theme & widget symbol names: `PopoTheme`, `PopoStrings`, `PopoTopHeader`, `PopoSearchField`, `PopoIconButton`, `PopoPrimaryButton`.
- Web component symbol names/directories: `components/poppo/*`, `PoppoTermsGate`, `PoppoHeader`, `PoppoFooter` (internal file/type symbols OK; rendered JSX text MUST say **Kigio Live**).
- Database & API schema/keys: PostgreSQL schema `popolive`, JSON fields `hostPoppoId` / `poppoId` / `host_poppo_id`, CSS variable prefixes `--poppo-*`.
- Package/Bundle ID: `com.popolive.app` (subject to `K0-DEC-05`).

### 2.2 Mobile Public Branding Gap Table (46 Files Verified)

| ID | File | Hits | Representative Line & Value | K1 Target Action |
|---|---|---:|---|---|
| B-M001 | `apps/mobile/lib/l10n/strings.dart` | 15 | L53: `'app_name': 'Popo Live',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M002 | `apps/mobile/lib/design/design_fixtures.dart` | 9 | L1528: `peerNickname: 'Popo Support Bot',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M003 | `apps/mobile/lib/screens/profile/me_screen.dart` | 7 | L1150: `'Browse FAQ topics, track active inquiries, or contact the live Popo support team.',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M004 | `apps/mobile/lib/auth/auth_state.dart` | 4 | L255: `cleanId == 'amina@popolive.com') {` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M005 | `apps/mobile/lib/screens/live/pre_live_setup_screen.dart` | 3 | L63: `message: 'Broadcast staged successfully via Popo Fixture Engine',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M006 | `apps/mobile/lib/screens/admin/admin_home_screen.dart` | 2 | L165: `'title': 'Official Popo Partner Gala & PK 🏆',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M007 | `apps/mobile/lib/screens/discovery/banners_carousel.dart` | 2 | L88: `description: 'Connect, Share & Shine on Popo Live',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M008 | `apps/mobile/lib/screens/discovery/explore_home_screen.dart` | 2 | L1412: `eventName: 'Popo Live Star Hunt 2026',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M009 | `apps/mobile/lib/screens/messages/message_state.dart` | 2 | L253: `'All broadcasters are reminded to maintain respectful communication and comply with the Popo Live 18+ community guidelin` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M010 | `apps/mobile/lib/screens/profile/public_profile_screen.dart` | 2 | L124: `'bio': 'Streaming creator & Popo Live community star 🌟',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M011 | `apps/mobile/lib/screens/profile/user_relation_list_screen.dart` | 2 | L307: `? 'Discover talented broadcasters on Popo Live and follow them.'` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M012 | `apps/mobile/lib/screens/square/square_posts_screen.dart` | 2 | L142: `'Beautiful evening with my Popo family! Ready for tonight’s acoustic live session and team PK!',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M013 | `apps/mobile/lib/app.dart` | 1 | L31: `title: 'Popo Live',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M014 | `apps/mobile/lib/models/video_call/video_call_models.dart` | 1 | L173: `peerNickname: json['peerNickname']?.toString() ?? json['peer_nickname']?.toString() ?? 'Popo User',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M015 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | 1 | L924: `'For agency inquiries, dispute resolutions, and partner certifications, please contact Popo Live Creator Support.',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M016 | `apps/mobile/lib/screens/auth/login_screen.dart` | 1 | L244: `'PL',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M017 | `apps/mobile/lib/screens/auth/phone_otp_screen.dart` | 1 | L174: `content: Text('Popo Live OTP: ${result['devOtp']}'),` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M018 | `apps/mobile/lib/screens/auth/splash_screen.dart` | 1 | L122: `'PL',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M019 | `apps/mobile/lib/screens/coin_seller/coin_seller_screen.dart` | 1 | L46: `title: const Text('Popo Live · Coin Seller'),` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M020 | `apps/mobile/lib/screens/gifts/gift_catalog_screen.dart` | 1 | L337: `ur ? 'پوپو لائیو' : 'Popo Live',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M021 | `apps/mobile/lib/screens/gifts/live_gift_demo_screen.dart` | 1 | L130: `title: const Text('Popo Live', style: TextStyle(fontWeight: FontWeight.w900)),` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M022 | `apps/mobile/lib/screens/invites/invites_screen.dart` | 1 | L259: `'Earn 5,000 bonus coins for every friend who joins Popo Live with your code.',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M023 | `apps/mobile/lib/screens/live/go_live_gate_screen.dart` | 1 | L365: `'I agree to adhere to Popo Live Community Guidelines and broadcast safely.',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M024 | `apps/mobile/lib/screens/live/widgets/live_safety_modal.dart` | 1 | L522: `'Review Popo Live streaming terms and policies',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M025 | `apps/mobile/lib/screens/messages/chat_thread_screen.dart` | 1 | L352: `'Popo Live Shield: End-to-end moderated chat environment',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M026 | `apps/mobile/lib/screens/new_host_pack/new_host_pack_screen.dart` | 1 | L175: `final title = data['title'] ?? 'Popo Live Host Starter Pack';` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M027 | `apps/mobile/lib/screens/party/party_room_screen.dart` | 1 | L90: `senderNickname: 'Popo Assistant',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M028 | `apps/mobile/lib/screens/pk/pk_4host_lobby_screen.dart` | 1 | L69: `hintText: 'Enter Host ID or Popo ID',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M029 | `apps/mobile/lib/screens/pk/pk_result_screen.dart` | 1 | L377: `'Fixture PK Battle Result: All battle points and results are simulated locally using Popo Live fixture engine. No real m` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M030 | `apps/mobile/lib/screens/pk/widgets/pk_gift_sheet_dialog.dart` | 1 | L116: `name: 'Popo Dragon',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M031 | `apps/mobile/lib/screens/recognition/recognition_screen.dart` | 1 | L440: `'Popo Live',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M032 | `apps/mobile/lib/screens/store/store_screen.dart` | 1 | L763: `_isUrdu ? 'پوپو لائیو اسٹور' : 'Store',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M033 | `apps/mobile/lib/screens/vip/vip_screen.dart` | 1 | L461: `title: const Text('Popo Live',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M034 | `apps/mobile/lib/screens/wallet/wallet_screen.dart` | 1 | L512: `'Popo Live',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M035 | `apps/mobile/lib/screens/withdrawals/withdrawals_screen.dart` | 1 | L39: `title: const Text('Popo Live · Withdrawals'),` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M036 | `apps/mobile/lib/services/live/live_permission_service.dart` | 1 | L99: `'Popo Live requires camera access to broadcast your live video and microphone access so your audience can hear you. You ` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M037 | `apps/mobile/lib/services/location/location_consent_service.dart` | 1 | L283: `'Popo Live uses your approximate location to show live streams and creators near you when you use the Near feature.',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M038 | `apps/mobile/lib/services/messaging/inbox_service.dart` | 1 | L115: `name: opp['name']?.toString() ?? 'Popo User',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M039 | `apps/mobile/lib/services/messaging/notifications_service.dart` | 1 | L87: `user: n['actorNickname']?.toString() ?? 'Popo User',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M040 | `apps/mobile/lib/services/notifications/push_notification_service.dart` | 1 | L35: `title: map['title']?.toString() ?? map['notification']?['title']?.toString() ?? 'Popo Live',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M041 | `apps/mobile/lib/services/square/square_service.dart` | 1 | L280: `creatorName: creator['name']?.toString() ?? 'Popo User',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M042 | `apps/mobile/lib/services/wallet/in_app_billing_service.dart` | 1 | L120: `description: '${pkg.totalCoins} Popo Coins (${pkg.baseCoins} + ${pkg.bonusCoins} Bonus)',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M043 | `apps/mobile/lib/widgets/popo_app_bar.dart` | 1 | L68: `'PL',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M044 | `apps/mobile/lib/widgets/popo_top_header.dart` | 1 | L118: `'PL',` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M045 | `apps/mobile/android/app/src/main/AndroidManifest.xml` | 1 | L45: `android:label="Popo Live"` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |
| B-M046 | `apps/mobile/pubspec.yaml` | 1 | L2: `description: "Popo Live - Official Multiplatform Live Streaming & Social Entertainment Ecosystem"` | Replace with **Kigio Live** / `KL` or icon / `kigolive.com` |

### 2.3 Web Top Branding Gap Files (Top 50 of 298 Verified Files)

| ID | File | Hits | Area / Impact | K1 Target Action |
|---|---|---:|---|---|
| B-W001 | `apps/web/app/download/page.tsx` | 37 | Public Download Page | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W002 | `apps/web/app/agency/page.tsx` | 25 | Agency Partner Page | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W003 | `apps/web/lib/newsData.ts` | 18 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W004 | `apps/web/components/notices/mockNoticesData.ts` | 14 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W005 | `apps/web/app/policies/refunds/page.tsx` | 13 | Legal Policy Page | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W006 | `apps/web/components/discovery/WebProfilePanel.tsx` | 13 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W007 | `apps/web/components/poppo/PoppoTermsGate.tsx` | 13 | Global Header / Terms Modal | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W008 | `apps/web/components/admin/news-languages-push/mockNewsLanguagesPushData.ts` | 12 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W009 | `apps/web/components/admin/release/mockReleaseData.ts` | 12 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W010 | `apps/web/app/signup/page.tsx` | 11 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W011 | `apps/web/app/policies/terms/page.tsx` | 10 | Legal Policy Page | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W012 | `apps/web/lib/otpService.ts` | 9 | Email / OTP Template | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W013 | `apps/web/lib/squareCommunity.ts` | 9 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W014 | `apps/web/lib/communityApiService.ts` | 8 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W015 | `apps/web/app/about/page.tsx` | 7 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W016 | `apps/web/app/contact/page.tsx` | 7 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W017 | `apps/web/app/design-system/page.tsx` | 7 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W018 | `apps/web/app/login/page.tsx` | 7 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W019 | `apps/web/components/new-host-pack/mockNewHostPackData.ts` | 7 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W020 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | 7 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W021 | `apps/web/lib/design/designFixtures.ts` | 7 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W022 | `apps/web/app/policies/child-protection/page.tsx` | 6 | Legal Policy Page | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W023 | `apps/web/app/policies/privacy/page.tsx` | 6 | Legal Policy Page | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W024 | `apps/web/components/create/CreatePostScreen.tsx` | 6 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W025 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | 6 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W026 | `apps/web/components/finance/ReceiptDetailView.tsx` | 6 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W027 | `apps/web/components/homepage/content.ts` | 6 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W028 | `apps/web/components/notifications/mockNotificationsData.ts` | 6 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W029 | `apps/web/app/policies/recharge-agreement/page.tsx` | 5 | Legal Policy Page | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W030 | `apps/web/components/homepage/DownloadAppSection.tsx` | 5 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W031 | `apps/web/components/inbox/mockInboxData.ts` | 5 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W032 | `apps/web/components/invites/InvitesScreen.tsx` | 5 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W033 | `apps/web/components/live/HostRulesScreen.tsx` | 5 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W034 | `apps/web/.env.production` | 5 | Email / OTP Template | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W035 | `apps/web/app/agency/layout.tsx` | 4 | SEO Metadata / Page Title | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W036 | `apps/web/app/complete-profile/page.tsx` | 4 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W037 | `apps/web/app/download/layout.tsx` | 4 | Public Download Page | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W038 | `apps/web/app/forgot-password/layout.tsx` | 4 | SEO Metadata / Page Title | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W039 | `apps/web/app/live/[tab]/page.tsx` | 4 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W040 | `apps/web/app/login/layout.tsx` | 4 | SEO Metadata / Page Title | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W041 | `apps/web/app/user/[userId]/page.tsx` | 4 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W042 | `apps/web/components/invites/InviteSharePanel.tsx` | 4 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W043 | `apps/web/components/staff/StaffPreviewTool.tsx` | 4 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W044 | `apps/web/lib/mediaService.ts` | 4 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W045 | `apps/web/lib/partyMediaService.ts` | 4 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W046 | `apps/web/app/account/close/page.tsx` | 3 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W047 | `apps/web/app/gifts/page.tsx` | 3 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W048 | `apps/web/app/help/contact/page.tsx` | 3 | Web UI / Data | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W049 | `apps/web/app/policies/layout.tsx` | 3 | Legal Policy Page | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |
| B-W050 | `apps/web/app/policies/page.tsx` | 3 | Legal Policy Page | Cutover copy/links/metadata to **Kigio Live** & `kigolive.com` |

*Full 298-file Web list preserved in audit snapshot (`k0_precise_summary.json`).*