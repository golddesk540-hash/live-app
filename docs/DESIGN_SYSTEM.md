# Popo Live — Design System Tokens & Guidelines
> **Active Visual System:** Purple Light System (Sample Match · Version 1.0 — 30 November 2026)  
> **Legacy System:** Dark Neon Pink (Deprecated for public screens)  
> **Target Platforms:** Mobile (Flutter), Web & Marketing (Next.js), and Admin Panel.  
> **Official Visual Reference:** [docs/references/popo_live_official_purple_ui_reference.jpg](file:///d:/popo%20live/docs/references/popo_live_official_purple_ui_reference.jpg) | [docs/references/popo_live_official_purple_phone_reference.jpg](file:///d:/popo%20live/docs/references/popo_live_official_purple_phone_reference.jpg)

---

## 1. Locked Purple Palette (Official Active Public Theme)

Under the official **Popo Live Purple UI + UX Plan (Version 1.0 — 30 November 2026)**, Popo Live adopts a soft lavender and violet light-mode design system across all public mobile and web screens.

### 1.1 The 12 Approved Design Tokens

| Token | Approved Value | Intended Usage | Flutter Representation | Web / CSS Variable |
| :--- | :--- | :--- | :--- | :--- |
| `bgPage` | `#F4F0FA` | Main application and web discovery background | `Color(0xFFF4F0FA)` | `--bg-page: #F4F0FA;` |
| `bgSurface` | `#FFFFFF` | Cards, sheets and bottom navigation surfaces | `Color(0xFFFFFFFF)` | `--bg-surface: #FFFFFF;` |
| `primary` | `#7B2BFF` | Active navigation, links and selected chips | `Color(0xFF7B2BFF)` | `--primary: #7B2BFF;` |
| `primaryDeep` | `#5B1FD6` | Pressed interaction states | `Color(0xFF5B1FD6)` | `--primary-deep: #5B1FD6;` |
| `ctaGradient` | `#9B4DFF → #6A1BFF` | Explore, Go Live and primary action buttons | `LinearGradient(colors: [Color(0xFF9B4DFF), Color(0xFF6A1BFF)])` | `linear-gradient(135deg, #9B4DFF 0%, #6A1BFF 100%)` |
| `bannerGradient` | `#B56CFF → #7B2BFF → #FF5CA8` | Promotional hero banner only | `LinearGradient(colors: [Color(0xFFB56CFF), Color(0xFF7B2BFF), Color(0xFFFF5CA8)])` | `linear-gradient(90deg, #B56CFF 0%, #7B2BFF 50%, #FF5CA8 100%)` |
| `textPrimary` | `#1A1228` | Main headings and important text | `Color(0xFF1A1228)` | `--text-primary: #1A1228;` |
| `textSecondary` | `#6B6280` | Subtitles and host descriptions | `Color(0xFF6B6280)` | `--text-secondary: #6B6280;` |
| `liveBadge` | `#FF2D55` | LIVE indicators | `Color(0xFFFF2D55)` | `--badge-live: #FF2D55;` |
| `dangerBadge` | `#FF3B30` | Message notification counts | `Color(0xFFFF3B30)` | `--badge-danger: #FF3B30;` |
| `searchFill` | `#EEEDF5` | Search field background | `Color(0xFFEEEDF5)` | `--search-fill: #EEEDF5;` |
| `divider` | `#E6E0F0` | Separators and hairlines | `Color(0xFFE6E0F0)` | `--divider: #E6E0F0;` |

---

## 2. Token Usage & Component Roles

Each token serves a strict, designated purpose across mobile and web:

- **`bgPage` (`#F4F0FA`):** Main application and web discovery background. Provides a soft, premium lavender wash behind cards and content containers.
- **`bgSurface` (`#FFFFFF`):** Cards, sheets and bottom navigation surfaces. Pure white surface creating visual elevation against `bgPage`.
- **`primary` (`#7B2BFF`):** Active navigation, links and selected chips. The signature Popo Live violet tone for selected states, tabs, and interactive anchors.
- **`primaryDeep` (`#5B1FD6`):** Pressed interaction states. Provides tactile feedback for button clicks, active focus rings, and pressed chips.
- **`ctaGradient` (`#9B4DFF → #6A1BFF`):** Explore, Go Live and primary action buttons. High-energy call-to-action gradient that guides users to core actions.
- **`bannerGradient` (`#B56CFF → #7B2BFF → #FF5CA8`):** Promotional hero banner only. Reserved strictly for the discovery carousel header banner.
- **`textPrimary` (`#1A1228`):** Main headings and important text. Deep dark tone ensuring maximum contrast and readability on white/light surfaces.
- **`textSecondary` (`#6B6280`):** Subtitles and host descriptions. Balanced muted violet-gray for secondary metadata, follower counts, and timestamps.
- **`liveBadge` (`#FF2D55`):** LIVE indicators. Retains intense red for immediate broadcaster discovery and regulatory clarity.
- **`dangerBadge` (`#FF3B30`):** Message notification counts. Vivid alert tone for unread message counts, warning badges, and error state chips.
- **`searchFill` (`#EEEDF5`):** Search field background. Neutral soft fill for pill-shaped input boxes and search bars.
- **`divider` (`#E6E0F0`):** Separators and hairlines. Subtle 1px borders, card division lines, and list dividers.

---

## 3. Deprecation Rule for Legacy Dark Neon Pink

> [!WARNING]
> The legacy dark neon pink theme values:
> - `#FF1768` (Legacy Neon Rose Pink)
> - `#FF1A6C` (Legacy Accent Pink)
>
> are **formally DEPRECATED** for all public UI surfaces.
>
> **Important Implementation Rules:**
> 1. **Do not remove or modify their actual usage in this phase (U0).** The old colors must be replaced in a later implementation phase (U1–U6), not during U0.
> 2. Purple (`#7B2BFF` / `#F4F0FA`) is the **only approved public theme** for this redesign.
> 3. The other six concept themes (pink, blue, green, orange, teal, gold) are strictly omitted.
> 4. Video stage scrims may remain dark during active live playback, but all chrome, buttons, cards, sheets, and badges adopt the purple tokens.

| Legacy Token | Hex Value | Deprecation Status | Migration Path | Replacement Token |
| :--- | :--- | :--- | :--- | :--- |
| `legacy-primary` | `#FF1768` | **DEPRECATED** | Phase U1 Theme Foundation | `primary` (`#7B2BFF`) / `ctaGradient` |
| `legacy-accent` | `#FF1A6C` | **DEPRECATED** | Phase U1 / Web Retargeting | `primary` (`#7B2BFF`) |
| `legacy-bg-dark` | `#0D0D12` | **DEPRECATED** for public shell | Phase U2 Shell Migration | `bgPage` (`#F4F0FA`) |
| `legacy-surface` | `#161622` | **DEPRECATED** for cards/sheets | Phase U2–U4 Component Passes | `bgSurface` (`#FFFFFF`) |

---

## 4. Cross-Platform Consistency

To guarantee an identical user experience across platforms:

1. **Identical Token Values:** Flutter (`apps/mobile`) and Web (`apps/web`) must follow identical approved token values without variation.
2. **No Independent Color Variations:** No developer or platform-specific color overrides or approximations are permitted.
3. **Centralized Consumption:** All shared components (buttons, chips, cards, navigation bars, inputs, empty states) must consume centralized design tokens.
4. **Single Theme Scope:** No new alternative themes (dark mode, pink, blue, green, orange, teal, gold) should be introduced.
5. **Purple Exclusivity:** Purple is the only approved public theme.

---

## 5. Brand and Scope Protection

### 5.1 Mandatory Preservations
- **Brand Identity:** The application identity is strictly **Popo Live**.
  - Always use the official Popo Live logo and wordmark.
  - Never use third-party branding (e.g. Kigolive crown-K mark).
  - Never copy external sample host photos or foreign slogans.
- **Five Core Destinations:** The mobile navigation architecture strictly maintains: `Live, Party, Square, Message, Me`.
  1. **Live** (Home / Explore stream discovery)
  2. **Party** (Multi-seat audio party rooms)
  3. **Square** (Social feed & community posts)
  4. **Message** (Direct messaging & official notices)
  5. **Me** (User profile, wallet, VIP & settings)
- **Application Architecture:** Clean separation of frontend UI, backend APIs, and realtime microservices.
- **Existing Features & User Flows:** All user flows, permissions, financial ledgers, and operational business logic remain intact.

### 5.2 Strict Out-of-Scope Constraints (Documentation-Only)
The following layers are strictly protected and **must not be modified**:
- Flutter source code
- Web source code
- API integrations
- Database (PostgreSQL schema & migrations)
- WebSocket server & protocols
- Agora RTC media pipeline
- Authentication & Age Verification (18+)
- Financial ledger & Payment gateways

---

## 6. Typography

- **English Font Family:** Inter / Poppins / System Sans-Serif (`font-sans`).
- **Urdu Font Family:** Noto Nastaliq Urdu / Noto Sans Arabic (`font-urdu`).
- **Display & Headings:** Bold / Semi-Bold weights (600 - 800) for entertainment feel.
- **Microcopy & Badges:** Bold uppercase, tracking-wider, 10px - 12px.

---

## 7. Core Component Specifications (Purple System)

### 7.1 Top Bar & Search
- **Scaffold Background:** `bgPage` (`#F4F0FA`).
- **Top Row:** Popo Live logo on left, notification bell with red badge (`dangerBadge`), gift box icon on right.
- **Search Field:** Background `searchFill` (`#EEEDF5`), rounded pill shape, hint text in `textSecondary` (`#6B6280`).
- **Tab Bar:** Active tab underlined/highlighted with `primary` (`#7B2BFF`); inactive tabs in `textSecondary`.

### 7.2 Hero Promo Banner Carousel
- **Background:** `bannerGradient` (`linear-gradient(90deg, #B56CFF 0%, #7B2BFF 50%, #FF5CA8 100%)`).
- **Corner Radius:** 16px - 20px rounded card.
- **Copy:** "Live Your Moment", "Chat · Watch · Make Friends".
- **CTA Button:** Pill button with `primaryDeep` / white text or white pill with purple text.

### 7.3 Top Hosts Portrait Card
- **Aspect Ratio:** 3:4 portrait card with rounded corners (`14px - 16px`).
- **Top Overlay:**
  - Left: `liveBadge` (`#FF2D55`) pill badge with white "LIVE" text.
  - Right: Translucent pill with eye icon + viewer count (e.g., `12.5K`).
- **Bottom Info:** Host nickname (`textPrimary`), room title or status line (`textSecondary`).

### 7.4 Shortcut Icon Row
- 4 primary circular/rounded shortcut doors: **Event**, **Rank**, **Agency**, **Wallet**.
- Rendered on `bgSurface` (`#FFFFFF`) card or transparent row with crisp labels in `textPrimary`.

### 7.5 Bottom Navigation Bar
- **Surface:** `bgSurface` (`#FFFFFF`) with subtle top hairline `divider` (`#E6E0F0`).
- **Active Destination:** `primary` (`#7B2BFF`) icon and text label.
- **Inactive Destination:** `textSecondary` (`#6B6280`) muted state.
- **Five Equal Items:** Live, Party, Square, Message (with `dangerBadge` unread count), Me.

### 7.6 Buttons & CTAs
- **Primary CTA:** Gradient pill `ctaGradient` (`#9B4DFF → #6A1BFF`), white bold text.
- **Pressed State:** `primaryDeep` (`#5B1FD6`).
- **Secondary Action:** White background with 1.5px border in `primary` (`#7B2BFF`).
