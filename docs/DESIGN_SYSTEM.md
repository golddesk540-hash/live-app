# Popo Live — Design System Tokens & Guidelines
> **Active Visual System:** Purple Light System (Sample Match · Version 1.0 — 30 November 2026)  
> **Legacy System:** Dark Neon Pink (Deprecated for public screens)  
> **Target Platforms:** Mobile (Flutter), Web & Marketing (Next.js), and Admin Panel.  
> **Official Visual Reference:** [docs/references/popo_live_official_purple_ui_reference.jpg](file:///d:/popo%20live/docs/references/popo_live_official_purple_ui_reference.jpg) | [docs/references/popo_live_official_purple_phone_reference.png](file:///d:/popo%20live/docs/references/popo_live_official_purple_phone_reference.png)

---

## 1. Locked Purple Palette (Official Active Public Theme)

Under the official **Popo Live Purple UI + UX Plan (Version 1.0 — 30 November 2026)**, Popo Live adopts a soft lavender and violet light-mode design system across all public mobile and web screens.

### 1.1 The 12 Approved Design Tokens

| Token | Hex Value | Usage / Implementation | Flutter Representation | Web / CSS Variable |
| :--- | :--- | :--- | :--- | :--- |
| `bgPage` | `#F4F0FA` | App & web discovery backgrounds (soft lavender wash) | `Color(0xFFF4F0FA)` | `--bg-page: #F4F0FA;` |
| `bgSurface` | `#FFFFFF` | Cards, bottom sheets, dialog modals, bottom navigation bar | `Color(0xFFFFFFFF)` | `--bg-surface: #FFFFFF;` |
| `primary` | `#7B2BFF` | Active tab icon/label, text links, selected filter chips | `Color(0xFF7B2BFF)` | `--primary: #7B2BFF;` |
| `primaryDeep` | `#5B1FD6` | Button pressed state, focused border rings | `Color(0xFF5B1FD6)` | `--primary-deep: #5B1FD6;` |
| `ctaGradient` | `#9B4DFF → #6A1BFF` | Explore CTA buttons, Go Live button, primary pill buttons | `LinearGradient(colors: [Color(0xFF9B4DFF), Color(0xFF6A1BFF)])` | `linear-gradient(135deg, #9B4DFF 0%, #6A1BFF 100%)` |
| `bannerGradient` | `#B56CFF → #7B2BFF → #FF5CA8` | Hero promotional banner carousel only | `LinearGradient(colors: [Color(0xFFB56CFF), Color(0xFF7B2BFF), Color(0xFFFF5CA8)])` | `linear-gradient(90deg, #B56CFF 0%, #7B2BFF 50%, #FF5CA8 100%)` |
| `textPrimary` | `#1A1228` | High-contrast titles, headers, and usernames on light surfaces | `Color(0xFF1A1228)` | `--text-primary: #1A1228;` |
| `textSecondary` | `#6B6280` | Subtitles, host status lines, timestamp microcopy | `Color(0xFF6B6280)` | `--text-secondary: #6B6280;` |
| `liveBadge` | `#FF2D55` | `🔴 LIVE` pill badge on cards (retains vivid red for readability) | `Color(0xFFFF2D55)` | `--badge-live: #FF2D55;` |
| `dangerBadge` | `#FF3B30` | Unread message count badge, error indicators | `Color(0xFFFF3B30)` | `--badge-danger: #FF3B30;` |
| `searchFill` | `#EEEDF5` | Rounded search bar background fill | `Color(0xFFEEEDF5)` | `--search-fill: #EEEDF5;` |
| `divider` | `#E6E0F0` | Subtle hairline dividers, card separation strokes | `Color(0xFFE6E0F0)` | `--divider: #E6E0F0;` |

---

## 2. Legacy Theme Deprecation Notice

> [!WARNING]
> The legacy dark neon pink system (`#FF1768` / `#FF1A6C` on `#0D0D12` / `#161622`) is **formally deprecated** for all public phone and web discovery, navigation, profile, and message inbox screens.
>
> **Deprecation Rules:**
> 1. Purple (`#7B2BFF` / `#F4F0FA`) is the **only approved public theme** for this redesign.
> 2. The other six sample themes (pink, blue, green, orange, teal, gold) shown in external concept sheets are strictly omitted.
> 3. Live video streaming playback scrims may remain dark behind active media streams for contrast, but all interactive controls, buttons, cards, and bottom sheets use the purple tokens.

| Legacy Token | Hex Value | Migration Path | Replacement Token |
| :--- | :--- | :--- | :--- |
| `legacy-primary` | `#FF1768` / `#FF1A6C` | Deprecated for public UI | `primary` (`#7B2BFF`) / `ctaGradient` |
| `legacy-bg-dark` | `#0D0D12` | Deprecated for discovery/shell | `bgPage` (`#F4F0FA`) |
| `legacy-surface` | `#161622` | Deprecated for cards/sheets | `bgSurface` (`#FFFFFF`) |
| `legacy-text` | `#FFFFFF` (on dark) | Replaced on light surfaces | `textPrimary` (`#1A1228`) |

---

## 3. Brand Identity & Scope Protection Rules

1. **Brand Identity:** The application identity is strictly **Popo Live**.
   - Use the official Popo Live logo and wordmark.
   - Do NOT use third-party branding (e.g. Kigolive crown-K mark).
   - Do NOT use sample slogans or foreign sample host assets.
2. **Feature Integrity:**
   - Visual redesign only. Do NOT alter backend services, database migrations, WebSocket events, Agora RTC engine, payment workflows, or feature flags.
   - The five core mobile navigation destinations remain: **Live**, **Party**, **Square**, **Message**, **Me**.

---

## 4. Typography

- **Font Family:** Inter / Poppins / System Sans-Serif (`font-sans`).
- **Urdu Font Family:** Noto Nastaliq Urdu / Noto Sans Arabic (`font-urdu`).
- **Display & Headings:** Bold / Semi-Bold weights (600 - 800) for entertainment feel.
- **Microcopy & Badges:** Bold uppercase, tracking-wider, 10px - 12px.

---

## 5. Core Component Specifications (Purple System)

### 5.1 Top Bar & Search
- **Scaffold Background:** `bgPage` (`#F4F0FA`).
- **Top Row:** Popo Live logo on left, notification bell with red badge (`dangerBadge`), gift box icon on right.
- **Search Field:** Background `searchFill` (`#EEEDF5`), rounded pill shape, hint text in `textSecondary` (`#6B6280`).
- **Tab Bar:** Active tab underlined/highlighted with `primary` (`#7B2BFF`); inactive tabs in `textSecondary`.

### 5.2 Hero Promo Banner Carousel
- **Background:** `bannerGradient` (`linear-gradient(90deg, #B56CFF 0%, #7B2BFF 50%, #FF5CA8 100%)`).
- **Corner Radius:** 16px - 20px rounded card.
- **Copy:** "Live Your Moment", "Chat · Watch · Make Friends".
- **CTA Button:** Pill button with `primaryDeep` / white text or white pill with purple text.

### 5.3 Top Hosts Portrait Card
- **Aspect Ratio:** 3:4 portrait card with rounded corners (`14px - 16px`).
- **Top Overlay:**
  - Left: `liveBadge` (`#FF2D55`) pill badge with white "LIVE" text.
  - Right: Translucent pill with eye icon + viewer count (e.g., `12.5K`).
- **Bottom Info:** Host nickname (`textPrimary`), room title or status line (`textSecondary`).

### 5.4 Shortcut Icon Row
- 4 primary circular/rounded shortcut doors: **Event**, **Rank**, **Agency**, **Wallet**.
- Rendered on `bgSurface` (`#FFFFFF`) card or transparent row with crisp labels in `textPrimary`.

### 5.5 Bottom Navigation Bar
- **Surface:** `bgSurface` (`#FFFFFF`) with subtle top hairline `divider` (`#E6E0F0`).
- **Active Destination:** `primary` (`#7B2BFF`) icon and text label.
- **Inactive Destination:** `textSecondary` (`#6B6280`) muted state.
- **Five Equal Items:** Live, Party, Square, Message (with `dangerBadge` unread count), Me.

### 5.6 Buttons & CTAs
- **Primary CTA:** Gradient pill `ctaGradient` (`#9B4DFF → #6A1BFF`), white bold text.
- **Pressed State:** `primaryDeep` (`#5B1FD6`).
- **Secondary Action:** White background with 1.5px border in `primary` (`#7B2BFF`).
