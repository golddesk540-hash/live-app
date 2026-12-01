# KIGIO LIVE — K5 / PROMPT 04 FINAL STAGING PROVIDER QA & SIGN-OFF
**Phase:** K5 / Prompt 04 — Complete Staging Provider QA & Final Sign-Off  
**Scope:** WebSocket, Media / Agora, Party Media, Sandbox Payment, OTP  
**Security Note:** All secret values remain strictly redacted; no secrets were committed or exposed.

---

## 1. Final K5 Scorecard (`#1`–`#13`)

| # | Requirement | Static / Unit Verification | Live Staging Runtime Gate | Status |
|---|---|---|---|---|
| 1 | WebSocket ON and verified | Flag `USE_REAL_WEBSOCKET=true` in both `.env.staging` + `NEXT_PUBLIC_WS_URL=wss://staging.popolive.com/ws/`; `ws_service_test.dart` (`PASS`) | Staging WS/Redis cluster unreachable locally | **BLOCKED** |
| 2 | Media / Agora ON and verified | Flag `USE_REAL_MEDIA=true` in both `.env.staging`; Web App ID/Cert set | `apps/api/.env.staging` `AGORA_*` `<EMPTY>` + no live 2-device channel test | **BLOCKED** |
| 3 | Party Media ON and verified | Flag `USE_REAL_PARTY_MEDIA=true` in both `.env.staging` | `apps/api/.env.staging` `AGORA_PARTY_*` / `LIVEKIT_*` `<EMPTY>` | **BLOCKED** |
| 4 | Sandbox Payment ON and verified | Flag `USE_REAL_PAYMENTS=true` in both `.env.staging`; `wallet_service_test.dart` (`PASS`) | All `STRIPE_*` / `JAZZCASH_*` / `EASYPAISA_*` / `PAYFAST_*` `<EMPTY>` | **BLOCKED** |
| 5 | OTP ON and verified | Flag `USE_REAL_OTP=true` in both `.env.staging`; Web local sandbox SMS URL configured | `TWILIO_*` & API `LOCAL_SMS_*` `<EMPTY>`; `:4001` gateway not running | **BLOCKED** |
| 6 | OTP E2E proof (`K5-01`) | `auth_flow_test.dart` + `auth_test.dart` (`PASS`) | Live staging OTP delivery & verification pending | **BLOCKED** |
| 7 | Agora Live proof (`K5-02`) | `s5_video_call_test.dart` + `purple_live_redesign_test.dart` (`PASS`) | Live 2-account publish/subscribe media reception pending | **BLOCKED** |
| 8 | Party Seat proof (`K5-03`) | `purple_party_redesign_test.dart` (`PASS`, 9 seats verified) | Live server-confirmed seat assignment pending | **BLOCKED** |
| 9 | Gift WebSocket proof (`K5-04`) | `ws_service_test.dart` + `purple_gifts_pk_redesign_test.dart` (`PASS`) | Live sender-to-recipient WS gift delivery pending | **BLOCKED** |
| 10 | Wallet Top-Up proof (`K5-05`) | `wallet_service_test.dart` (`PASS`) | Live sandbox checkout + callback + idempotent credit pending | **BLOCKED** |
| 11 | Failure handling verified | Unit/widget error states verified | Live provider negative tests pending | **BLOCKED** |
| 12 | Environment separation | `NEXT_PUBLIC_WS_URL` isolated to `wss://staging.popolive.com/ws/`; prod flags untouched (`PASS`) | Reachable staging DB/Redis/WS hosts pending | **PASS** |
| 13 | Existing functionality preserved | `0` files modified in `apps/api/src`, `apps/web/app/api`, `apps/web/data/migrations`, `apps/mobile/lib/api`; locked 70% share, Lv.5 Go Live, 18+ age, 9 Party seats preserved | — | **PASS** |

**Overall K5 Final Status:** **`BLOCKED`**  
*(Per Section 12/13 rules, K5 cannot be marked `PASS` and the Section 13 completion statement is withheld until real staging credentials are provisioned and all 5 live staging runtime proofs + negative tests succeed.)*

---

## 2. Outstanding Defect Register
- **`K5-DEF-01` (Blocker):** Sandbox payment credentials (`STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`) are `<EMPTY>` in `apps/web/.env.staging` and `apps/api/.env.staging`.
- **`K5-DEF-02` (Blocker):** `apps/api/.env.staging` is missing `AGORA_APP_ID`, `AGORA_APP_CERTIFICATE`, `AGORA_PARTY_APP_ID` / `LIVEKIT_*`, `TWILIO_*`, and `LOCAL_SMS_*` credentials.
- **`K5-DEF-03` (Blocker):** `DATABASE_URL`, `REDIS_URL`, `AUTH_SECRET`, and `CONSENT_SECRET_KEY` in `.env.staging` use internal placeholders (`*.popolive.internal`), preventing local runtime execution of the 5 staging E2E workflows.
