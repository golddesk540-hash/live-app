# K0 / Brand Kit Deliverable 03 — KL Mark Specification

> **Phase:** K0 — Official Brand Kit & Logo Lock (`K0 / PROMPT 02`)  
> **Document ID:** `K0-BK-03`  
> **Date:** 1 December 2026  

---

## 1. Visual Audit Result on `KL` Mark

- **Inspected Reference:** `media_1796099545757_f5701adf.jpg`
- **Finding:** **NO `KL` monogram lettermark is visible anywhere in the attached image.**
- The attached image uses the stylized wordmark **`Kigo`** (with gold crown on `K` and play icon inside `o`) + **`LIVE`** pill + female silhouette + butterfly.
- In accordance with K0 instructions (*"If the attached image does not contain an approved variation, document it as a required brand asset rather than inventing one"*), this specification records both the **current gap** and the **structural UI slot** where the `KL` mark / compact emblem is needed.

---

## 2. Where Compact Mark / `KL` Slot Appears in the Product

| Surface | Existing Legacy Code (Pre-K1) | Required K1 Replacement |
|---|---|---|
| **Mobile Top Header (`apps/mobile/lib/widgets/popo_top_header.dart`)** | `32x32` dp rounded square (`radius: 9`) with `PopoTheme.ctaGradient` (`#9B4DFF -> #6A1BFF`) displaying `'PL'` | Approved **KL mark** graphic OR squircle icon asset (`32x32` dp, key `header_brand_logo` preserved) |
| **Web Logo Icon Box (`apps/web/components/poppo/PoppoLogo.tsx`)** | `28px` (`sm`) / `32px` (`md`) / `40px` (`lg`) rounded box displaying `'po.'` beside `'poppo LIVE'` | Approved **KL mark** OR official attached icon beside **`Kigio LIVE`** wordmark |
| **Favicon & Compact Notification Badge** | None (`favicon` missing in `apps/web/app`) | Simplified `KL` mark or official squircle icon at `32x32` / `180x180` |

---

## 3. Protection & Required Deliverable Before K1

1. **Never Invent Typography:** Do not fabricate an arbitrary `KL` vector monogram with unapproved styling if a custom designed `KL` glyph is expected.
2. **Authorized Options for Stakeholder Sign-Off (`K0-DEC-02`):**
   - **Option A (Icon-First):** Embed the attached square icon graphic directly inside all `32x32` / `40x40` compact slots (with rounded clipping matching the squircle edge).
   - **Option B (Provided `KL` Asset):** Stakeholder supplies an official transparent PNG/SVG `KL` mark derived from the crown-`K` identity.
   - **Option C (Typographic Badge):** Render white geometric bold `KL` inside the approved purple `ctaGradient` (`#9B4DFF -> #6A1BFF`) rounded container (`32x32`, `border-radius: 9px`), matching the existing `PopoTopHeader` container geometry.
