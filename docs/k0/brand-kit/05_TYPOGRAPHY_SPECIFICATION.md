# K0 / Brand Kit Deliverable 05 — Typography Specification

> **Phase:** K0 — Official Brand Kit & Logo Lock (`K0 / PROMPT 02`)  
> **Document ID:** `K0-BK-05`  
> **Date:** 1 December 2026  

---

## 1. Logo Wordmark Typography Restrictions (Attached Reference)

- **Logo Style Observed:** Custom bold oblique (forward-slanted) rounded-display sans-serif wordmark (`Kigo`), paired with uppercase bold italic geometric sans-serif (`LIVE`).
- **Strict Rule:** **Do NOT attempt to recreate, modify, or replace the logo lettering with a standard system font** when rendering the official icon/wordmark lockup. Always render from the approved graphic asset once supplied/extracted.

---

## 2. UI Typography System (Verified Existing Codebase Foundations)

### 2.1 Web Typography (`apps/web/app/globals.css` & `tailwind.config.ts`)
| Role | Font Stack (Verified in Repo) | Weights |
|---|---|---|
| **Primary UI Typeface** | `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif` (`--font-main`) | `400`, `500`, `600`, `700`, `800` |
| **Secondary / Numeric UI Typeface** | `'Inter', -apple-system, BlinkMacSystemFont, sans-serif` (`--font-inter`) | `400`, `500`, `600`, `700` |
| **Display Fallback Token** | `var(--font-poppins), system-ui, -apple-system, sans-serif` (`font-display`) | Headings / marketing accents |
| **RTL / Urdu Support** | `'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', 'Urdu Typesetting', Tahoma, serif` (`--font-urdu`) | `400`, `700` |

### 2.2 Mobile Typography (`apps/mobile/pubspec.yaml` & `popo_theme.dart`)
| Role | Current Font Family | Style Rules |
|---|---|---|
| **Primary Mobile UI Typeface** | Platform Default (`Roboto` on Android, `SF Pro` on iOS via Flutter `useMaterial3: true`) — *no custom font assets are bundled in `pubspec.yaml`* | Crisp geometric legibility; tabular figures (`FontFeature.tabularFigures()`) recommended for coin/PK counters |

---

## 3. Cross-Platform Typography Hierarchy

| Level | Mobile (`Flutter sp`) | Web (`Tailwind / CSS`) | Color Token |
|---|---|---|---|
| **Hero / Display** | `24`–`28sp`, `FontWeight.w800`, tight tracking (`-0.3`) | `text-3xl` to `text-5xl` (`30px`–`48px`), `font-extrabold`, `-0.02em` | `textPrimary` (`#1A1228`) or `#FFFFFF` on gradient/dark |
| **Screen / Section Heading** | `18sp`, `FontWeight.bold`, tracking `0.2` (`AppBarTheme`) | `text-lg` to `text-2xl` (`18px`–`24px`), `font-bold` | `textPrimary` (`#1A1228`) |
| **Card Title / Host Name** | `14`–`15sp`, `FontWeight.w700` | `text-sm` (`14px`), `font-bold` | `textPrimary` (`#1A1228`) |
| **Body Text** | `13`–`14sp`, `FontWeight.w400`, height `1.4` | `text-sm` (`14px`), `font-normal`, `leading-relaxed` | `textPrimary` / `textSecondary` |
| **Button Text (CTA)** | `14`–`15sp`, `FontWeight.w700`, letterSpacing `0.2` | `text-xs`–`text-sm`, `font-bold` | `#FFFFFF` on `ctaGradient`, `#7B2BFF` on outline |
| **Captions / Micro Badges** | `10`–`11sp`, `FontWeight.w600` (`BottomNav` `10sp`) | `text-[10px]`–`text-xs` (`10px`–`12px`), `font-semibold` | `textSecondary` (`#6B6280`) / `#FFFFFF` inside badges |
