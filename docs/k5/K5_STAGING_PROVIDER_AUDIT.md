# KIGIO LIVE — K5 / PROMPT 01
# COMPLETE STAGING PROVIDER AUDIT & CONFIGURATION MATRIX
**Scope:** Staging infrastructure & provider audit (`WebSocket`, `Media / Agora`, `Party Media`, `Sandbox Payment`, `OTP`) across `apps/web/`, `apps/api/`, and `apps/mobile/`  
**Security Note:** All secret values (`*SECRET*`, `*KEY*`, `*TOKEN*`, `*PASSWORD*`, `*SALT*`, `*CERT*`, `*SID*`) are strictly redacted.

---

## 1. Staging Provider Inventory (5/5 Providers)

| Provider | Existing Integration | `apps/web/.env.staging` | `apps/api/.env.staging` | `apps/mobile` (`api_config.dart`) | Staging Required State | Current Audit Status |
|---|---|---|---|---|---|---|
| **WebSocket** | `apps/web/lib/wsClient.ts`, `wsBroadcast.ts`, `apps/mobile/lib/api/services/ws_service.dart` | `USE_REAL_WEBSOCKET=true`, `NEXT_PUBLIC_WS_URL=wss://kigolive.com/ws/` (**points to prod!**) | `USE_REAL_WEBSOCKET=false`, `WEBSOCKET_PORT=4001`, `REDIS_PUBSUB_URL` placeholder | `useRealWebsocket=true` (default) | **ON** | **MISCONFIGURED** (URL points to prod; API flag `false`) |
| **Media / Agora** | `apps/web/lib/mediaService.ts`, `apps/mobile/lib/services/live/agora_rtc_service.dart`, `agora_video_call_service.dart` | `USE_REAL_MEDIA=true`, `AGORA_APP_ID` + `AGORA_APP_CERTIFICATE` + `AGORA_WEBHOOK_SECRET` + `MEDIA_WEBHOOK_SECRET` set | `USE_REAL_MEDIA=false`, `AGORA_APP_ID` / `AGORA_APP_CERTIFICATE` `<EMPTY>` | `useRealMedia=false` (override via `--dart-define=USE_REAL_MEDIA=true`) | **ON** | **PARTIAL** (Web set; API & Mobile flags `false`) |
| **Party Media** | `apps/web/lib/partyMediaService.ts`, `apps/mobile/lib/services/party/party_session_manager.dart` | `USE_REAL_PARTY_MEDIA=true`, `PARTY_WEBHOOK_SECRET` set | `USE_REAL_PARTY_MEDIA=false`, `AGORA_PARTY_APP_ID` / `LIVEKIT_*` `<EMPTY>` | `useRealPartyMedia=false` (override via `--dart-define=USE_REAL_PARTY_MEDIA=true`) | **ON** | **PARTIAL** (Web set; API & Mobile flags `false`) |
| **Sandbox Payment** | `apps/web/lib/paymentService.ts` | `USE_REAL_PAYMENTS=true`, `STRIPE_*` `<EMPTY>` | `USE_REAL_PAYMENTS=false`, `STRIPE_*` / `JAZZCASH_*` / `EASYPAISA_*` / `PAYFAST_*` `<EMPTY>` | `useRealPayments=false` (override via `--dart-define=USE_REAL_PAYMENTS=true`) | **ON** | **BLOCKED** (All sandbox payment keys `<EMPTY>`) |
| **OTP** | `apps/web/lib/otpService.ts` | `USE_REAL_OTP=true`, `LOCAL_SMS_GATEWAY_URL=http://127.0.0.1:4001/api/sandbox/sms`, `LOCAL_SMS_API_KEY` set, `TWILIO_*` `<EMPTY>` | `USE_REAL_OTP=false`, `TWILIO_*` & `LOCAL_SMS_*` `<EMPTY>` | `useRealOtp=false` (override via `--dart-define=USE_REAL_OTP=true`) | **ON** | **PARTIAL** (Local sandbox SMS on Web only; Twilio/API `<EMPTY>`) |

---

## 2. Environment Separation Matrix

| Environment | `apps/web` File | `apps/api` File | `apps/mobile` (`ApiConfig`) | Notes |
|---|---|---|---|---|
| **Local Dev** | `apps/web/.env.development`, `.env.local` | `apps/api/.env.development`, `.env` | `localhostBaseUrl` / `androidEmulatorBaseUrl` (`10.0.2.2:3000`) | Local sandbox / fixture flags |
| **Staging** | `apps/web/.env.staging` (`NODE_ENV=staging`) | `apps/api/.env.staging` (`NODE_ENV=staging`) | Staging URL via `setCustomBaseUrl` + `--dart-define` | `NEXT_PUBLIC_WS_URL` leaks prod `wss://kigolive.com/ws/` |
| **Production** | `apps/web/.env.production` (`NODE_ENV=production`) | `apps/api/.env.production` (`NODE_ENV=production`) | `productionBaseUrl` (`https://kigolive.com`) | All `USE_REAL_*` flags remain `false` until cutover |

---

## 3. Feature Flag Matrix (`apps/web/lib/phase8Flags.ts` & `api_config.dart`)

| Flag | `apps/web/.env.staging` | `apps/api/.env.staging` | `apps/mobile` Default | `apps/web/.env.production` |
|---|---|---|---|---|
| `USE_REAL_WEBSOCKET` | `true` | `false` | `true` | `false` |
| `USE_REAL_MEDIA` | `true` | `false` | `false` | `false` |
| `USE_REAL_PARTY_MEDIA` | `true` | `false` | `false` | `false` |
| `USE_REAL_PAYMENTS` | `true` | `false` | `false` | `false` |
| `USE_REAL_OTP` | `true` | `false` | `false` | `false` |

---

## 4. Provider Dependency Map
- **Mobile → API:** `apps/mobile/lib/api/api_client.dart` + `api_config.dart` → Next.js API routes (`apps/web/app/api/**`) / `apps/api`
- **Web → API:** `apps/web/components/**` → `apps/web/app/api/**`
- **API → WebSocket:** `apps/web/lib/wsBroadcast.ts` + `apps/web/lib/wsClient.ts` + `apps/mobile/lib/api/services/ws_service.dart` → `NEXT_PUBLIC_WS_URL` / `WEBSOCKET_PORT=4001` + `REDIS_PUBSUB_URL`
- **Mobile / Web → Agora Media:** `agora_rtc_service.dart` / `agora_video_call_service.dart` / `mediaService.ts` → `AGORA_APP_ID`, `AGORA_APP_CERTIFICATE`, `AGORA_WEBHOOK_SECRET`, `MEDIA_WEBHOOK_SECRET`
- **Party → Party Media:** `party_session_manager.dart` / `partyMediaService.ts` → `USE_REAL_PARTY_MEDIA`, `PARTY_WEBHOOK_SECRET`, `AGORA_PARTY_APP_ID` / `LIVEKIT_*`
- **Wallet → Sandbox Payment:** `paymentService.ts` → `USE_REAL_PAYMENTS`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (plus regional sandbox keys if enabled)
- **Login → OTP Provider:** `otpService.ts` → `USE_REAL_OTP`, `LOCAL_SMS_GATEWAY_URL` / `TWILIO_*`

---

## 5. Missing Configuration & Risk Register (Redacted)

| ID | Scope | Finding | Risk | Required Correction |
|---|---|---|---|---|
| **K5-CFG-01** | `apps/web/.env.staging` | `NEXT_PUBLIC_WS_URL=wss://kigolive.com/ws/` points to production domain. | **High** (staging traffic hits prod WS) | Point `NEXT_PUBLIC_WS_URL` to staging WS endpoint. |
| **K5-CFG-02** | `apps/api/.env.staging` | All 5 `USE_REAL_*` flags are `false` and `AGORA_*`, `STRIPE_*`, `TWILIO_*`, `LOCAL_SMS_*` are `<EMPTY>`. | **Blocker** | Populate staging credentials and set the 5 `USE_REAL_*` flags to `true` in `apps/api/.env.staging`. |
| **K5-CFG-03** | `apps/web/.env.staging` | `STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` are `<EMPTY>`. | **Blocker** | Configure Stripe Test/Sandbox keys (`pk_test_*`, `sk_test_*`, `whsec_*`). |
| **K5-CFG-04** | `apps/web/.env.staging` | `AUTH_SECRET`, `CONSENT_SECRET_KEY`, `DATABASE_URL`, `REDIS_URL` use placeholders (`*.popolive.internal`). | **Blocker** | Provision reachable staging DB/Redis and unique staging secrets. |
| **K5-CFG-05** | `apps/mobile` | Staging builds require `--dart-define` flags for `USE_REAL_OTP`, `USE_REAL_MEDIA`, `USE_REAL_PARTY_MEDIA`, `USE_REAL_PAYMENTS` + staging base URL. | **Medium** | Document staging `--dart-define` build command for Android/iOS/Web runs. |
