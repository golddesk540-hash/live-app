# K0 / Token Lock Deliverable 02 — Flutter Token Mapping

> **Phase:** K0 — Purple Design System & Token Lock (`K0 / PROMPT 03`)  
> **Document ID:** `K0-PT-02`  
> **Source File Verified:** `apps/mobile/lib/theme/popo_theme.dart`  
> **Note:** Internal class name `PopoTheme` remains intact per K0 architecture rules.  

---

## 1. Exact Flutter `PopoTheme` Constant Mapping

| Canonical Token | Dart Constant (`PopoTheme.*`) | Exact Flutter Value | Verified Status in `popo_theme.dart` |
|---|---|---|---|
| `bgPage` | `PopoTheme.bgPage` (`background`) | `Color(0xFFF4F0FA)` | Defined & Locked |
| `bgSurface` | `PopoTheme.bgSurface` (`surface`) | `Color(0xFFFFFFFF)` | Defined & Locked |
| `primary` | `PopoTheme.primary` (`navActive`) | `Color(0xFF7B2BFF)` | Defined & Locked |
| `primaryDeep` | `PopoTheme.primaryDeep` (`primaryDark`) | `Color(0xFF5B1FD6)` | Defined & Locked |
| `ctaGradient` | `PopoTheme.ctaGradient` (`primaryGradient`) | `LinearGradient(topLeft -> bottomRight, [Color(0xFF9B4DFF), Color(0xFF6A1BFF)])` | Defined & Locked |
| `bannerGradient` | `PopoTheme.bannerGradient` | `LinearGradient(centerLeft -> centerRight, [Color(0xFFB56CFF), Color(0xFF7B2BFF), Color(0xFFFF5CA8)])` | Defined & Locked |
| `textPrimary` | `PopoTheme.textPrimary` | `Color(0xFF1A1228)` | Defined & Locked |
| `textSecondary` | `PopoTheme.textSecondary` (`navInactive`) | `Color(0xFF6B6280)` | Defined & Locked |
| `liveBadge` | `PopoTheme.liveBadge` | `Color(0xFFFF2D55)` | Defined & Locked |
| `dangerBadge` | `PopoTheme.dangerBadge` (`danger`) | `Color(0xFFFF3B30)` | Defined & Locked |
| `searchFill` | `PopoTheme.searchFill` | `Color(0xFFEEEDF5)` | Defined & Locked |
| `divider` | `PopoTheme.divider` (`borderSubtle`) | `Color(0xFFE6E0F0)` | Defined & Locked |

---

## 2. `ThemeData` & `ColorScheme` Mapping (`PopoTheme.purpleTheme`)

- `useMaterial3: true`, `brightness: Brightness.light`
- `scaffoldBackgroundColor`: `PopoTheme.bgPage` (`#F4F0FA`)
- `primaryColor`: `PopoTheme.primary` (`#7B2BFF`)
- `ColorScheme.light`:
  - `primary`: `PopoTheme.primary` (`#7B2BFF`)
  - `secondary`: `PopoTheme.primaryDeep` (`#5B1FD6`)
  - `surface`: `PopoTheme.bgSurface` (`#FFFFFF`)
  - `error`: `PopoTheme.dangerBadge` (`#FF3B30`)
  - `onPrimary` / `onSecondary` / `onError`: `Colors.white`
  - `onSurface`: `PopoTheme.textPrimary` (`#1A1228`)
- `AppBarTheme`: `backgroundColor: bgSurface (#FFFFFF)`, `elevation: 0`, `titleTextStyle` `#1A1228` `18sp` bold, `iconTheme` `#1A1228`.
- `BottomNavigationBarThemeData`: `backgroundColor: bgSurface (#FFFFFF)`, `selectedItemColor: primary (#7B2BFF)`, `unselectedItemColor: textSecondary (#6B6280)`.

---

## 3. Shared Widgets & Mobile Surfaces Rule (K2 Target)

- Every shared widget (`PopoPrimaryButton`, `PopoTopHeader`, `PopoSearchField`, `PopoIconButton`, chips, sheets) and all remaining screens on the Pink Kill-List (`04_PINK_KILL_LIST.md`, 39 files) must consume `PopoTheme.*` tokens instead of raw `Color(0xFFFF1768)` or `Color(0xFFFF1A6C)`.
- Live stream video stage & PK battle scrims may remain dark over video frames for contrast, while overlays/buttons/borders adopt `PopoTheme.primary`, `PopoTheme.ctaGradient`, and `PopoTheme.liveBadge`.
