# K0 / Brand Kit Deliverable 08 — Trademark & Copyright Restriction Checklist

> **Phase:** K0 — Official Brand Kit & Logo Lock (`K0 / PROMPT 02`)  
> **Document ID:** `K0-BK-08`  
> **Date:** 1 December 2026  

---

## Mandatory IP Protection Gates (Verified Before K1 & Before K9 Sign-Off)

| # | Restriction Rule | Verification Criteria | Pre-K1 Baseline Finding | Status |
|---|---|---|---|---|
| **1** | **No Poppo Logo** | Zero `"po."` rainbow box (`PoppoLogo.tsx`), zero `poppo_chat_logo.png`, zero `poppo_live_header_logo.png` in public UI. | Legacy `"po."` component and PNG files still present in `apps/web`; flagged for K1 removal. | **OPEN (Fix in K1)** |
| **2** | **No Public Popo/Poppo Wordmarks** | Zero `"Popo Live"`, `"poppo LIVE"`, `"POPO-WELCOME"`, or `popolive.com` in rendered UI, metadata, policies, or emails. | Present in `AndroidManifest.xml`, `layout.tsx`, `.env.production`, and UI copy; flagged for K1 cutover. | **OPEN (Fix in K1)** |
| **3** | **No Poppo Mascot** | Zero copied mascot characters in onboarding, splash, empty states, or banners. | Attached Kigio reference uses distinct female profile + butterfly + gold crown. | **GUARDED** |
| **4** | **No Poppo Gift Artwork** | All gift catalog icons/animations must be custom/original or properly licensed (never ripped Poppo Lottie/SVGA packs). | Must verify every gift media asset before production release. | **GUARDED** |
| **5** | **No Copied Poppo Host Photographs** | Seed/demo avatars and room covers use licensed stock/original photography or authorized creator uploads only—zero scraped Poppo host images. | Unsplash/local studio test assets used in staging; audit before production seed. | **GUARDED** |
| **6** | **No Copied Brand Slogans** | Marketing taglines and Meta descriptions must be original Kigio Live copy. | Update root `layout.tsx` and marketing hero copy in K1. | **OPEN (Fix in K1)** |
| **7** | **No Unauthorized Third-Party Assets** | Fonts (`Plus Jakarta Sans`, `Inter`, `Noto Nastaliq Urdu` via Google Fonts SIL Open Font License), Lucide/Material icons (MIT/Apache 2.0), and stock photos properly licensed. | Verified open-source web fonts & Flutter Material Icons in use. | **PASS** |
| **8** | **No Invented AI Logo Replacement** | Official emblem preserves the exact attached reference image without unapproved AI redraws or distortions. | Original JPG archived cleanly (`kigio_brand_reference.jpg`). | **PASS** |
