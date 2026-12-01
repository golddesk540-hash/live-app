# K0 / Token Lock Deliverable 03 — Web Token Mapping

> **Phase:** K0 — Purple Design System & Token Lock (`K0 / PROMPT 03`)  
> **Document ID:** `K0-PT-03`  
> **Verified Files:** `apps/web/app/globals.css`, `apps/web/tailwind.config.ts`, `apps/web/tokens/colors.ts`  

---

## 1. Exact Cross-Layer Web Mapping

| Canonical Token | CSS Variable (`globals.css`) | Tailwind Utility (`tailwind.config.ts`) | TS Token (`tokens/colors.ts`) | Exact Value |
|---|---|---|---|---|
| `bgPage` | `--bg-page` (`--theme-bg`) | `bg-bgPage` / `bg-popo-bgPage` | `colors.purpleTokens.bgPage` | `#F4F0FA` |
| `bgSurface` | `--bg-surface` (`--theme-surface`) | `bg-bgSurface` / `bg-popo-bgSurface` | `colors.purpleTokens.bgSurface` | `#FFFFFF` |
| `primary` | `--primary` (`--theme-primary`) | `text-primary` / `bg-primary` / `border-primary` | `colors.purpleTokens.primary` | `#7B2BFF` |
| `primaryDeep` | `--primary-deep` (`--theme-primary-hover`) | `bg-primaryDeep` / `bg-primary-deep` / `hover:bg-primary-hover` | `colors.purpleTokens.primaryDeep` | `#5B1FD6` |
| `ctaGradient` | `--cta-gradient` | `bg-cta-gradient` | `colors.purpleTokens.ctaGradient` | `linear-gradient(135deg, #9B4DFF 0%, #6A1BFF 100%)` |
| `bannerGradient` | `--banner-gradient` | `bg-banner-gradient` | `colors.purpleTokens.bannerGradient` | `linear-gradient(90deg, #B56CFF 0%, #7B2BFF 50%, #FF5CA8 100%)` |
| `textPrimary` | `--text-primary` (`--theme-text`) | `text-textPrimary` / `text-popo-text-primary` | `colors.purpleTokens.textPrimary` | `#1A1228` |
| `textSecondary` | `--text-secondary` (`--theme-text-muted`) | `text-textSecondary` / `text-popo-text-secondary` | `colors.purpleTokens.textSecondary` | `#6B6280` |
| `liveBadge` | `--live-badge` | `bg-liveBadge` / `bg-popo-live` | `colors.purpleTokens.liveBadge` | `#FF2D55` |
| `dangerBadge` | `--danger-badge` | `bg-dangerBadge` / `bg-popo-danger` | `colors.purpleTokens.dangerBadge` | `#FF3B30` |
| `searchFill` | `--search-fill` (`--theme-search`) | `bg-searchFill` / `bg-popo-searchFill` | `colors.purpleTokens.searchFill` | `#EEEDF5` |
| `divider` | `--divider` (`--theme-divider`) | `border-divider` / `border-popo-divider` | `colors.purpleTokens.divider` | `#E6E0F0` |

---

## 2. Web Surface & Component Adoption Rules

- **Shared Discovery & Viewer Components (`apps/web/components`):** Must consume Tailwind semantic classes (`bg-bgPage`, `bg-bgSurface`, `text-primary`, `bg-cta-gradient`, `border-divider`) or `var(--primary)` instead of raw `#FF1A6C` / `#FF1768` literals.
- **Marketing & `/live` Interfaces (`apps/web/app`):** Body selection highlight in `apps/web/app/layout.tsx` (currently `selection:bg-[#5653FE]`) and legacy pink borders in auth/marketing pages must align to `primary` (`#7B2BFF`) in K2.
- **Note on Tailwind Compatibility Alias:** `tailwind.config.ts` currently maps `popo.pink` to `#7B2BFF` for compatibility, but raw `#FF1A6C` / `#FF1768` classes remain across **94** web files (tracked in `04_PINK_KILL_LIST.md`).
