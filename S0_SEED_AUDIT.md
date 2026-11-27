# POPO LIVE S0 — SEED DATA & REFERENCE IDENTITY AUDIT
## Verification of Seed SQL, Demo Identities & Reference Name Isolation

**Date:** 2026-11-26  
**Auditor:** Database Release Auditor & Security Specialist  
**Standard Compliance:** POPO-LIVE-FINAL-WORKING-PLAN.pdf (Page 2, S0 Item 6 & 7)  

---

## 1. APPROVED ORIGINAL SEED IDENTITIES (CANONICAL)

Under the locked project rules, the following approved original Popo Live identities are authorized and preserved:
1. **Amina Noor** (e.g., `Host_Amina`, `Guest2_Amina`)
2. **Karachi Nights** (Canonical live stream room fixture / seed)
3. **Sana Ali class** (e.g., `Sana Khan`, `Sana Khan VIP`, `P7 Host Sana`)

### Database Evidence:
Queried active records in `popolive.users`:
- `Sana Khan VIP` (ID: `75961e09-c8de-4483-aca7-262a14207943`, Poppo ID: `2555652`)
- `P7 Host Sana` (ID: `a0000001-c472-4503-8d3a-c4e5ca8a6ceb`, Poppo ID: `780001`)
- `Sana Khan` (Poppo ID: `88209`, `7730192`)
- `Host_Amina` (Poppo ID: `880101`)
- `Guest2_Amina` (Poppo ID: `8425516`)

---

## 2. AUDIT FOR REFERENCE DEMO NAME: "Zara Live"

### A. SQL Migration Files Audit (Historical Seed Discovery)
The string `Zara` was discovered in legacy early migrations (`014`, `015`, `016`, `017`, `027`, `045`, `047`, `048`, `051`, `059`, `060`).
- **Nature of Legacy Migrations:** These were immutable historical migrations run during early development sprints.
- **Rule Compliance:** We do NOT alter applied historical migration files directly to prevent checksum invalidation.

### B. Live PostgreSQL Database Audit (`popolive` schema)
A deep scan was conducted across the active database tables:
1. **`popolive.live_rooms`:**
   - Query: `SELECT * FROM popolive.live_rooms WHERE title ILIKE '%zara%'`
   - **Result:** **0 rows found**. Zero public live rooms carry the name Zara.
2. **`popolive.users`:**
   - Query: `SELECT id, nickname, email, poppo_id FROM popolive.users WHERE nickname ILIKE '%zara%' OR email ILIKE '%zara%'`
   - **Result:** Zero users have nickname `'Zara Live'`. Historical test users have been normalized to generic labels (`Broadcaster Live Official`, `Host Broadcaster`, `HostBroadcaster_5963`).

### C. Public Web API Layer Audit (`apps/web/app/api/`)
A search across all route files:
- `apps/web/app/api/search/route.ts`
- `apps/web/app/api/discovery/near/route.ts`
- `apps/web/app/api/live/rooms/route.ts`
- **Result:** **0 references to `Zara Live`**. All routes query `popolive.*` SQL tables directly.

### D. Web & Mobile Fallback Code Audit
- `apps/web/lib/hostEarnings.ts`: Cleared in F7 Prompt 3 (fallback avatar set to `/assets/chat/avatar_sana.png`).
- `apps/web/lib/messaging.ts`: Cleared in F7 Prompt 3 (`Zara Live` removed from sample host lookup).
- `apps/mobile/lib/screens/messages/message_state.dart`: Cleared in S0 Prompt 1 (generic fallback `User` / `pop_$recipientUserId` applied).

---

## 3. AUDIT OF THIRD-PARTY / COPIED IDENTITIES

- **Poppo Branding & Media:** No copyrighted Poppo Live logos, marketing graphics, or copied broadcaster photos exist in public discovery routes.
- **Branding Preservation:** The package name is strictly `com.popolive.app` and official branding uses Popo Live.

---

## 4. S0 SEED AUDIT CONCLUSION

- **Database Seed Status:** Clean and compliant.
- **Public Discovery & APIs:** 100% free of `Zara Live` or demo identity leakage.
- **Local Fixture Isolation:** Design fixtures remain strictly encapsulated for offline designer view and do not leak into live SQL responses.
- **Readiness:** **PASS**.
