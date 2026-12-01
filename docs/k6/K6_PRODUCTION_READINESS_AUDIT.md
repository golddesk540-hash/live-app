# KIGIO LIVE — K6 / PROMPT 01
# PRODUCTION READINESS AUDIT & VAULT SECRETS
**Scope:** Read-only Production Readiness, Vault/Secret Management, Domain Alignment & Cutover Audit (`apps/web`, `apps/api`, `apps/mobile`)  
**Security Note:** Zero secret values are included; only variable names and redacted status are listed.

---

## 1. Production Readiness Matrix

| Component | Configuration Source | Current Production Status | Signed Matrix / Approval |
|---|---|---|---|
| **WebSocket** | `apps/web/.env.production` (`NEXT_PUBLIC_WS_URL=wss://ws.popolive.com`), `apps/api/.env.production` (`WEBSOCKET_PORT=4001`, `USE_REAL_WEBSOCKET=false`) | **BLOCKED** (`USE_REAL_WEBSOCKET=false`, domain mismatch `ws.popolive.com` vs `kigolive.com`) | Pending signed matrix |
| **Media / Agora** | `apps/web/.env.production` & `apps/api/.env.production` (`AGORA_APP_ID`, `AGORA_APP_CERTIFICATE` `<EMPTY>`, `USE_REAL_MEDIA=false`) | **BLOCKED** (Credentials `<EMPTY>`, flag `false`) | Pending signed matrix |
| **Party Media** | `apps/api/.env.production` (`AGORA_PARTY_*`, `LIVEKIT_*` `<EMPTY>`, `USE_REAL_PARTY_MEDIA=false`) | **BLOCKED** (Credentials `<EMPTY>`, flag `false`) | Pending signed matrix |
| **Payment** | `apps/web/.env.production` & `apps/api/.env.production` (`STRIPE_*`, `JAZZCASH_*`, `EASYPAISA_*`, `PAYFAST_*` `<EMPTY>`, `USE_REAL_PAYMENTS=false`) | **BLOCKED** (All live payment keys `<EMPTY>`, flag `false`) | Pending signed matrix |
| **Authentication** | `apps/web/.env.production` & `apps/api/.env.production` (`AUTH_SECRET`, `CONSENT_SECRET_KEY`, `ADMIN_JWT_SECRET` set; `DATABASE_URL` placeholder) | **BLOCKED** (`DATABASE_URL` uses `prod_password_placeholder@prod-db-cluster.popolive.internal`) | Pending signed matrix |
| **OTP** | `apps/web/.env.production` & `apps/api/.env.production` (`TWILIO_*`, `LOCAL_SMS_*` `<EMPTY>`, `USE_REAL_OTP=false`) | **BLOCKED** (Credentials `<EMPTY>`, flag `false`) | Pending signed matrix |
| **Domain** | `apps/mobile/lib/api/api_config.dart` (`https://kigolive.com`), `apps/web/.env.production` (`https://kigolive.com`), `apps/api/.env.production` (`https://api.popolive.com`) | **PARTIAL / DRIFT** (Web & Mobile use `kigolive.com`; Web WS & API still reference `popolive.com`) | Approved domain `kigolive.com` |

---

## 2. Vault & Secret Inventory (Names Only — Redacted)
- **Vault Integration Status:** No HashiCorp Vault or cloud Secret Manager SDK/integration exists in the repository; deployment currently relies on `.env.production` files and VPS scripts (`apps/web/deploy-vps.cjs`, `apps/web/deploy-p8-live.cjs`).
- **Required Production Secret Names:**
  - **Database & Cache:** `DATABASE_URL` (`<PLACEHOLDER>`), `REDIS_URL`, `REDIS_PUBSUB_URL`
  - **Auth & Signing:** `AUTH_SECRET`, `CONSENT_SECRET_KEY`, `ADMIN_JWT_SECRET`
  - **Agora / Media / Party:** `AGORA_APP_ID` (`<EMPTY>`), `AGORA_APP_CERTIFICATE` (`<EMPTY>`), `AGORA_PARTY_APP_ID` (`<EMPTY>`), `AGORA_PARTY_CERTIFICATE` (`<EMPTY>`), `LIVEKIT_API_KEY` (`<EMPTY>`), `LIVEKIT_API_SECRET` (`<EMPTY>`)
  - **Payments:** `STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `JAZZCASH_MERCHANT_ID`, `JAZZCASH_PASSWORD`, `JAZZCASH_INTEGRITY_SALT`, `EASYPAISA_STORE_ID`, `EASYPAISA_HASH_KEY`, `PAYFAST_MERCHANT_ID`, `PAYFAST_SECURED_KEY` (all `<EMPTY>`)
  - **OTP / Email / Storage / Observability:** `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`, `SMTP_USER`, `SMTP_PASS`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `SENTRY_AUTH_TOKEN`, `DATADOG_API_KEY` (all `<EMPTY>`)

---

## 3. Approval Dependency & Blocker Register
1. **`K6-BLK-01` (K5 Prerequisite):** K5 Staging Providers is **`BLOCKED`**; staging runtime proofs must pass before production cutover.
2. **`K6-BLK-02` (Signed Matrix):** No signed K6 Production Provider Matrix was supplied/attached in this session.
3. **`K6-BLK-03` (Vault & Credentials):** No Vault/Secret Manager is wired, and all production provider keys (Agora, Party Media, Payments, OTP, Storage) + `DATABASE_URL` password in `.env.production` are `<EMPTY>` or placeholders.
4. **`K6-BLK-04` (Domain Drift):** `NEXT_PUBLIC_WS_URL=wss://ws.popolive.com` (Web) and `APP_URL=https://api.popolive.com`, `R2_PUBLIC_DOMAIN=https://media.popolive.com`, `SMTP_FROM=noreply@popolive.com` (API) still reference `popolive.com` instead of `kigolive.com`.
