# K0 / Document 03 — Brand Usage Rules

> **Phase:** K0 — Master Product Definition & Brand Lock  
> **Document ID:** `K0-DOC-03`  
> **Date:** 1 December 2026  

---

## 1. Mandatory Public Branding Rules (10-Point Standard)

1. **Public Application Name:** Every user-visible screen, title, dialog, toast, push notification title, and store listing must display **Kigio Live** *(pending `K0-DEC-01` spelling confirmation against the attached `Kigo` artwork)*.
2. **Primary Brand Reference Fidelity:** Official logo usage must preserve the visual identity, typography proportions, crown-`K`, `o`-play triangle, broadcast arcs, and silhouette/butterfly proportions of the approved attached graphic. Never invent a replacement logo.
3. **Brand Mark Consistency:** Compact header marks and app badges must strictly use the approved mark (`KL` or the official attached icon asset per `K0-DEC-02`). Legacy `"PL"` and `"po."` marks must be removed in K1.
4. **Official Domain:** All public links, deep links, share URLs, download URLs, and environment templates must reference `https://kigolive.com`.
5. **Public Headers:** Top navigation bars across Web marketing, `/live` DiscoveryShell, and Mobile `PopoTopHeader` must display official Kigio Live branding.
6. **Splash Screens:** Mobile launch/splash screens and web loading gates must display the official Kigio Live branding and logo asset.
7. **Promotional Banners & Cards:** In-app promo banners, onboarding slides, and promo example codes must not reference `"Popo"` or `"POPO-WELCOME-*"` (use `"KIGIO-*"` where promo examples appear).
8. **Legal Policies & Emails:** Terms of Service, Privacy Policy, Community Guidelines, Host Rules, Support contact links, and `SMTP_FROM` templates must use Kigio Live and `kigolive.com`.
9. **Download & Redirect Pages:** `/download` and `GoLiveRedirectSheet` must present official Kigio Live branding and verified store/APK metadata.
10. **Zero Public Legacy Wordmarks:** Zero public `"Popo"`, `"Popo Live"`, `"poppo"`, or `"poppo LIVE"` strings may remain in rendered UI, metadata, or store copy.

---

## 2. Intellectual Property & Trademark Boundaries

- **STRICTLY PROHIBITED:** Copying Poppo Live's official logo, mascot artwork, proprietary gift Lottie/SVGA art, host photographs, or marketing campaign banners.
- **PERMITTED INTERNAL SYMBOLS:** Internal Dart/TypeScript code identifiers, database schemas (`popolive`), directory names, and package names (`com.popolive.app` unless `K0-DEC-05` directs otherwise) may stay as technical identifiers so production migrations and builds are never destabilized.

---

## 3. UI Color Rules (Purple Design System Lock)

| Token | Hex Value | Usage Rule |
|---|---|---|
| `bgPage` | `#F4F0FA` | Main mobile & web discovery page background |
| `bgSurface` | `#FFFFFF` | Cards, sheets, top nav, bottom navigation bar |
| `primary` | `#7B2BFF` | Active nav, links, selected chips, primary icons |
| `primaryDeep` | `#5B1FD6` | Pressed states, active borders |
| `ctaGradient` | `#9B4DFF` -> `#6A1BFF` | Primary CTA buttons (Go Live, Explore, Get Coins, Follow) |
| `bannerGradient` | `#B56CFF` -> `#7B2BFF` -> `#FF5CA8` | Promotional hero/banner carousel surfaces |
| `textPrimary` | `#1A1228` | Primary headings & titles |
| `textSecondary` | `#6B6280` | Subtitles & muted labels |
| `liveBadge` | `#FF2D55` | LIVE stream indicator badges only |
| `dangerBadge` | `#FF3B30` | Unread notification counts & critical alerts only |
| `searchFill` | `#EEEDF5` | Search bar input fill |
| `divider` | `#E6E0F0` | Hairlines & subtle card borders |

- `#FF1A6C` / `#FF1768` must **not** appear as UI primary accent colors anywhere on public screens after K2.
