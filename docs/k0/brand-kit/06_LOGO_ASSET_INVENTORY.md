# K0 / Brand Kit Deliverable 06 — Logo Asset Inventory

> **Phase:** K0 — Official Brand Kit & Logo Lock (`K0 / PROMPT 02`)  
> **Document ID:** `K0-BK-06`  
> **Date:** 1 December 2026  
> **Verification Rule:** Only assets verified on disk or supplied by the user are listed as available. Missing variations are explicitly tracked as gaps.  

---

## 1. Supplied Brand Assets (Verified)

| Asset Name | Location | Format | Verification Status | Notes |
|---|---|---|---|---|
| **Original Brand Reference Graphic** | `.user_uploaded/media_1796099545757_f5701adf.jpg` (staged copy: `kigio_brand_reference.jpg`) | `.jpg` (flattened) | **VERIFIED SUPPLIED** | Shows `Kigo LIVE` squircle icon on black corners. |

---

## 2. Legacy Assets Currently in Repository (To Be Replaced in K1)

Verified present on disk right now (`apps/web` & `apps/mobile`) — **NOT approved Kigio branding**:

| Legacy Asset / Component | Path | Current Branding | Action in K1 |
|---|---|---|---|
| **Web Logo Component** | `apps/web/components/poppo/PoppoLogo.tsx` | `"po."` + `"poppo LIVE"` + `#FF1A6C` | Replace with approved Kigio/Kigo mark & wordmark |
| **Web Chat Logo Asset** | `apps/web/public/assets/chat/poppo_chat_logo.png` | Legacy Poppo asset | Replace with approved Kigio asset |
| **Web Viewer Header Asset** | `apps/web/public/assets/viewer/poppo_live_header_logo.png` | Legacy Poppo asset | Replace with approved Kigio asset |
| **Mobile Top Header Badge** | `apps/mobile/lib/widgets/popo_top_header.dart` | `'PL'` inside purple gradient square | Replace with approved compact `KL` or icon asset |
| **Android Launcher Icons** | `apps/mobile/android/app/src/main/res/mipmap-*/ic_launcher*.png` & `drawable/ic_launcher_*.xml` | Legacy launcher icon | Replace with official squircle/adaptive icon set |

---

## 3. Missing / Required Brand Assets (Not Yet Supplied)

| # | Required Asset | Required Format(s) & Sizes | Blocking Phase |
|---|---|---|---|
| **1** | **Master Vector Logo (`Kigio Live` or confirmed spelling)** | `.svg` (editable master) | **K1** |
| **2** | **Primary Logo Transparent PNG** | `.png` (`@1x`, `@2x`, `@3x` / `1024px` transparent background) | **K1** |
| **3** | **KL Symbol / Monogram Master** *(if separate from squircle icon)* | `.svg` + transparent `.png` (`64px`, `128px`, `256px`) | **K1** |
| **4** | **Horizontal Logo — Light Background Lockup** | `.svg` + transparent `.png` (`#1A1228` dark text for white/`#F4F0FA` headers) | **K1** |
| **5** | **Horizontal Logo — Dark Background Lockup** | `.svg` + transparent `.png` (`#FFFFFF` text for dark footer/hero/viewer overlays) | **K1** |
| **6** | **Compact Header Icon (`32x32` / `40x40`)** | Transparent squircle `.png` / `.svg` (no black square corners) | **K1** |
| **7** | **Mobile Splash Logo Lockup** | Transparent `.png` (`@1x`, `@2x`, `@3x`) for `splash_screen.dart` & Android LaunchTheme | **K1** |
| **8** | **Android Adaptive Icon Foreground & Background** | `108x108dp` foreground `.png` (72dp safe center) across `mdpi`..`xxxhdpi` | **K1** |
| **9** | **Play Store / App Store Feature & App Icons** | `512x512` PNG (Play Store), `1024x1024` PNG (no alpha for iOS) | **K1 / K7** |
| **10** | **Web Favicon Suite & Manifest Icons** | `favicon.ico`, `icon.png` (`32x32`), `apple-icon.png` (`180x180`), `192x192`, `512x512` | **K1** |
