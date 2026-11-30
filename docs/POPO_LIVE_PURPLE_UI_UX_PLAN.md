# POPO LIVE — PURPLE UI + UX (SAMPLE MATCH · NO FEATURE CHANGE)
> **Document Version:** 1.0  
> **Date:** 30 November 2026  
> **Client Pack Reference:** Confidential — Purple Sample Only · UI/UX  
> **Status:** Active Execution Plan Added to Master Workflow  

---

## 1. What This Plan Is (Seedha Matlab)

This plan is **UI and UX only**. Restyle Popo Live to match the purple sample:
- **Soft lavender page background (`#F4F0FA`)**
- **Violet primary buttons (`#7B2BFF` & `#9B4DFF → #6A1BFF`)**
- **Rounded search field (`#EEEDF5`)**
- **Promotional purple banner (`#B56CFF → #7B2BFF → #FF5CA8`)**
- **Top Hosts portrait cards with red LIVE badge (`#FF2D55`) and viewer count**
- **Shortcut icon row (Event, Rank, Agency, Wallet)**
- **Clean light bottom bar with purple active state**

### ⚠️ Seedha Matlab (Core Directives)
- **Sirf purple UI/UX.** Backend, flags, APIs mat chhedo.
- **Sample jaisa soft purple home look** — Popo Live brand.
- **Pink/blue/green/gold themes skip.** Sirf purple.
- **Har screen same tokens.** Kuch skip mat karo.
- **Popo Live logo and identity.** Not Kigolive brand art or crown-K.

---

## 2. Locked Purple Tokens (Sample Match)

| Token | Hex Value | Use |
| :--- | :--- | :--- |
| `bgPage` | `#F4F0FA` | App / web discovery backgrounds (lavender wash) |
| `bgSurface` | `#FFFFFF` | Cards, sheets, bottom bar |
| `primary` | `#7B2BFF` | Active tab, links, selected chips |
| `primaryDeep` | `#5B1FD6` | Pressed state |
| `ctaGradient` | `#9B4DFF → #6A1BFF` | Explore / Go Live / primary buttons |
| `bannerGradient` | `#B56CFF → #7B2BFF → #FF5CA8` | Hero promo banner only |
| `textPrimary` | `#1A1228` | Titles on light surfaces |
| `textSecondary` | `#6B6280` | Subtitles, host lines |
| `liveBadge` | `#FF2D55` | LIVE pill on cards (keep red for readability) |
| `dangerBadge` | `#FF3B30` | Message count badge |
| `searchFill` | `#EEEDF5` | Search field background |
| `divider` | `#E6E0F0` | Hairlines |

*Note: The legacy phone theme was dark pink (`#FF1768` on `#0D0D12`). This plan replaces that visual system with the purple light system above. Live video chrome may stay dim behind the stream; chrome buttons still use purple accents.*

---

## 3. Strict "Do Not Change" Boundaries

1. **Module behavior, API flags, Postgres, WebSocket, Agora, payments, auth.**
2. **Bottom destinations order:** `Live`, `Party`, `Square`, `Message`, `Me` (no new raised Go Live product flow).
3. **Explore tabs content source:** (`Following` / `Explore` / `For You`). Visual style only.
4. **Web left rail items and marketing header structure.**
5. **No Kigolive crown-K mark, sample host photos, or sample slogans that are not ours.** Write Popo Live copy.

---

## 4. Master 8-Phase Sequence (U0 to U7)

```mermaid
flowchart TD
    U0["U0: Lock the Purple Kit"] --> U1["U1: Theme Foundation (Phone + Web)"]
    U1 --> U2["U2: Phone Shell (Top Chrome + Bottom Bar)"]
    U2 --> U3["U3: Explore / Live Home Composition"]
    U3 --> U4["U4: Party, Message, Square, Me"]
    U4 --> U5["U5: Live Viewer, Studio, PK, Gifts Chrome"]
    U5 --> U6["U6: Web Live + Profile Panels"]
    U6 --> U7["U7: Proof — Nothing Skipped (10 Checks)"]
```

### U0: Lock the Purple Kit
- Paste the purple sample screenshot into the design pack for side-by-side QA.
- Write token table into `docs/DESIGN_SYSTEM.md`. Mark pink neon as deprecated for public screens.
- List every shared widget that hardcodes `#FF1768` / `#FF1A6C` so U1 can retarget them.
- **DONE WHEN:** Token table signed. Hardcoded pink color list exists. No feature ticket in this phase.

### U1: Theme Foundation (Phone + Web)
- Update Flutter `PopoTheme`: background, surface, primary, gradients, text, nav selected color to purple tokens.
- Update web CSS variables / Tailwind theme used by discovery and Me panels to the same hex values.
- Shared buttons, chips, search field, cards, empty/error shells read tokens — no one-off pink left in shared widgets.
- **DONE WHEN:** A blank scaffold on phone and web shows lavender bg and violet primary without editing feature screens yet.

### U2: Phone Shell: Top Chrome + Bottom Bar
- Bottom bar: white/light surface, purple active icon+label, inactive muted gray-purple. Keep five equal items. Square stays circled. Me stays bag. No feature rename.
- Top of Live/Explore: Popo Live mark (not sample K), bell + gift icons, rounded Search... field on searchFill.
- Tab underline / selected chip uses primary purple.
- **DONE WHEN:** Shell screenshot matches sample chrome density and purple active states, with Popo Live branding.

### U3: Explore / Live Home Composition (Sample Layout)
- Restyle Explore home to the sample structure visually: promo banner carousel (Popo Live copy, e.g. *Live Your Moment*), Top Hosts horizontal cards, shortcut row (`Event`, `Rank`, `Agency`, `Wallet`) that opens existing destinations only.
- Host card: portrait cover, red LIVE badge, viewer count, title + host line under or on card as in sample. Data still from Live API / fixtures per current flags.
- Keep existing tabs/actions. Do not remove Near, Honor, Activity, or pink LIVE entry if they already exist — restyle them into the purple system (LIVE FAB becomes purple CTA or sample-style banner Go Live that still opens `GoLiveGate`).
- Empty and error states use purple theme cards, not dark pink sheets.
- **DONE WHEN:** Explore first screen looks like the purple sample layout; taps still open the same existing modules.

### U4: Party, Message, Square, Me
- **Party list rows:** light cards, purple accents, orange PARTY create may become purple-gradient CTA to match sample (color only; same create flow).
- **Message:** light inbox, purple unread, badge red count as sample.
- **Square:** light feed cards, purple like/action accents.
- **Me:** light profile header, purple VIP/level pills, coins/points cards with purple/gold accents; keep all rows and destinations.
- **DONE WHEN:** All four tabs match purple light UX. No missing Me row. No API change.

### U5: Live Viewer, Studio, PK, Gifts Chrome
- Keep video stage readable (dark scrim OK). Restyle host row, follow button, gift sheet header, PK entry, end screen panels to purple tokens.
- Gift sheet and PK type cards use purple borders/selected states. 1v1 and 4-host behavior unchanged.
- Auth screens (splash, login, OTP, age gate) move to purple light system for first impression consistency.
- **DONE WHEN:** Viewer/studio/auth use purple chrome; streaming and gift logic unchanged.

### U6: Web Live + Profile Panels
- `DiscoveryShell` already light: shift accents from `#FF1A6C` to purple primary; chips, Live Now, cards, left rail active state.
- `WebPartyPanel`, `WebMessagePanel`, `WebFollowingPanel`, `WebProfilePanel`, `GoLiveRedirectSheet`: purple CTAs, same layout and behavior.
- Marketing homepage may keep its own hero, but Get Coins / primary buttons can use purple for consistency when touched; do not rebuild marketing IA.
- **DONE WHEN:** Desktop `/live` matches purple system beside the phone screenshots.

### U7: Proof — Nothing Skipped (10 Checks)
1. **Tokens:** Only purple kit on public screens. No leftover neon pink primary.
2. **Shell:** Bar + search + logo Popo Live match sample density.
3. **Explore:** Banner, Top Hosts, shortcuts, cards look like purple sample.
4. **Party:** List + create CTA purple-themed; seats still 9.
5. **Message + Square:** Light purple chrome; threads/posts still open.
6. **Me:** Light purple Me; every row still opens same destination.
7. **Live chrome:** Viewer/gift/PK/auth purple accents; media still works.
8. **Web:** `/live` rail + panels purple; Go Live sheet unchanged in behavior.
9. **No feature drift:** Flags, APIs, WS, payments untouched in this sequence.
10. **Brand:** No Kigolive mark. No other theme colors shipped.
- **DONE WHEN:** All ten checks pass with side-by-side screenshots against the purple sample.

---

## 5. Definition of Done
Purple UI/UX is complete when phone and web public screens use the locked purple tokens and the Explore home composition matches the purple sample, while every existing module still opens and behaves as before. Features are not redesigned. Logo is Popo Live.

---

## 6. Official Sign-Off Block

| Field | Status / Record |
| :--- | :--- |
| **Client Name** | Popo Live Client Pack |
| **Build Lead** | Principal UI/UX Architect & Flutter Lead |
| **Date** | 30 November 2026 |
| **Decision** | **Start purple UI/UX now (Approved & Added to Workflow)** |
| **Theme Scope** | **Purple only (confirmed)** |
| **Version** | Version 1.0 of Popo-Live-PURPLE-UI-UX-PLAN |
| **Rule** | Visual pass only against purple sample. Do not change backend or feature flags. |
