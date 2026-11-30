# Popo Live — Phase U0: Lock the Purple Kit Report
> **Phase:** U0 — Lock the Purple Kit  
> **Status:** 100% COMPLETE & VERIFIED  
> **Date:** 30 November 2026  
> **Authority:** Senior UI/UX Design Systems Engineer & Technical Project Lead

---

## 1. Executive Summary

Phase U0 ("Lock the Purple Kit") establishes the visual reference baseline, approved design tokens, brand protection constraints, and color migration inventory for the Popo Live Purple UI/UX redesign.

Under strict phase boundaries:
- **Zero code or feature logic was modified.**
- **Backend APIs, PostgreSQL schema, WebSocket server, Agora media, and payment services remain untouched.**
- **Brand name remains strictly Popo Live** (no third-party Kigolive branding, crown-K marks, or foreign slogans).
- **The purple light system is the single approved public theme.**

---

## 2. Deliverable Verification Checklist

| # | Check / Requirement | Status | Verification Detail |
| :--- | :--- | :--- | :--- |
| 1 | **Official Purple UI Reference** | **LOCKED** | Byte-for-byte original client reference and 1:1 phone reference locked in design pack. |
| 2 | **Design System Tokens** | **DOCUMENTED** | `docs/DESIGN_SYSTEM.md` updated with 12 approved tokens, Flutter mappings, and Web CSS tokens. |
| 3 | **Theme Deprecation** | **ACTIVE** | Legacy dark neon pink (`#FF1768` / `#FF1A6C`) deprecated for all public discovery/navigation screens. |
| 4 | **Single Approved Theme** | **ENFORCED** | Purple is the only approved public theme; pink, blue, green, orange, teal, gold skipped. |
| 5 | **Brand Protection** | **ENFORCED** | Popo Live logo, wordmark, and feature architecture preserved. Zero third-party branding. |
| 6 | **Pink Color Inventory** | **CATALOGED** | 580 occurrences across shared widgets, shells, and web components cataloged in `docs/U0_HARDCODED_PINK_INVENTORY.md`. |
| 7 | **Zero Feature Drift** | **VERIFIED** | No APIs, migrations, feature flags, or screen logic altered in U0. |

---

## 3. Official Purple UI/UX Reference Assets

The original client-approved visual reference has been integrated into the repository design pack:

1. **Original Full Reference Sheet (1254 × 1254):**  
   - [`docs/references/popo_live_official_purple_ui_reference.jpg`](file:///d:/popo%20live/docs/references/popo_live_official_purple_ui_reference.jpg)  
   - [`docs/screenshots/popo_live_official_purple_ui_reference.jpg`](file:///d:/popo%20live/docs/screenshots/popo_live_official_purple_ui_reference.jpg)
2. **1:1 Unscaled Phone Frame Reference (304 × 565):**  
   - [`docs/references/popo_live_official_purple_phone_reference.png`](file:///d:/popo%20live/docs/references/popo_live_official_purple_phone_reference.png)  
   - [`docs/screenshots/popo_live_official_purple_phone_reference.png`](file:///d:/popo%20live/docs/screenshots/popo_live_official_purple_phone_reference.png)

### Key Reference Visual Characteristics:
- **Page Background:** Soft lavender wash (`#F4F0FA`).
- **Cards & Sheets:** Pure white (`#FFFFFF`) with subtle hairlines (`#E6E0F0`).
- **Primary Accents:** Vivid purple (`#7B2BFF`) for active tabs, links, and selection rings.
- **CTAs:** Gradient pill buttons (`#9B4DFF → #6A1BFF`).
- **Promotional Banner:** Multi-stop violet gradient (`#B56CFF → #7B2BFF → #FF5CA8`).
- **Top Hosts Cards:** 3:4 portrait cover, red `🔴 LIVE` pill (`#FF2D55`), viewer count pill, title and host subtitle.
- **Shortcuts Row:** Event, Rank, Agency, Wallet quick doors.
- **Bottom Navigation Bar:** Light background, purple active state, five equal items (Live, Party, Square, Message, Me).

---

## 4. Approved Purple Design Tokens

Documented in [`docs/DESIGN_SYSTEM.md`](file:///d:/popo%20live/docs/DESIGN_SYSTEM.md):

| Token | Hex Value | Usage | Flutter Representation | Web / CSS Property |
| :--- | :--- | :--- | :--- | :--- |
| `bgPage` | `#F4F0FA` | Discovery & shell background | `Color(0xFFF4F0FA)` | `--bg-page: #F4F0FA;` |
| `bgSurface` | `#FFFFFF` | Cards, bottom sheets, dialogs, bar | `Color(0xFFFFFFFF)` | `--bg-surface: #FFFFFF;` |
| `primary` | `#7B2BFF` | Active tab icon/label, links, chips | `Color(0xFF7B2BFF)` | `--primary: #7B2BFF;` |
| `primaryDeep` | `#5B1FD6` | Button pressed state, focus rings | `Color(0xFF5B1FD6)` | `--primary-deep: #5B1FD6;` |
| `ctaGradient` | `#9B4DFF → #6A1BFF` | Primary action buttons, Go Live CTA | `LinearGradient(colors: [Color(0xFF9B4DFF), Color(0xFF6A1BFF)])` | `linear-gradient(135deg, #9B4DFF 0%, #6A1BFF 100%)` |
| `bannerGradient` | `#B56CFF → #7B2BFF → #FF5CA8` | Hero carousel promo banner only | `LinearGradient(colors: [Color(0xFFB56CFF), Color(0xFF7B2BFF), Color(0xFFFF5CA8)])` | `linear-gradient(90deg, #B56CFF 0%, #7B2BFF 50%, #FF5CA8 100%)` |
| `textPrimary` | `#1A1228` | Titles, usernames on light surface | `Color(0xFF1A1228)` | `--text-primary: #1A1228;` |
| `textSecondary` | `#6B6280` | Subtitles, host lines, microcopy | `Color(0xFF6B6280)` | `--text-secondary: #6B6280;` |
| `liveBadge` | `#FF2D55` | `🔴 LIVE` pill badge on cards | `Color(0xFFFF2D55)` | `--badge-live: #FF2D55;` |
| `dangerBadge` | `#FF3B30` | Unread message count badge | `Color(0xFFFF3B30)` | `--badge-danger: #FF3B30;` |
| `searchFill` | `#EEEDF5` | Rounded search bar background | `Color(0xFFEEEDF5)` | `--search-fill: #EEEDF5;` |
| `divider` | `#E6E0F0` | Hairline dividers, card strokes | `Color(0xFFE6E0F0)` | `--divider: #E6E0F0;` |

---

## 5. Hardcoded Pink Color Inventory Summary

Cataloged in [`docs/U0_HARDCODED_PINK_INVENTORY.md`](file:///d:/popo%20live/docs/U0_HARDCODED_PINK_INVENTORY.md):
- **Total Occurrences Cataloged:** 580
- **Flutter Mobile Scope:**
  - `apps/mobile/lib/theme/popo_theme.dart`: Lines 7 (`#FF1768`), Line 29 (`#FF1768` in `primaryGradient`).
  - Shared mobile widgets (`apps/mobile/lib/widgets/`) consume `PopoTheme.primary` and `PopoTheme.primaryGradient`. Updating `PopoTheme` automatically converts `PopoAppBar`, `PopoBottomNavigation`, `PopoCard`, `PopoEmptyState`, `PopoIconButton`, `PopoLoadingIndicator`, `PopoPrimaryButton`, and `PopoSectionHeader`.
- **Web Discovery Scope:**
  - `apps/web/components/discovery/`: DiscoveryShell, WebTopNav, WebLeftRail, LiveRoomCard, CountryFilterBar.
  - `apps/web/components/comments/`: CommentCard, CommentComposer, CommentsAndReportsScreen, ReportModal.
  - `apps/web/components/create/`: CreatePostScreen.
  - `apps/web/components/party/`, `message/`, `me/`: WebPartyPanel, WebMessagePanel, WebProfilePanel.
  - `apps/web/styles/globals.css`: Primary accent definitions and glow shadows.

---

## 6. Phase U0 Sign-Off Decision

- **Phase Status:** **PASSED & LOCKED (100%)**
- **Next Phase:** **Phase U1 — Theme Foundation (Phone + Web)**
  - Update `PopoTheme` in Flutter to use the 12 locked tokens.
  - Update Web Tailwind and CSS root variables to match the same tokens.
  - Retarget shared widgets so a blank scaffold shows lavender `#F4F0FA` and violet `#7B2BFF`.
