# K0 / Brand Kit Deliverable 04 — Brand Color Sheet

> **Phase:** K0 — Official Brand Kit & Logo Lock (`K0 / PROMPT 02`)  
> **Document ID:** `K0-BK-04`  
> **Date:** 1 December 2026  

---

## 1. Locked Project Purple UI Foundation (Authoritative Code Tokens)

Verified identically in `apps/mobile/lib/theme/popo_theme.dart`, `apps/web/tailwind.config.ts`, and `apps/web/app/globals.css`:

| Role | Token Name | Hex / Value | Verified Application Usage |
|---|---|---|---|
| **Primary Brand Purple** | `primary` | `#7B2BFF` | Active nav tabs, selected filter chips, hyperlinks, primary icons |
| **Secondary / Deep Purple** | `primaryDeep` | `#5B1FD6` | Pressed CTA states, hover states, active borders |
| **Page Background** | `bgPage` | `#F4F0FA` | Main mobile canvas & web discovery shell background |
| **Surface / Card** | `bgSurface` | `#FFFFFF` | Cards, bottom navigation bar, modal sheets, top header |
| **Card Hover Surface** | `surfaceCardHover` | `#F8F5FD` | Subtle purple hover tint on interactive light cards |
| **Input / Search Fill** | `searchFill` | `#EEEDF5` | Rounded search fields (`PopoSearchField`, WebTopNav search) |
| **Divider / Hairline** | `divider` | `#E6E0F0` | Card borders, section hairlines, table dividers |
| **Primary Text** | `textPrimary` | `#1A1228` | Headings, host names, primary labels on light surfaces |
| **Secondary Text** | `textSecondary` | `#6B6280` | Subtitles, viewer labels, inactive icons, muted copy |
| **Tertiary / Hint Text** | `textTertiary` | `#9E98AB` | Input placeholders, disabled captions |
| **LIVE Indicator** | `liveBadge` | `#FF2D55` | Strictly reserved for `LIVE` stream pills & pulsing live dots |
| **Danger / Unread Alert** | `dangerBadge` | `#FF3B30` | Strictly reserved for unread bell counters & critical alerts |
| **VIP / Coin Gold** | `gold` | `#FFB800` / `#FFD700` | VIP badges, coin wallet accents, creator crown accents |
| **Electric Cyan** | `cyan` | `#00E5FF` | Level / audio wave / special badge functional accents |

---

## 2. Approved UI Gradients

| Gradient Name | Token | Stops | Permitted Usage |
|---|---|---|---|
| **Primary CTA Gradient** | `ctaGradient` | `#9B4DFF` -> `#6A1BFF` (`135deg`) | Primary buttons (Go Live, Follow, Get Coins, Send Gift, Submit) |
| **Hero Promo Banner Gradient** | `bannerGradient` | `#B56CFF` -> `#7B2BFF` -> `#FF5CA8` (`90deg`) | **Reserved strictly** for promotional carousel banners; never use globally |
| **Gold VIP Gradient** | `goldGradient` | `#FFB800` -> `#FF8800` (`135deg`) | VIP status cards & Coin Wallet highlights |

---

## 3. Colors Observed in Attached Brand Image (`media_1796099545757_f5701adf.jpg`)

> Per Section 5: *"Do not invent brand colors if the image does not provide sufficient evidence."* Because JPEG compression & radial lighting gradients produce continuous tone variations across the artwork, exact un-sampled brand hex codes from the icon source file are **not fabricated**. Visually verified palette families inside the attached icon are:

1. **Dark Icon Interior:** Near-black / deep violet-plum background behind the emblem.
2. **Outer Rim Glow Gradient:** Bright neon magenta-fuchsia transitioning into royal violet-purple along the right/bottom-right border.
3. **Wordmark (`Kigo`):** Pure white top transitioning into pale rose-pink bottom highlight.
4. **Crown (`K` Accent):** Warm metallic gold highlight and amber shadow.
5. **`LIVE` Capsule:** Glossy magenta-crimson pill with crisp white uppercase italic text and white broadcast arcs.
6. **Silhouette & Butterfly:** Luminous neon pink/magenta gradient highlight.

**Governance Rule (Pending `K0-DEC-03`):**
- The attached logo asset preserves its **exact original emblem colors** wherever displayed as a brand logo/app icon.
- All UI controls, buttons, tabs, and surfaces **outside the logo artwork** must strictly use the **Locked Purple UI Foundation** above — zero `#FF1A6C` / `#FF1768` UI primary colors (`Gate B2`).
