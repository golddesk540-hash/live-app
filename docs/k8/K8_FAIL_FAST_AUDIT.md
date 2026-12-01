# KIGIO LIVE — K8 / PROMPT 01
# COMPLETE FAIL-FAST AUDIT & SILENT FIXTURE DETECTION
**Scope:** Read-only Fail-Fast & Silent Fallback Audit across Mobile (`apps/mobile/lib/`), Web (`apps/web/lib/`, `apps/web/components/`), and API (`apps/api/src/`). Zero source files modified in Prompt 01.

---

## 1. Repository Scan Metrics
- **Mobile (`apps/mobile/lib/`, excluding `design/`):** `42` empty `catch (_) {}` blocks; `206` `DesignFixtures.` references.
- **Web (`apps/web/lib/` & `apps/web/components/`):** `86` empty `catch` blocks; `94` `DesignFixtures.` references.

---

## 2. Critical & High Silent Fallback Findings (Verified Paths)

| ID | Module | File & Line | Feature Flag | Actual Behavior | Expected Fail-Fast Behavior | Severity |
|---|---|---|---|---|---|---|
| **K8-FB-01** | Live | `apps/mobile/lib/screens/live/viewer_room_screen.dart:175` | `ApiConfig.useLiveApi` | `_joinLiveRoom()` catches exceptions with empty `catch (_) {}` and proceeds with fixture room/viewer display. | Surface connection error state (`_isError = true`) or visible error banner when `useLiveApi` is ON. | **High** |
| **K8-FB-02** | Economy / Live | `apps/mobile/lib/screens/live/viewer_room_screen.dart:150` | `ApiConfig.useEconomyApi` | `_fetchViewerCoinBalance()` catches exceptions with empty `catch (_) {}`, silently leaving `_liveCoinBalance == null`. | Log/surface balance fetch failure instead of falling back silently. | **High** |
| **K8-FB-03** | Live Heartbeat | `apps/mobile/lib/screens/live/viewer_room_screen.dart:200` | `ApiConfig.useLiveApi` | Heartbeat `catch (_) {}` suppresses API errors silently. | Track/surface repeated heartbeat disconnect errors. | **Medium** |
| **K8-FB-04** | WebSocket | `apps/mobile/lib/api/services/ws_service.dart:125,245`, `apps/web/lib/wsClient.ts:133,267,278` | `USE_REAL_WEBSOCKET` | Empty `catch` blocks in WS parsing/handlers suppress malformed/failed event errors. | Emit/log WS parse/connection errors to connection state listeners. | **Medium** |
| **K8-FB-05** | Economy / Billing | `apps/mobile/lib/services/economy/wallet_service.dart:45`, `in_app_billing_service.dart:91`, `apps/web/lib/wallet.ts:338` | `USE_ECONOMY_API` / `USE_REAL_PAYMENTS` | Empty `catch` blocks suppress exceptions in secondary/helper paths. | Propagate or report structured error responses without silent suppression. | **Medium** |
| **K8-FB-06** | Party | `apps/mobile/lib/screens/party/party_room_screen.dart:116` | `ApiConfig.usePartyApi` | Empty `catch (_) {}` around fixture chat seeding. | Gate fixture chat seeding strictly behind `!ApiConfig.usePartyApi`. | **Low** |

---

## 3. Five-Module Audit Summary
- **Live:** `ExploreHomeScreen` and `SearchScreen` properly gate fixture fallbacks when `ApiConfig.useLiveApi = true`; `ViewerRoomScreen` (`:150, :175, :200`) has empty `catch (_) {}` blocks that suppress live join/balance/heartbeat errors.
- **Party:** `PartyDiscoveryScreen` properly shows `PopoErrorState` when `ApiConfig.usePartyApi = true` and API fails; `PartyRoomScreen:116` has a low-severity empty catch on fixture chat seeding.
- **Economy:** `UniversalGiftPanel` and `LuckyGiftSheet` show explicit error states with Retry; `ViewerRoomScreen:150` and `wallet_service.dart:45` / `wallet.ts:338` have empty catches.
- **Near:** `NearDiscoveryScreen` properly sets `_errorMessage` and renders `PopoErrorState` with Retry when `useNearApi` is ON.
- **Video:** `VideoCallRateCardSheet` and `VideoCallHistoryScreen` surface `_errorMessage` with Retry; `VideoCallDisabledScreen` handles `useVideoCallApi = false`.

---

## 4. Recommended Fix Plan (for K8 / Prompt 02)
1. Replace empty `catch (_) {}` in `ViewerRoomScreen` (`_joinLiveRoom`, `_fetchViewerCoinBalance`) with explicit error reporting when `ApiConfig.useLiveApi` / `ApiConfig.useEconomyApi` is `true`.
2. Ensure `PartyRoomScreen` fixture chat seeding only runs when `!ApiConfig.usePartyApi`.
3. Add fail-fast logging/error propagation in `ws_service.dart` / `wsClient.ts` where empty `catch` blocks suppress socket failures.

**K8 / PROMPT 01 STATUS: `PASS`** *(Read-only audit complete; zero source files modified.)*
