# K0 / Token Lock Deliverable 05 — Component Styling Guide

> **Phase:** K0 — Purple Design System & Token Lock (`K0 / PROMPT 03`)  
> **Document ID:** `K0-PT-05`  
> **Date:** 1 December 2026  

---

## Standardized Component Token Rules (15 Required Components)

| Component | Surface / Fill | Border / Elevation | Active / Focus / Hover | Typography & Badges |
|---|---|---|---|---|
| **1. Buttons (Primary & Secondary)** | Primary: `ctaGradient` (`#9B4DFF -> #6A1BFF`)<br>Secondary: `bgSurface` (`#FFFFFF`) or `primary/10` | Primary: none + soft purple shadow<br>Secondary: `1px` `primary` (`#7B2BFF`) or `divider` | Hover/Pressed: `primaryDeep` (`#5B1FD6`); focus ring `2px` `#7B2BFF` | `#FFFFFF` bold (`14px`) on Primary; `#7B2BFF` bold on Secondary |
| **2. Search Fields** | Fill: `searchFill` (`#EEEDF5`), pill radius (`rounded-full` / `20px`) | Unfocused: `1px` transparent or `divider`<br>Focused: `1.5px` `primary` (`#7B2BFF`) | Focus ring `primary/25` | Input text `#1A1228`; placeholder & search icon `#6B6280` |
| **3. Cards (General)** | `bgSurface` (`#FFFFFF`) over `bgPage` (`#F4F0FA`) | `1px` `divider` (`#E6E0F0`), `card-light` shadow, `16px` radius | Hover: `#F8F5FD` tint + `primary/40` border (`1.5px`) | Titles `#1A1228`; meta `#6B6280` |
| **4. Navigation Bars (Mobile Bottom & Top)** | `bgSurface` (`#FFFFFF`) | Top hairline `1px` `divider` (`#E6E0F0`) | Selected tab/item: `primary` (`#7B2BFF`) icon + bold label | Inactive: `#6B6280` (`10sp`); Unread bell badge: `#FF3B30` |
| **5. Left Rails (Web Desktop)** | `bgSurface` (`#FFFFFF`) | Right border `1px` `divider` (`#E6E0F0`) | Active rail row: `primary/10` pill + `primary` (`#7B2BFF`) text/icon | Labels `14px` semibold; `Go Live` CTA uses `ctaGradient` |
| **6. Bottom Sheets** | `bgSurface` (`#FFFFFF`), top corner radius `20px–24px` | Top drag handle (`36x4px`, `divider` `#E6E0F0`) | Sheet action CTA uses `ctaGradient` | Heading `#1A1228`; body `#6B6280` |
| **7. Dialogs / Modals** | `bgSurface` (`#FFFFFF`), `20px` radius | `1px` `divider` + soft elevation; backdrop `black/50` | Primary button: `ctaGradient`; Cancel: `#EEEDF5` + `#6B6280` | Title `#1A1228`; destructive action `#FF3B30` |
| **8. Input Fields (Forms & Chat)** | Auth/Forms: `bgSurface` or `searchFill` (`#EEEDF5`)<br>Live dark chat overlay: `black/45` | Default: `1px` `divider` (`#E6E0F0`) | Focused: `1.5px` `primary` (`#7B2BFF`); Error: `#FF3B30` | Helper error `#FF3B30`; label `#1A1228` |
| **9. Tabs** | Under `bgSurface` (`#FFFFFF`) header | Bottom `1px` `divider` | Active tab: `#7B2BFF` bold text + `#7B2BFF` `2.5px` pill indicator | Inactive tab: `#6B6280` medium |
| **10. Chips (Filter & Category)** | Unselected: `searchFill` (`#EEEDF5`) or `#FFFFFF` | Unselected: `1px` `divider` | Selected: solid `#7B2BFF` with `#FFFFFF` text (or `#F4F0FA` + `#7B2BFF` border) | Text `12–13px` semibold |
| **11. Badges** | **LIVE:** `#FF2D55`<br>**Notification Count:** `#FF3B30`<br>**VIP/Level/Tag:** `#7B2BFF` or `gold #FFB800` | Pill rounded-full | Live pulsing dot inside `#FF2D55` pill | White crisp bold micro-type (`10px–11px`) |
| **12. Host Cards** | `bgSurface` (`#FFFFFF`) | `1px` `divider` (`#E6E0F0`) | Tap/Hover: `primary/40` outline; `Follow` button uses `ctaGradient` | Avatar ring `#7B2BFF`; host name `#1A1228` |
| **13. Room Cards (`LiveRoomCard`)** | `bgSurface` (`#FFFFFF`) image container + external caption | `1px` `divider` (`#E6E0F0`) | Hover: `border-primary/40` + `card-hover`; Focus ring `#7B2BFF` | **Host name strictly UNDER card container** (`#1A1228`); `LIVE` badge `#FF2D55` |
| **14. Gift Cards** | Dark gift sheet overlay (`#1A1228`/`#1F1533`) or light catalog card (`#FFFFFF`) | Default subtle `divider` / `white/10` | Selected gift: `2px` `#7B2BFF` border + `#7B2BFF/18` glow | Coin price uses `#FFB800` gold; Send button uses `ctaGradient` |
| **15. Profile Panels (Mobile `Me` & Web `WebProfilePanel`)** | `bgPage` (`#F4F0FA`) canvas with `bgSurface` (`#FFFFFF`) menu groups | `1px` `divider` separators between rows | VIP/Level badges `#7B2BFF`; Coins/Points cards retain approved `#FFB800` gold accents | User name `#1A1228`; ID/bio `#6B6280` |
