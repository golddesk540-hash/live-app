# K0 / Audit Deliverable 06 — Current Blocker Report (G1–G7 Baseline Verification)

> **Phase:** K0 — Complete Pink Kill-List & Project Gap Inventory (`K0 / PROMPT 04`)  
> **Document ID:** `K0-GA-06`  
> **Reference:** `docs/KIGIO_LIVE_100_PERCENT_SAME_TO_SAME_PLAN.md` (1 December 2026 Audit)  

---

## Verified Repository Reality Check (G1–G7)

| Blocker | Plan Description | Verified Status in Actual Repo (1 Dec 2026) | Evidence Observed | Target Phase |
|---|---|---|---|---|
| **G1 — Public Popo/poppo Branding** | Public brand still Popo / poppo | **CONFIRMED ACTIVE** | `46` mobile files (`87` hits incl. `strings.dart`, `AndroidManifest.xml`, `splash_screen.dart` `'PL'`, `login_screen.dart` `'PL'`, `banners_carousel.dart`, Urdu `پوپو لائیو`) + `298` web files (`823` hits incl. `PoppoLogo.tsx`, `layout.tsx`, `download/page.tsx`, `agency/page.tsx`, `policies/*`, `.env.production` `noreply@popolive.com`). | **K0–K1** |
| **G2 — Pink Leftovers** | ~39 mobile Dart + ~96 web files `#FF1A6C`/`#FF1768` | **CONFIRMED ACTIVE (Exact Match + Secondary Shades Found)** | Exact scan found **39** mobile Dart files (`153` strict `#FF1A6C`/`#FF1768` hits) + **8** additional `Colors.pink` files = **47 files**; Web has **96** strict `#FF1A6C`/`#FF1768` files (`635` hits) + secondary `bg-pink-*`/`text-pink-*` across public & admin files (`332` total files). | **K2** |
| **G3 — Phone Media/Pay Defaults OFF** | `api_config.dart`: `useRealMedia` / `useRealPayments` default `false` | **CONFIRMED ACTIVE (Partial Update Noted)** | Verified `apps/mobile/lib/api/api_config.dart`: `useRealWebsocket` is already **`true`** (`L85`), whereas `useRealOtp`, `useRealStorage`, `useRealMedia` (`L86`), `useRealPartyMedia` (`L87`), `useRealPayments` (`L88`), `useRealPush`, `useRealKyc`, `useRealPayout`, `useRealAdmin` still default **`false`**. | **K5** |
| **G4 — Production Realtime/Media OFF** | `.env.production`: `USE_REAL_WEBSOCKET=false`, media/pay `false` | **CONFIRMED ACTIVE** | Verified `apps/web/.env.production` (L44–58): all `USE_REAL_*` and `NEXT_PUBLIC_USE_REAL_*` flags are still `false`; template URLs still say `https://popolive.com` and `noreply@popolive.com`. | **K6** |
| **G5 — Huawei / APK Unsigned / OFF** | `useHuaweiStore` / `useDirectApk` default `false` | **CONFIRMED ACTIVE** | Verified `apps/mobile/lib/api/api_config.dart` (L134–135): `useHuaweiStore = false`, `useDirectApk = false`; `apps/web/lib/featureFlags.ts` (L36–37): `DIRECT_APK_DOWNLOAD: false`, `HUAWEI_STORE_BUTTON: false`. | **K7** |
| **G6 — Responsive / UX Polish** | Web viewer / Near / video still pink; responsive audit incomplete | **CONFIRMED ACTIVE** | `ViewerRoomScreen.tsx` (15 pink hits), `NearDiscoveryPanel.tsx` (10 hits), `WebVideoCallDashboard.tsx` (12 hits), `PKFourHostArena.tsx` (8 hits) remain pre-purple; formal `375`/`768`/`1280+` full-route RWD sign-off pending K3–K4. | **K3–K4** |
| **G7 — Runtime Proof Incomplete** | 12 module walks on staging/prod not yet signed | **CONFIRMED ACTIVE** | Code-level flags are mostly ON (`useLiveApi`, `usePartyApi`, `useNear`, `useVideoCallApi`, `usePk4HostApi`, `useAgentL2Api` = `true`), but real staging provider proofs (`B6`) and 12 live end-to-end walks (`B8`) await K5 & K9. | **K5, K8, K9** |
