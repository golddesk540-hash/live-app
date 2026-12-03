# KIGIO LIVE — DESIGN SEQUENCE SAME-TO-SAME PLAN
> **Document Version:** 1.0  
> **Date:** 3 December 2026  
> **Status:** ACTIVE — Fixes scattered design (client complaint)  
> **Parent plan:** `docs/KIGIO_LIVE_100_PERCENT_SAME_TO_SAME_PLAN.md` + Downloads PDF  
> **Goal:** Har cheez **ek hi visual system** + **Poppo-class screen sequence** mein aaye. Random screen restyle band.

---

## 1. SEEDHA MATLAB (Client Complaint → Fix)

Client: *design bikhra hua hai; proper sequence mein aani chahiye; web pe abhi bhi aur colors hain; Poppo Live jaisa same hona chahiye.*

| Problem ab | Evidence (3 Dec 2026) | Fix |
| :--- | :--- | :--- |
| **3 alag looks** | Marketing = dark `#0B0B10` + cyan/amber; `/live` Discovery = light `#F4F0FA`; Square = dark `#130626` | **Ek system:** light purple product UI everywhere public |
| **Brand mix** | Homepage still “POPO LIVE”; Square already “Kigio Live” | Full **Kigio Live** in sequence |
| **Color scatter** | `amber-400`, `blue-500`, `indigo`, `popo-cyan` as brand accents; hard-coded dark panels | Only **locked accents** (below) |
| **Sequence nahi** | Screens alag-alag restyle; pehle home dark, phir live light | **Strict S0→S11 order** — skip mat karo |

**Pink hex `#FF1A6C` / `#FF1768`:** current grep = **0** on web+mobile source (U2 progress). Problem ab **pink nahi** — **theme scatter + wrong accents + wrong order** hai.

---

## 2. VISUAL CONSTITUTION (Locked — No Debate)

### 2.1 Primary kit (only these for chrome / CTAs / pages)

| Token | Hex | Use |
| :--- | :--- | :--- |
| `bgPage` | `#F4F0FA` | All public page backgrounds (marketing + app + web panels) |
| `bgSurface` | `#FFFFFF` | Cards, nav, sheets |
| `primary` | `#7B2BFF` | Active tab, links, selected |
| `primaryDeep` | `#5B1FD6` | Pressed |
| `ctaGradient` | `#9B4DFF → #6A1BFF` | Primary buttons |
| `bannerGradient` | `#B56CFF → #7B2BFF → #FF5CA8` | **Promo banner only** |
| `textPrimary` | `#1A1228` | Titles |
| `textSecondary` | `#6B6280` | Subtitles |
| `searchFill` | `#EEEDF5` | Search fields |
| `divider` | `#E6E0F0` | Hairlines |

### 2.2 Allowed accents (narrow — product meaning only)

| Accent | Hex | Allowed only for |
| :--- | :--- | :--- |
| LIVE badge | `#FF2D55` | LIVE pill on cards / live state |
| Danger | `#FF3B30` | Unread count, destructive |
| Gold | `#FFB800` | Coins / VIP / wealth only |
| PK blue | `#00E5FF` | PK battle **blue corner only** |
| Stage black | `#070814` / scrim | **Video/audio stage behind stream only** — chrome buttons still purple |

### 2.3 Banned as brand / page color

- Dark marketing shells: `popo-dark-950`, `#131A2B`, `#130626` as **page** background  
- Rainbow brand marks: pink→cyan→amber logo gradients  
- `amber-400` / `blue-500` / `indigo-*` as section identity  
- Mixing light discovery + dark Square + dark home in one product  
- Public “POPO” / “Popo Live” / “poppo LIVE” wordmarks  

### 2.4 Brand

- Display: **Kigio Live**  
- Mark: **KL** or approved original logo  
- Domain copy: kigolive.com  

---

## 3. POPPO-CLASS USER SEQUENCE (Product Order)

Har platform pe user journey yahi order — design QA bhi isi order mein:

```text
Splash / Age / Auth
    → Explore (Live home: banner → Top Hosts → shortcuts → room grid)
        → Live room (viewer) / Go Live (phone)
    → Party list → 9-seat room
    → Square feed → post detail / create
    → Message inbox → thread / notices
    → Me → wallet / VIP / store / agency / settings / relations
```

Web thin rail order (desktop):

```text
Get App → Live → Party → Following → Message → Profile
```

**Rule:** Design tickets sirf is sequence mein merge. Pehle S2 complete, phir S3 — Square pehle mat chhoo jab tak shell + Live home same na ho.

---

## 4. MASTER SEQUENCE (S0 → S11) — DO NOT SKIP

```mermaid
flowchart TD
  S0["S0: Lock kit + ban list + screenshot board"] --> S1["S1: Shared tokens / logo / buttons"]
  S1 --> S2["S2: Web marketing → light purple Kigio"]
  S2 --> S3["S3: Web shell rail + top + mobile tabs"]
  S3 --> S4["S4: Web Live Explore composition"]
  S4 --> S5["S5: Web Party → Following → Message → Profile"]
  S5 --> S6["S6: Web viewer / party stage chrome"]
  S6 --> S7["S7: Phone shell + header + bar"]
  S7 --> S8["S8: Phone Live → Party → Square → Message → Me"]
  S8 --> S9["S9: Secondary screens Me-menu order"]
  S9 --> S10["S10: Responsive 375 / 768 / 1280 same order"]
  S10 --> S11["S11: Grep + screenshot sign-off"]
```

---

## 5. PHASE DETAIL

### S0 — Lock kit + ban list + screenshot board
1. Paste purple Poppo-class reference (layout only) + current broken screenshots (dark home vs light live vs dark Square).
2. Publish this constitution in `docs/DESIGN_SYSTEM.md` (light-only product UI).
3. Ban-list grep patterns: `popo-dark-`, `#131A2B`, `#130626`, `amber-400` (non-VIP), `from-popo-cyan` on logos, public `POPO LIVE`.
4. **DONE WHEN:** Design board + ban list signed. Zero feature restyle in S0.

### S1 — Shared foundation only
1. Web: `tokens/colors.ts`, `tailwind.config.ts`, `globals.css` — deprecate dark page tokens for public UI; keep stage black named `stageBg` only.
2. Replace `PoppoLogo` → **KigioLogo** (purple CTA mark + “Kigio Live”).
3. Shared `Button` / `Badge` / search — tokens only, no raw brand hex scatter.
4. Mobile: confirm `PopoTheme` is single source; shared widgets use tokens.
5. **DONE WHEN:** Blank scaffold web+phone = lavender page + violet CTA + Kigio mark.

### S2 — Web marketing (homepage) → light purple Kigio *(biggest scatter)*
**Order inside homepage (top → bottom, one PR stream):**
1. Navbar + Footer brand  
2. Hero (remove dark ambient / cyan wash; light `bgPage`)  
3. Main features  
4. Live / Party / PK / Gifts sections  
5. Download / Agency / News / Why / How  

**Rules:** No `popo-dark-*` page bg. Primary CTAs = `cta-gradient`. Gold only on coin/70% callouts. Responsive 375 first.
**DONE WHEN:** `/` screenshot matches light purple system + Kigio Live; no “POPO LIVE”.

### S3 — Web shell
1. `WebLeftRail`, `WebTopNav`, mobile bottom bar in DiscoveryShell.  
2. Active = primary purple; surfaces white; page `bgPage`.  
3. Rail labels/order locked: App → Live → Party → Following → Message → Profile.  
**DONE WHEN:** Shell-only screenshot matches sample density.

### S4 — Web Live Explore composition
1. Banner → Top Hosts → Event/Rank/Agency/Wallet → room cards → tabs.  
2. `LiveRoomCard`, chips, empty/error — tokens only.  
3. Same first-viewport budget as phone Explore (no clutter dump).  
**DONE WHEN:** `/live` first screen side-by-side with phone Explore = same language.

### S5 — Web secondary rail panels (exact order)
1. Party panel  
2. Following  
3. Message  
4. Profile / Me rows  

No Square dark theme left if Square is routed on web — convert to light in this phase if exposed.
**DONE WHEN:** Each panel light purple; navigation order feels one product.

### S6 — Web live/party stage chrome
1. Video stage may stay dark scrim.  
2. Headers, chat send, gift CTA, follow = purple tokens (not amber/pink glow leftovers).  
3. Responsive: 375 stacked chat; 1280 side chat.  
**DONE WHEN:** Viewer chrome matches purple kit; no multi-brand gradients on buttons.

### S7 — Phone shell
1. Top header KL + searchFill + icons.  
2. Bottom bar light; purple active; order Live → Party → Square → Message → Me.  
**DONE WHEN:** Shell screenshot matches web shell language.

### S8 — Phone primary tabs (strict order)
1. **Live / Explore** (banner, Top Hosts, shortcuts, grid)  
2. **Party**  
3. **Square** (must leave dark-purple scatter if any → light)  
4. **Message**  
5. **Me**  

One tab fully signed before next tab starts.
**DONE WHEN:** Five-tab walk screenshots consistent.

### S9 — Secondary screens (Me-menu / room deep links order)
Wallet → VIP → Store → Tasks → Rankings → Agency → Video call → Near → Settings → Auth polish.  
Still tokens only; no new color stories.
**DONE WHEN:** Deep links don’t reintroduce dark/cyan brand pages.

### S10 — Responsive pass (same sequence again)
Re-walk S2→S6 at **375 / 768 / 1280**. Fix overflow only; no new colors.
**DONE WHEN:** Matrix signed; no horizontal scroll on 375.

### S11 — Gates + sign-off
1. Grep: no public POPO wordmark; no `popo-dark` page shells in marketing/homepage; no banned accents as brand.  
2. Screenshot pack: Home, /live, Party, Message, Profile, Viewer, Phone five tabs.  
3. Parent plan K5–K9 (providers/walks) can continue **after** visual sequence S0–S11 pass — or in parallel only for non-UI flags.  
**DONE WHEN:** Client can open web+app and see **one** Kigio Live Poppo-class design — not three themes.

---

## 6. SPRINT MAP (Design-only)

| Sprint | Phases | Exit for client |
| :---: | :--- | :--- |
| **DS1** | S0 + S1 | Kit locked; Kigio logo shared |
| **DS2** | S2 | Marketing no longer dark/scattered |
| **DS3** | S3 + S4 + S5 | Web product one light purple sequence |
| **DS4** | S6 | Viewer chrome aligned |
| **DS5** | S7 + S8 | Phone tabs same language |
| **DS6** | S9 + S10 + S11 | Secondary + responsive + sign-off |

---

## 7. RELATION TO 100% PLAN

| 100% plan phase | This sequence covers |
| :--- | :--- |
| K0–K1 Brand | S0–S2 brand + marketing |
| K2 Purple sweep | S1–S9 (scatter + accents, not only old pink) |
| K3–K4 UX + responsive | S4–S8 + S10 |
| K5–K9 providers/walks | **After** S11 visual pass (or parallel non-UI) |

This file is the **design execution order**. Parent file remains full product 100% (providers, stores, walks).

---

## 8. FILE HOTSPOTS (Start Order)

| Phase | Paths |
| :--- | :--- |
| S1 | `tokens/colors.ts`, `tailwind.config.ts`, `globals.css`, `components/poppo/PoppoLogo.tsx` → KigioLogo |
| S2 | `components/homepage/*` (Navbar, Hero, sections, Footer) — all `popo-dark-*` |
| S3–S5 | `DiscoveryShell`, `WebLeftRail`, `WebTopNav`, party/following/message/profile panels |
| S6 | `ViewerRoomScreen`, party seat UI |
| S7–S8 | `popo_top_header`, `popo_bottom_navigation`, explore/party/square/message/me |
| S9 | wallet/vip/store/agency/video_call/near |

---

## 9. DEFINITION OF DONE

- [ ] One light purple system on marketing + web app + phone (stage dark only behind video)  
- [ ] Kigio Live brand only  
- [ ] Accents limited to LIVE / danger / gold-VIP / PK-cyan  
- [ ] Screens designed & QA’d in S0→S11 order (no random jumps)  
- [ ] Web 375/768/1280 + phone five-tab screenshots signed  
- [ ] Client no longer sees “bikhra” multi-theme product  

**Pass = design same-to-same sequence complete.** Then continue parent plan K5–K9 for working 100%.
