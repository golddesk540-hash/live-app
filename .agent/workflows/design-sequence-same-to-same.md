---
description: Kigio Live Design Sequence Same-to-Same (S0 to S11) execution workflow
---

# KIGIO LIVE — DESIGN SEQUENCE SAME-TO-SAME WORKFLOW (S0 → S11)

Source of truth: [KIGIO_LIVE_DESIGN_SEQUENCE_SAME_TO_SAME_PLAN.md](../../docs/KIGIO_LIVE_DESIGN_SEQUENCE_SAME_TO_SAME_PLAN.md)

## Visual Constitution (Locked)
- **Page / Chrome:** `bgPage #F4F0FA` · `bgSurface #FFFFFF` · `primary #7B2BFF` · `primaryDeep #5B1FD6` · `ctaGradient #9B4DFF → #6A1BFF` · `bannerGradient #B56CFF → #7B2BFF → #FF5CA8` (promo banner only) · `textPrimary #1A1228` · `textSecondary #6B6280` · `searchFill #EEEDF5` · `divider #E6E0F0`
- **Allowed Accents Only:** `LIVE #FF2D55` · `danger #FF3B30` · `gold #FFB800` (coins/VIP only) · `PK cyan #00E5FF` (PK blue corner only) · `stage black #070814` (only behind live video/audio stream)
- **Banned:** `popo-dark-*`, `#131A2B`, `#130626`, `#0B0B10` page shells · rainbow logo · amber/blue/indigo section identity · public `POPO` / `Poppo` wordmarks

## Strict Execution Sequence (Do Not Skip)
1. **DS1 (S0 + S1):** Lock kit + ban-list; export `KigioLogo` & shared tokens (`tokens/colors.ts`, `tailwind.config.ts`, `globals.css`).
2. **DS2 (S2):** Convert Web marketing (`components/homepage/*`, `PoppoHeader`, `PoppoFooter`, `/download`, `/agency`) to light purple `#F4F0FA` / `#FFFFFF` + Kigio Live branding.
3. **DS3 (S3 + S4 + S5):** Web shell (`WebTopNav`, `WebLeftRail`, mobile nav) → Web Live Explore (`Banner → Top Hosts → shortcuts → cards`) → Web panels (`Party → Following → Message → Profile`).
4. **DS4 (S6):** Viewer & party stage chrome (`ViewerRoomScreen`, buttons/chat/gifts = purple tokens only).
5. **DS5 (S7 + S8):** Phone shell (`popo_top_header`, bottom nav `Live→Party→Square→Message→Me`) → Phone tabs strict order.
6. **DS6 (S9 + S10 + S11):** Secondary Me-menu order → Responsive re-walk (`375 / 768 / 1280`) → Grep ban-list (`0` public POPO marks, `0` dark marketing shells) + screenshot sign-off.
