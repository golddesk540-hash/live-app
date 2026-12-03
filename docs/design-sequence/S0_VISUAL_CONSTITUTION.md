# KIGIO LIVE — S0 VISUAL CONSTITUTION & LOCKED DESIGN KIT
**Phase:** S0 (Visual Constitution Lock — Read-Only Audit, Zero Source Modifications)  
**Sequence Lock:** `S0 → S1 → S2 → S3 → S4 → S5 → S6 → S7 → S8 → S9 → S10 → S11`  
**Status:** `PASS` *(S0 Approved; Ready for S1)*

---

## 1. Visual Constitution — Locked Color Tokens

### 1.1 Primary Page & Surface Tokens
| Token | Approved Value | Usage |
|---|---|---|
| `bgPage` | `#F4F0FA` | All public page backgrounds (marketing + app + web panels) |
| `surface` (`bgSurface`) | `#FFFFFF` | Cards, nav, sheets |
| `primary` | `#7B2BFF` | Active tab, links, selected state |
| `primaryDeep` | `#5B1FD6` | Pressed state |
| `CTA gradient start` | `#9B4DFF` | Primary button gradient start |
| `CTA gradient end` | `#6A1BFF` | Primary button gradient end |
| `bannerGradient` | `#B56CFF → #7B2BFF → #FF5CA8` | **Promotional banners only** |
| `text` (`textPrimary`) | `#1A1228` | Primary titles |
| `secondary text` (`textSecondary`) | `#6B6280` | Subtitles / muted text |
| `searchFill` | `#EEEDF5` | Search fields |
| `divider` | `#E6E0F0` | Hairlines & borders |

### 1.2 Allowed Accents (Product Meaning Only)
| Purpose | Color | Rule |
|---|---|---|
| `LIVE` | `#FF2D55` | LIVE pill on cards / live state |
| `Danger` | `#FF3B30` | Unread count, destructive actions |
| `Gold / Coins / VIP` | `#FFB800` | Coins / VIP / wealth only |
| `PK blue corner only` | `#00E5FF` | PK battle blue corner only |
| `Stage black` | `#070814` / scrim | **Video/audio stage behind stream only** |

---

## 2. Official Brand Rules
- **Product Name:** `Kigio Live`
- **Logo:** Official supplied Kigio Live logo (`/assets/brand/kigio-logo.png`) / `KL` mark
- **Domain:** `kigolive.com`
- **Design System:** Approved light purple system (`#F4F0FA` / `#FFFFFF` / `#7B2BFF`)

---

## 3. Complete Visual Ban List
**Strictly Prohibited:**
- Public `POPO LIVE` / `Popo Live` / `Poppo` wordmarks
- `popo-dark-*` design patterns
- `#0B0B10` marketing page background
- `#131A2B` page shell
- `#130626` page shell
- `amber`, `blue`, or `indigo` as section identity
- `popo-cyan` as brand identity
- Rainbow logos
- Unapproved dark marketing themes & dark page surfaces

**Approved Exceptions (Not Prohibited):**
- Dark stage behind live video/audio stream
- `LIVE` red (`#FF2D55`) & `Danger` red (`#FF3B30`)
- `Gold` (`#FFB800`) for coins/VIP only
- `PK cyan` (`#00E5FF`) on PK blue corner only

**Baseline Ban-List Scan (Observed):**
- `Web banned pattern hits: 209` (in `apps/web/app`, `apps/web/components`, notably `download/page.tsx`, `agency/page.tsx`, `PolicyLayout.tsx`, `components/homepage/*`)
- `Mobile Square dark hits: 0`

---

## 4. Three-Screen Screenshot Comparison Board

| Board | Route / Target | Visual Evidence | Observed State |
|---|---|---|---|
| **BOARD 01 — MARKETING HOME** | `https://kigolive.com/` (`1280x800`) | `browser_sandbox/.../step_2_shot_1.png` | Light white/soft-lavender canvas, `Kigio LIVE` header, hero `"FROM STRANGERS TO FRIENDS"`, phone live mockup. |
| **BOARD 02 — LIVE** | `https://kigolive.com/live` (`1280x800`) | `browser_sandbox/.../step_6_shot_1.png` | Light lavender `#F4F0FA` page bg, white header & left rail, `#7B2BFF` active accents, `23` Live Now cards. |
| **BOARD 03 — SQUARE** | `https://kigolive.com/square` (`1280x800`) & Mobile `SquareDiscoveryScreen` | `browser_sandbox/.../step_8_shot_1.png` & [04_square_feed.png](file:///d:/popo%20live/docs/k3/screenshots/04_square_feed.png) | Web `/square` redirects to `/download?from=app` which renders a **dark `bg-[#0B0E17]` shell** beneath the white header. |

### Design Scatter Findings
1. **Theme Conflict:** `/live` uses `#F4F0FA` light lavender, while `/download` (target of `/square`), `/agency`, and `/policies/*` still contain `bg-[#0B0E17]` / dark card shells (`209` banned pattern hits across Web).
2. **Accent Scatter:** Secondary marketing/download pages use `amber`, `emerald`, and `cyan` section cards outside the locked accent scope.
3. **Strict Order Required:** Proceed strictly `S0 → S1 → S2 → S3 → S4 → S5 → S6 → S7 → S8 → S9 → S10 → S11`.

---

## 5. Repository Design File Inventory (Verified Paths)
- **Web Tokens:** `apps/web/tokens/colors.ts`, `apps/web/tokens/spacing.ts`, `apps/web/tokens/typography.ts`, `apps/web/tokens/index.ts`
- **Web Tailwind & CSS:** `apps/web/tailwind.config.ts`, `apps/web/app/globals.css`
- **Logo Components:** `apps/web/components/poppo/KigioLogo.tsx`, `apps/web/components/poppo/PoppoLogo.tsx`
- **Homepage & Marketing:** `apps/web/app/page.tsx`, `apps/web/components/homepage/*`, `apps/web/app/download/page.tsx`, `apps/web/app/agency/page.tsx`
- **Web Shell & Live:** `apps/web/components/discovery/DiscoveryShell.tsx`, `WebTopNav.tsx`, `WebLeftRail.tsx`, `LiveRoomCard.tsx`
- **Mobile Theme, Header & Square:** `apps/mobile/lib/theme/popo_theme.dart`, `apps/mobile/lib/theme/theme.dart`, `apps/mobile/lib/widgets/popo_top_header.dart`, `apps/mobile/lib/screens/square/square_discovery_screen.dart`

**Git Diff Verification:** Zero source code files modified during S0.
