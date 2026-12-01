# K0 / Token Lock Deliverable 07 — Accessibility Guidelines

> **Phase:** K0 — Purple Design System & Token Lock (`K0 / PROMPT 03`)  
> **Document ID:** `K0-PT-07`  
> **Date:** 1 December 2026  

---

## 1. Color Contrast Requirements (WCAG 2.1 AA Alignment)

| Foreground / Background Pair | Purpose | Contrast Verification |
|---|---|---|
| `#1A1228` (`textPrimary`) on `#FFFFFF` (`bgSurface`) | Card titles, headings, body text | High contrast (> 15:1) — passes AAA |
| `#1A1228` (`textPrimary`) on `#F4F0FA` (`bgPage`) | Section headings on page canvas | High contrast (> 13:1) — passes AAA |
| `#6B6280` (`textSecondary`) on `#FFFFFF` (`bgSurface`) | Subtitles, metadata, inactive tabs | Passes AA (>= 4.5:1) for normal text |
| `#6B6280` (`textSecondary`) on `#F4F0FA` (`bgPage`) | Secondary captions on page wash | Passes AA (~4.7:1) |
| `#FFFFFF` on `#7B2BFF` (`primary`) | Active chips, primary solid CTAs | Passes AA (> 5.2:1) — safe for all text |
| `#FFFFFF` on `#5B1FD6` (`primaryDeep`) | Pressed states, high-emphasis pills | Passes AAA (> 7.4:1) |
| `#FFFFFF` on `#FF2D55` (`liveBadge`) & `#FF3B30` (`dangerBadge`) | Bold micro-badges (`LIVE`, count pills) | Large/bold badge legibility enforced (`font-bold`) |

*Warning:* Never place `textSecondary` (`#6B6280`) directly over dark gradients (`#5B1FD6` or dark video scrims); use `#FFFFFF` or `#FFFFFFCC` on dark/gradient surfaces.

---

## 2. Readable Typography Rules

- Minimum body font size: **`13sp–14px`**; micro-labels (`BottomNavigationBar`, small pills) never below **`10sp`**.
- Enforce `Overflow.ellipsis` / `truncate` with `maxLines` guards on host names, room titles, and localized Urdu/English strings so `375px` mobile screens never clip or overflow horizontally.

---

## 3. Focus Visibility & Keyboard Navigation

- **Web:** Every interactive button, `<Link>`, input, tab, and `LiveRoomCard` must render a visible focus indicator using `focus-visible:ring-2 focus-visible:ring-primary` (`#7B2BFF`) and `focus-visible:outline-none`.
- **Mobile:** Inputs must highlight border to `PopoTheme.primary` (`1.5px`) on focus (`focusedBorder`).

---

## 4. Touch Target Standards

- Minimum interactive target size: **`44x44` dp/px** (Mobile bottom nav items, top header icon buttons, follow chips, gift cells, seat slots).
- Maintain minimum `8dp/px` spacing between adjacent tappable controls in horizontal lists and PK/gift toolbars.

---

## 5. Disabled & Error State Presentation

- **Disabled States:** Reduce fill opacity (`40%`) or render `#EEEDF5` fill with `#9E98AB` (`textTertiary`) text—never silently hide mandatory status or look clickable.
- **Error States:** Render crisp `#FF3B30` border + visible inline/banner message (`dangerBadge`)—fail-fast rule prohibits silent fallback to mock success when API/provider flags are ON.

---

## 6. Light / Dark Image Compatibility

- **Dark Video Stage / Avatar Thumbnails:** Apply a subtle dark bottom scrim (`linear-gradient(to top, rgba(26,18,40,0.72), transparent)`) behind white viewer counts/overlays inside room thumbnails so numbers stay readable regardless of bright host backgrounds.
- **Light UI Cards (`LiveRoomCard`):** Host names stay strictly **below** the thumbnail on clean `bgSurface` (`#FFFFFF`) or `bgPage` (`#F4F0FA`) rather than over busy photographs.
