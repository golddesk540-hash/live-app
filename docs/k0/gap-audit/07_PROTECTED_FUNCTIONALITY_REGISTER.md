# K0 / Audit Deliverable 07 — Protected Functionality Register

> **Phase:** K0 — Complete Pink Kill-List & Project Gap Inventory (`K0 / PROMPT 04`)  
> **Document ID:** `K0-GA-07`  
> **Date:** 1 December 2026  

---

## Systems & Assets Strictly Protected Against Unapproved Modification

| Domain | Protected Scope / Paths | Protection Rule |
|---|---|---|
| **1. Feature Flags** | `apps/mobile/lib/api/api_config.dart`, `apps/web/lib/featureFlags.ts` | Zero flag toggles during K0/K1/K2. Provider flags activate strictly in **K5–K7**. |
| **2. Backend & APIs** | `apps/web/app/api/**` | Zero HTTP endpoint signature, route, validation, or response contract changes. |
| **3. PostgreSQL Schema & Data** | `apps/web/data/migrations/**` (migrations `001`–`073`), `popolive` schema | No schema alterations, table renames, or column renames (`popolive` schema stays internal). |
| **4. Realtime WebSocket Engine** | `apps/api/**` (`wsServer.ts`), `PopoRealtimeClient` | Preserve WebSocket handshake, room subscriptions, gift/chat/PK/seat events intact. |
| **5. Agora RTC Media Pipeline** | `apps/mobile/lib/services/live/**`, `party/**`, `video_call/**` | Preserve Agora token fetch, publisher/subscriber roles, and mute/kick controls. |
| **6. Payment & Wallet Economy** | Economy APIs, coin packs, `70%` host share, `Lv.5` go-live gate, `18+` age gate, `9`-seat party lock | Zero modifications to ledger math, Stripe/provider configs, or economy constants. |
| **7. Authentication & Security** | Auth providers, JWT/session handling, OTP service logic, rate limits | Preserve auth flows; only visible brand copy/colors change in K1/K2. |
| **8. Protected Semantic UI Tokens** | `#FF2D55` (`liveBadge`, 43 lines), `#FF3B30` (`dangerBadge`, 5 lines), `#FF5CA8` (`bannerGradient` stop, 6 lines), Me Coins/Points gold (`#FFB800`) | MUST NOT be removed or converted to purple during the K2 Pink Sweep. |
| **9. Internal Technical Symbols** | `PopoTheme`, `PopoStrings`, `PopoTopHeader`, `PopoTermsGate`, `hostPoppoId`, `--poppo-*` CSS vars | Do not rename internal code classes/keys unless explicitly scoped; only public rendered strings change in K1. |
