# K0 / Brand Kit Deliverable 02 — Logo Usage Guide & Protection Rules

> **Phase:** K0 — Official Brand Kit & Logo Lock (`K0 / PROMPT 02`)  
> **Document ID:** `K0-BK-02`  
> **Date:** 1 December 2026  

---

## 1. Logo System Matrix (10 Required Variations)

| # | Variation | Status in Supplied Assets | Usage Specification |
|---|---|---|---|
| **1** | **Primary Kigio Live Logo** | **PARTIAL / DISCREPANCY** (`Kigo LIVE` JPEG supplied; `Kigio` spelling & transparent PNG/SVG missing) | Master brand signature used for marketing hero, splash, and official store listings. |
| **2** | **KL Symbol** | **MISSING (NOT SUPPLIED)** | Compact 2-letter monogram (`KL`) or square icon symbol (see `K0-BK-03`). |
| **3** | **Horizontal Logo** | **MISSING (NOT SUPPLIED)** | Left icon mark + horizontal `KIGIO LIVE` wordmark lockup for wide top headers. |
| **4** | **Compact Logo** | **MISSING (NOT SUPPLIED)** | Simplified icon-only mark (or `KL` badge) for mobile `PopoTopHeader` (`32x32` dp). |
| **5** | **Light-Background Version** | **MISSING (NOT SUPPLIED)** | Requires transparent cutout or dark-text horizontal lockup readable on `#FFFFFF` and `#F4F0FA`. |
| **6** | **Dark-Background Version** | **AVAILABLE AS SQUIRCLE ICON** (flattened JPG; transparent SVG/PNG lockup missing) | Official dark squircle icon or light-wordmark lockup on dark live viewer overlays & dark sections. |
| **7** | **App Icon** | **AVAILABLE** (1080px-class JPG reference supplied; Android Adaptive Icon foreground/background layers missing) | Launcher icon (`ic_launcher`), Store icon (`512x512` PNG), iOS AppIcon (`1024x1024`). |
| **8** | **Website Header Logo** | **MISSING (NOT SUPPLIED)** | `32px`–`40px` height responsive header lockup replacing `PoppoLogo` (`apps/web`). |
| **9** | **Mobile Splash Logo** | **MISSING (NOT SUPPLIED)** | Transparent emblem + wordmark centered on mobile Splash Screen (`K1`). |
| **10** | **Favicon** | **MISSING (NOT SUPPLIED)** | `16x16`, `32x32`, `180x180` (`apple-touch-icon`), `192x192` / `512x512` web manifest icons. |

---

## 2. Logo Protection & Geometry Rules

1. **Aspect Ratio Lock:** Primary squircle icon must strictly maintain a **`1:1` (`1.0`)** aspect ratio. Never stretch horizontally or vertically.
2. **Clear Space (`X` Rule):** Maintain a minimum clear space equal to **20% of the icon width** (`0.2W`) on all four sides (equivalent to the height of the `LIVE` capsule) free of text, buttons, or badges.
3. **Minimum Size Rules:**
   - **App Icon / Square Mark (Digital UI):** Minimum **`24x24` px/dp** (Compact mobile header recommended: **`32x32` dp**). Below `24px`, fine details (`▶`, butterfly, broadcast waves) lose legibility.
   - **Favicon:** Simplified `KL` or cropped squircle only at `16x16` / `32x32` px.
   - **Splash / Hero Emblem:** Recommended **`96x96` dp** to **`140x140` dp** (mobile splash), **`40px`** height max in web navbar.
4. **Safe Placement:**
   - Keep away from rounded screen corners and OS status-bar notches (always inside `SafeArea`).
   - Do not overlap LIVE/PK/Notification badges directly onto the crown or `Kigo` wordmark.
5. **Background Compatibility:**
   - Do **not** place the black-cornered JPEG directly onto light `#FFFFFF` or `#F4F0FA` backgrounds—always apply squircle mask clipping or transparent-background PNG/SVG exports once supplied.
   - Never place white lettering from a horizontal variant directly onto `#FFFFFF` or `#F4F0FA` without a high-contrast dark (`#1A1228`) or purple (`#7B2BFF`) treatment.
6. **Scaling Rules:** Always export `@1x`, `@2x`, `@3x` (or SVG) downscaled from >= `1024x1024` master assets; never upscale low-resolution thumbnails.
7. **File Format & Transparency Requirements:**
   - **Web Headers / Splash:** Transparent **SVG** (preferred) or transparent **PNG** (`@2x`/`@3x`).
   - **Favicons:** Multi-size `.ico` (`16, 32, 48`) + transparent `.png` (`32, 180, 192, 512`).
   - **Android Launcher:** Adaptive Icon layers (`ic_launcher_foreground.png` with 66% safe zone + solid/gradient `ic_launcher_background.xml`) across `mdpi` to `xxxhdpi`.
   - **Zero Alteration Rule:** Never crop out the butterfly, crown, or `LIVE` pill on primary icon assets; never apply arbitrary drop filters or color inversions.
