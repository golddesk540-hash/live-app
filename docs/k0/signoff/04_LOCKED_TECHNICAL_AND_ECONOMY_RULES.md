# K0 / Sign-Off Deliverable 12 & 13 — Locked Technical & Economy Rules

> **Phase:** K0 — Responsive Matrix + Acceptance Gates + Final K0 Sign-Off (`K0 / PROMPT 05`)  
> **Document ID:** `K0-SO-04`  
> **Date:** 1 December 2026  

---

## Part A — Locked Technical Rules (Deliverable 12)

1. **One HTTP API Architecture:** All mobile and web application features communicate through the single authoritative HTTP API tier.
2. **Authoritative HTTP API Location:** `apps/web/app/api` (Next.js Route Handlers backed by PostgreSQL).
3. **Authoritative Realtime / WebSocket Backend:** `apps/api` (`wsServer.ts`) handles WebSocket connections for live chat, virtual gifts, PK state, video call signaling, and 9-seat party sync.
4. **No Second Nest HTTP Backend:** Creating or routing features through a separate standalone NestJS REST server is strictly prohibited.
5. **Preserve Existing PostgreSQL Implementation:** Migrations `001`–`073` and schema `popolive` are production-verified and must **not** be rebuilt or structurally altered.
6. **Preserve Existing Completed Modules:** Do not rewrite working modules (Explore, Party 9-seat, Live, PK 1v1/4-host, Gifts/Lucky, Video Call, Square, Message, Me/Wallet/VIP/Store, Agency L1/L2) from scratch.
7. **Finish Documented Gaps Only:** Implementation work strictly targets the verified gap registers (K1 brand cutover, K2 pink kill-list, K3–K4 UX/RWD polish, K5–K8 provider activation/fail-fast, K7 store decision).
8. **Permitted Internal Class Names:** Internal code symbols such as `PopoTheme`, `PopoStrings`, `PopoTopHeader`, `PopoTermsGate`, `popolive` DB schema, and `hostPoppoId` JSON keys may remain intact where refactoring carries unnecessary regression risk.
9. **Public-Facing Brand Mandate:** Every user-visible UI label, header, splash screen, meta title, legal policy, email, banner, and store listing must strictly display **Kigio Live** *(subject to `K0-DEC-01` confirmation)* and `kigolive.com`.

---

## Part B — Locked Economy & Safety Rules (Deliverable 13)

| Rule | Locked Value | Verification Reference | Governance Rule |
|---|---|---|---|
| **Host Gift Revenue Share** | **`70%`** | `finance_rules` / Gift & Points calculation logic | Cannot change without a separate signed product/finance specification. |
| **Go-Live Eligibility Gate** | **Wealth Level `5` (`Lv.5`)** | `GoLiveGateScreen` + `/api/live/eligibility` | Enforced before host studio broadcast unlock (alongside cover & face check). |
| **Minimum Age Eligibility** | **`18+` Years** | `AgeGateScreen` + `PoppoTermsGate` + age rules | Strictly enforced prior to login/onboarding entry. |
| **Party Lounge Capacity** | **Exactly `9` Seats** | `PartyRoomScreen` + `/api/party/[roomId]/seats` | Seat 1 reserved for host; Seats 2–9 for guests. Must not change layout capacity. |
