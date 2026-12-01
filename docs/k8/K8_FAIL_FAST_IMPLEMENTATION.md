# KIGIO LIVE — K8 / PROMPT 02
# FAIL-FAST IMPLEMENTATION & SILENT FALLBACK REMOVAL

**Status:** `PASS`

## 1. Files Modified
1. `apps/mobile/lib/screens/live/viewer_room_screen.dart`
2. `apps/mobile/lib/screens/party/party_room_screen.dart`
3. `apps/mobile/lib/api/services/ws_service.dart`
4. `apps/web/lib/wsClient.ts`
5. `apps/mobile/test/k8_fail_fast_verification_test.dart` *(new)*

## 2. Defects Corrected (from K8 Prompt 01 Register)
- **K8-FB-01 (`viewer_room_screen.dart`):** `_joinLiveRoom()` now fails fast on all non-success responses and network/timeout exceptions when `ApiConfig.useLiveApi` is ON, rendering `PopoErrorState` with the real error message and retry support (and no fake heartbeat/room fallback). `_topContributors` is initialized empty when `useLiveApi` is ON.
- **K8-FB-02 (`viewer_room_screen.dart`):** `_fetchViewerCoinBalance()` logs provider/network failures and sets `_coinBalanceError`. `_buildGiftSheet()` no longer falls back to `DesignFixtures.currentCoinBalance` when `ApiConfig.useEconomyApi` is ON — displaying `'Unavailable'` when balance fetch failed.
- **K8-FB-03 (`viewer_room_screen.dart`):** Heartbeat now logs failures and fails fast into `PopoErrorState` after 3 consecutive failures (`Live connection lost. Please retry.`). `_leaveLiveRoom()` and `_fetchLiveChatMessages()` log diagnostics instead of suppressing exceptions.
- **K8-FB-04 (`ws_service.dart`, `wsClient.ts`):** Added diagnostic logging and `error` event emission (`category: 'parse_error'`) on malformed WebSocket payloads, plus listener/disconnect error logging.
- **K8-FB-05 (`wallet_service.dart:45`, `in_app_billing_service.dart:91`, `wallet.ts:338`):** Verified benign — platform detection fallback (`'android'`) and Redis cache-miss fallthrough to authoritative PostgreSQL transaction. No code change required.
- **K8-FB-06 (`party_room_screen.dart`):** Fixture chat seeding (`DesignFixtures.liveViewer.recentChatMessages.take(2)`) is now strictly gated behind `!ApiConfig.usePartyApi` with error logging.

## 3. Verification Results
- `flutter test test/k8_fail_fast_verification_test.dart test/k8_negative_testing_suites_test.dart` -> `+10: All tests passed!`
- `flutter analyze lib/screens/live/viewer_room_screen.dart lib/screens/party/party_room_screen.dart lib/api/services/ws_service.dart` -> `No issues found!`
- `npx tsc --noEmit` (`apps/web`) -> `0` errors
- `git diff --stat` -> `4 files changed, 175 insertions(+), 40 deletions(-)` (plus 1 new test file).
