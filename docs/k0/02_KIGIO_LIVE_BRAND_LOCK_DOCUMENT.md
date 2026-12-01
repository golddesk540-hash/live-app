# K0 / Document 02 — Kigio Live Brand Lock Document

> **Phase:** K0 — Master Product Definition & Brand Lock  
> **Document ID:** `K0-DOC-02`  
> **Date:** 1 December 2026  
> **Status:** BLOCKED — Clarification Required on Attached Brand Image vs. Written Specification  

---

## 1. Attached Brand Image — Visual Inspection Findings

**Source File:** `C:/Users/HP/.gemini/antigravity/brain/d49e7e92-2cbf-4a82-b7ce-920366fb716f/.user_uploaded/media_1796099533210_f838a171.jpg`

### 1.1 Exact Visual Elements Observed
| Element | Observed Detail (Factual Inspection) |
|---|---|
| **Container Shape** | Rounded square (squircle) app icon with outer black corner fill and a glowing magenta-to-violet gradient border. |
| **Background Surface** | Deep black / dark plum interior glow behind the central emblem. |
| **Primary Wordmark** | **`Kigo`** (4 characters: capital **`K`**, lowercase **`i`**, **`g`**, **`o`**) in bold slanted sans-serif typography with a white-to-soft-pink vertical gradient and drop shadow. **Note: Only one `i` (`Kigo`), NOT `Kigio`.** |
| **Crown Emblem** | Three-pointed metallic **gold crown** with spherical ball tips tilted above the top-left of the letter `K`. |
| **Play Indicator** | Right-pointing solid triangle (`▶`) centered inside the counter of the lowercase `o`. |
| **Secondary Wordmark** | Uppercase italic bold **`LIVE`** in white inside a glossy hot-pink/magenta-red capsule pill beneath `Kigo`, flanked by two white broadcast/radio-wave arcs `((` and `))` on left and right. |
| **Secondary Graphic Motif** | Stylized glowing magenta/pink **female side-profile silhouette** facing right with flowing hair curves, a small **butterfly** near the upper-right, and a sweeping curved ribbon tail beneath the `LIVE` capsule. |
| **`KL` Monogram Presence** | **NOT VISIBLE.** There is no `KL` letter monogram in the attached image. |

---

## 2. Clarifications Required Before Brand Lock Can Pass

In accordance with K0 Rule 1 (*"If any brand detail is unclear, report it instead of guessing"*), the following discrepancies between the prompt text and the attached reference image are formally escalated:

1. **Name Spelling Discrepancy (`Kigio Live` vs. `Kigo LIVE`)**
   - Written prompt & `docs/KIGIO_LIVE_100_PERCENT_SAME_TO_SAME_PLAN.md` lock the public name as **Kigio Live** (`K-i-g-i-o`).
   - The attached logo graphic clearly displays **`Kigo`** (`K-i-g-o`) + **`LIVE`**.
   - **Required Decision (`K0-DEC-01`):** Is the official public brand name **Kigio Live** (meaning a corrected logo graphic spelling `Kigio` will be supplied), or **Kigo Live** (matching the attached artwork), or is `Kigo` the stylized icon emblem while text copy says `Kigio Live`?

2. **Short Mark (`KL` vs. Icon / Crown-K)**
   - Written prompt requests *"Identify the visible KL mark or logo"* and *"KL/Kigio identity"*.
   - The attached image contains **no `KL` monogram**.
   - **Required Decision (`K0-DEC-02`):** Should mobile/web compact square badges (`PopoTopHeader` currently `'PL'`, `PoppoLogo` currently `'po.'`) use **`KL`**, **`KG`**, or embed the **attached icon asset** directly?

3. **Icon Magenta/Pink Palette vs. Gate B2 Purple**
   - The attached icon features vibrant magenta/hot-pink highlights (`LIVE` pill, silhouette, border glow).
   - **Required Decision (`K0-DEC-03`):** Confirm that the attached app icon retains its exact original brand colors as an official logo graphic, while all application UI surfaces, buttons, tabs, and chrome strictly adhere to the **Purple Design Kit** (`#7B2BFF` / `#F4F0FA`, zero `#FF1A6C`/`#FF1768` UI primary).

4. **Source Asset Format**
   - Only a flattened JPEG (`.jpg`) with black square corners was provided.
   - **Required Decision (`K0-DEC-04`):** Will SVG / transparent PNG vector source files be supplied for headers, splash screens, and Android Adaptive Icons (`ic_launcher`), or should clean transparent derivatives be extracted strictly from this JPEG without altering logo shapes?

---

## 3. Baseline Codebase Audit (Pre-K1 State, Read-Only Verified)

| Surface | Current State Verified in Repo | Target After K1/K2 |
|---|---|---|
| **Web Logo (`apps/web/components/poppo/PoppoLogo.tsx`)** | Displays `"po."` + `"poppo LIVE"` with `#FF1A6C` | Official Kigio/Kigo mark + wordmark + purple palette |
| **Mobile Header (`apps/mobile/lib/widgets/popo_top_header.dart`)** | Displays `'PL'` inside `PopoTheme.ctaGradient` | Official approved mark (`KL` / approved image asset) |
| **Android Label (`AndroidManifest.xml`)** | `android:label="Popo Live"` | `"Kigio Live"` (or approved spelling) |
| **Web Root Metadata (`apps/web/app/layout.tsx`)** | `'Poppo Live — Live Streaming & Social Entertainment Hub'` | Official Kigio Live metadata |
| **Production Env Template (`apps/web/.env.production`)** | `NEXT_PUBLIC_APP_URL=https://popolive.com`, `SMTP_FROM=noreply@popolive.com` | `https://kigolive.com`, official domain emails |
| **Leftover `#FF1A6C` / `#FF1768` Hits** | **39** files in `apps/mobile/lib`, **94** files in `apps/web/components` & `apps/web/app` | **0** public UI pink primary hits (Gate B2) |
