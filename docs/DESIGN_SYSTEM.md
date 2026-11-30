# Popo Live — Design System Tokens & Guidelines
> **Active Visual System:** Purple Light System (Sample Match · Version 1.0 — 30 November 2026)  
> **Legacy System:** Dark Neon Pink (Deprecated for public screens)  
> **Target Platforms:** Mobile (Flutter), Web & Marketing (Next.js), and Admin Panel.

---

## 1. Locked Purple Palette (Active Public Theme)

Under the official **Purple UI + UX Sample Match Plan**, Popo Live uses a soft lavender and violet light-mode system across all public phone and web screens:

```
┌────────────────────────────────────────────────────────┐
│  Background Page (Lavender Wash): #F4F0FA              │
│  Background Surface (Cards & Sheets): #FFFFFF          │
│  Primary (Active Tab & Links): #7B2BFF                 │
│  Primary Deep (Pressed State): #5B1FD6                 │
│  CTA Gradient: #9B4DFF → #6A1BFF                       │
│  Banner Gradient: #B56CFF → #7B2BFF → #FF5CA8          │
│  Text Primary: #1A1228                                 │
│  Text Secondary: #6B6280                               │
│  Live Badge (Red Pill): #FF2D55                        │
│  Danger Badge: #FF3B30                                 │
│  Search Field Fill: #EEEDF5                            │
│  Divider Hairlines: #E6E0F0                            │
└────────────────────────────────────────────────────────┘
```

| Token | Hex Value | Usage / Implementation |
| :--- | :--- | :--- |
| `bgPage` | `#F4F0FA` | App & web discovery backgrounds (soft lavender wash) |
| `bgSurface` | `#FFFFFF` | Cards, bottom sheets, dialog modals, bottom bar |
| `primary` | `#7B2BFF` | Active tab icon/label, text links, selected filter chips |
| `primaryDeep` | `#5B1FD6` | Button pressed state, focused border rings |
| `ctaGradient` | `#9B4DFF → #6A1BFF` | Explore CTA buttons, Go Live button, primary pill buttons |
| `bannerGradient` | `#B56CFF → #7B2BFF → #FF5CA8` | Hero promotional banner carousel only |
| `textPrimary` | `#1A1228` | High-contrast titles, headers, and usernames on light surfaces |
| `textSecondary` | `#6B6280` | Subtitles, host status lines, timestamp microcopy |
| `liveBadge` | `#FF2D55` | `🔴 LIVE` pill badge on cards (retains vivid red for readability) |
| `dangerBadge` | `#FF3B30` | Unread message count badge, error indicators |
| `searchFill` | `#EEEDF5` | Rounded search bar background fill |
| `divider` | `#E6E0F0` | Subtle hairline dividers, card separation strokes |

---

## 1.1 Legacy Dark Neon System (DEPRECATED for Public Screens)

> [!WARNING]
> The legacy dark pink system (`#FF1768` on `#0D0D12`) is **deprecated** for all public discovery, navigation, profile, and inbox screens.
> Live video streaming playback scrims may remain dark behind active video feeds, but all interactive controls, buttons, and sheets adopt the purple tokens above.

| Legacy Token | Hex Value | Status |
| :--- | :--- | :--- |
| `legacy-primary` | `#FF1768` | **DEPRECATED** — Replaced by `#7B2BFF` & `#9B4DFF → #6A1BFF` |
| `legacy-bg-dark` | `#0D0D12` | **DEPRECATED** for app screens — Replaced by `#F4F0FA` |
| `legacy-surface` | `#161622` | **DEPRECATED** — Replaced by `#FFFFFF` |
| `legacy-text` | `#FFFFFF` | **REPLACED** on light surfaces by `#1A1228` |

---

## 2. Typography

- **English Font Family:** Inter / Poppins / System Sans-Serif (`font-sans`)
- **Urdu Font Family:** Noto Nastaliq Urdu / Noto Sans Arabic (`font-urdu`)
- **Display & Headings:** Bold / Semi-Bold weights (600 - 800) for energetic entertainment feel.
- **Micro-copy & Badges:** Uppercase, tracking-wider, font-size 10px - 12px.

---

## 3. Core Component Specs

### 3.1 Room Card (Discovery Grid)
- **Aspect Ratio:** 3:4 portrait card.
- **Top Bar:** 
  - Left: Host avatar + Nickname + Country flag pill.
  - Right: Live badge (`🔴 LIVE`) with pulsating glow + Current viewer count.
- **Bottom Overlay:**
  - Gradient scrim (`linear-gradient(to top, rgba(0,0,0,0.85), transparent)`).
  - Room Title (Max 2 lines, truncated with ellipsis).
  - Tags / Category badge (e.g. `🎵 Music`, `💬 Chat`, `⚔️ PK`).

### 3.2 9-Seat Party Room Grid
- **Host Seat:** Seat 0 (Prominently placed at top center or first in grid with Crown icon).
- **Guest Seats:** 8 circular speaker seats with animated audio level waves when mic is active.
- **Seat States:** Empty (`+` icon), Locked (`🔒` icon), Occupied (Avatar + Name tag + Mic Mute status).

### 3.3 Buttons & Interactive Elements
- **Primary CTA:** Gradient button (`linear-gradient(135deg, #FF1768 0%, #FF5E3A 100%)`), border radius `9999px` (Pill shape), bold white text.
- **Secondary Ghost:** 1px stroke `border-subtle`, transparent background, white text.
- **VIP Gold Button:** Gradient (`linear-gradient(135deg, #FFB800 0%, #FF8800 100%)`) with dark text `#0D0D12`.
