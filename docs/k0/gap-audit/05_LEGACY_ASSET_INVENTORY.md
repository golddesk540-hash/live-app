# K0 / Audit Deliverable 05 — Legacy Asset Inventory

> **Phase:** K0 — Complete Pink Kill-List & Project Gap Inventory (`K0 / PROMPT 04`)  
> **Document ID:** `K0-GA-05`  
> **Date:** 1 December 2026  

---

## 1. Verified Legacy Brand / Icon Assets on Disk

| ID | File / Directory Path | Existing Asset Type | Issue Identified | Target Replacement (K1) | Priority |
|---|---|---|---|---|---|
| `LA-001` | `apps/web/components/poppo/PoppoLogo.tsx` (L26–39) | React SVG/JSX Logo Component | Renders `"po."` gradient box with `#FF1A6C` + `"poppo LIVE"` wordmark | Official Kigio/Kigo icon or `KL` badge + **Kigio Live** wordmark + purple theme | **High** |
| `LA-002` | `apps/mobile/lib/widgets/popo_top_header.dart` (L117–118) | Flutter Header Monogram | Displays `'PL'` text badge inside `ctaGradient` | Official `KL` monogram or approved squircle icon graphic | **High** |
| `LA-003` | `apps/mobile/lib/screens/auth/splash_screen.dart` (L122) | Flutter Splash Badge | Displays `'PL'` monogram badge + legacy branding | Approved Kigio splash emblem & **Kigio Live** title | **High** |
| `LA-004` | `apps/mobile/lib/screens/auth/login_screen.dart` (L244) | Flutter Login Badge | Displays `'PL'` monogram badge | Approved Kigio brand emblem / `KL` mark | **High** |
| `LA-005` | `apps/web/public/assets/chat/poppo_chat_logo.png` | PNG Image Asset | Legacy Poppo chat emblem | Approved Kigio chat mark (original asset) | **Medium** |
| `LA-006` | `apps/web/public/assets/viewer/poppo_live_header_logo.png` | PNG Image Asset | Legacy Poppo viewer header logo | Approved Kigio viewer header asset | **Medium** |
| `LA-007` | `apps/mobile/android/app/src/main/res/mipmap-*/ic_launcher*.png` & `drawable/ic_launcher_*.xml` | Android Launcher Icons | Pre-cutover launcher icon set | Official squircle emblem (`media_1796099575064_0488375c.jpg` adaptive foreground/background) | **High** |
| `LA-008` | `apps/web/app/` & `apps/web/public/` (Favicon Gap) | Missing Web Icons | No `favicon.ico`, `icon.png`, or `apple-icon.png` present | Generate & install official Kigio favicon suite in K1 | **Medium** |
| `LA-009` | `apps/web/public/popo-live.apk` & `apps/web/public/popolive.apk` | Public APK Downloads | Legacy `"popo-live"` / `"popolive"` APK filenames on VPS | Rename / alias to official Kigio APK naming after K7 store decision | **Low (K7)** |
