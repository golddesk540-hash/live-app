# K0 / Token Lock Deliverable 01 — Purple Token Specification

> **Phase:** K0 — Purple Design System & Token Lock (`K0 / PROMPT 03`)  
> **Document ID:** `K0-PT-01`  
> **Date:** 1 December 2026  
> **Status:** DRAFT — Pending Formal Stakeholder Approval (`K0-DEC-06` / Token Sign-Off)  

---

## 1. Attached Brand Image vs. Purple Design System Comparison

**Reference Image Inspected:** `media_1796099560613_65f73f2f.jpg` (`Kigo LIVE` emblem)

| Visual Element in Attached Image | Comparison with Locked Project Purple Tokens | Governance Decision |
|---|---|---|
| **Outer Neon Border Gradient** (magenta -> royal violet) | Harmonizes closely with `bannerGradient` (`#B56CFF -> #7B2BFF -> #FF5CA8`) and `primary` (`#7B2BFF`). | Brand graphic stays preserved; UI chrome uses `primary #7B2BFF` and `ctaGradient #9B4DFF -> #6A1BFF`. |
| **Dark Icon Interior** | Dark surface used solely inside the launcher icon and dark live video stage overlays. | App & Web UI canvas uses light `bgPage #F4F0FA` and `bgSurface #FFFFFF` (Rule 3.9). |
| **Gold 3-Point Crown (`K` Accent)** | Matches existing approved `gold #FFB800` / `goldGradient` reserved for VIP & Me Coins/Points cards. | Approved gold accents remain strictly scoped to VIP/Wallet/Coins/Points—never global theme. |
| **Glossy Red-Pink `LIVE` Capsule** | Closely aligns with locked semantic `liveBadge #FF2D55`. | UI `LIVE` badges strictly remain `#FF2D55`. |
| **Neon Magenta Silhouette & Butterfly** | Brand emblem artwork contains pink-magenta tones. | Preserved exclusively inside logo artwork; UI primary controls must eliminate `#FF1A6C`/`#FF1768` (`Gate B2`). |

---

## 2. Official Locked 12-Token Specification

| # | Token | Locked Value | Semantic Role |
|---:|---|---|---|
| **1** | `bgPage` | **`#F4F0FA`** | Main mobile scaffold & web discovery canvas background (soft lavender wash) |
| **2** | `bgSurface` | **`#FFFFFF`** | Cards, bottom sheets, dialogs, top headers, bottom navigation bar, left rail |
| **3** | `primary` | **`#7B2BFF`** | Primary signature violet: active navigation, active tabs, selected chips, links, focus borders, unread indicators |
| **4** | `primaryDeep` | **`#5B1FD6`** | Pressed button states, hover states, deep active outlines |
| **5** | `ctaGradient` | **`#9B4DFF → #6A1BFF`** | Primary call-to-action buttons (Go Live, Follow, Get Coins, Confirm, Submit) |
| **6** | `bannerGradient` | **`#B56CFF → #7B2BFF → #FF5CA8`** | Promotional carousel hero banners **ONLY** (never apply globally to chrome or buttons) |
| **7** | `textPrimary` | **`#1A1228`** | Main headings, card titles, host names, primary body copy on light surfaces |
| **8** | `textSecondary` | **`#6B6280`** | Subtitles, timestamps, inactive labels/icons, secondary metadata |
| **9** | `liveBadge` | **`#FF2D55`** | **Strictly reserved** for `LIVE` stream pills & pulsing live dots |
| **10** | `dangerBadge` | **`#FF3B30`** | **Strictly reserved** for notification unread count badges & critical error alerts |
| **11** | `searchFill` | **`#EEEDF5`** | Rounded search input background fill |
| **12** | `divider` | **`#E6E0F0`** | Hairlines, subtle `1px` card outlines, list separators |

---

## 3. Core Purple System Rules (10-Point Mandate)

1. **Purple primary buttons:** Use `ctaGradient` (`#9B4DFF -> #6A1BFF`) or solid `primary` (`#7B2BFF`) with `#FFFFFF` label.
2. **Purple active navigation:** Active bottom nav / left rail items use `primary` (`#7B2BFF`) icon + bold label.
3. **Purple selected tabs:** Selected tab labels use `primary` (`#7B2BFF`) with `#7B2BFF` indicator underline/pill.
4. **Purple selected chips:** Selected filter chips use `primary` (`#7B2BFF`) fill with `#FFFFFF` text (or `primary/10` tint with `#7B2BFF` border/text).
5. **Purple focus states:** Input focus borders & keyboard focus rings use `primary` (`#7B2BFF`).
6. **Purple selected cards:** Active/selected cards (gift cards, coin packs, PK type cards) use `#7B2BFF` `1.5px–2px` border + subtle `#F8F5FD` tint.
7. **Purple unread indicators:** Unread message dots and active conversation highlights use `primary` (`#7B2BFF`).
8. **Purple panel CTAs:** Side panels, sheets, and modals use `ctaGradient` or `#7B2BFF` primary action buttons.
9. **Light page surfaces:** Public discovery, party lists, square, messages, profile, and settings default to `bgPage` (`#F4F0FA`) + `bgSurface` (`#FFFFFF`).
10. **Consistent typography & contrast:** Enforce WCAG-compliant contrast (`textPrimary #1A1228` on `#FFFFFF` / `#F4F0FA` and `#FFFFFF` on `#7B2BFF`).
