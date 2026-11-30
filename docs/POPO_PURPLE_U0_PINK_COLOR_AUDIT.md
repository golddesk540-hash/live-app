# Popo Live — Phase U0 / Prompt 03: Complete Hardcoded Pink Color Audit

> **Audit Objective:** Complete repository audit of legacy neon pink colors (`#FF1768` and `#FF1A6C`) across mobile and web.
> **Audit Status:** COMPLETED — ZERO MODIFICATIONS PERFORMED.
> **Audit Date:** 30 November 2026

## 1. Executive Summary

- **Total Target Occurrences Found:** 914
- **Category A (Shared Components):** 170 occurrences
- **Category B (Feature-Specific Components):** 657 occurrences
- **Category C (Theme & Configuration):** 8 occurrences
- **Category D (Non-UI & Documentation):** 79 occurrences

### Target Colors Audited
1. `#FF1768` / `0xFFFF1768` / `rgb(255, 23, 104)` (Legacy Neon Rose Pink)
2. `#FF1A6C` / `0xFFFF1A6C` / `rgb(255, 26, 108)` (Legacy Accent Pink)

---

## 2. Category A: Shared Components (Migration Priority for Phase U1)

> Reusable widgets, navigation shells, bars, buttons, and shared dialogs affecting multiple screens.

| # | File Path | Component | Old Color | Line | Platform | Snippet |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `apps/web/components/discovery/AppDownloadModal.tsx` | `AppDownloadModal` | `#FF1A6C` | 43 | Web | `<div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]` |
| 2 | `apps/web/components/discovery/AppDownloadModal.tsx` | `AppDownloadModal` | `#FF1A6C` | 44 | Web | `<div className="w-full h-full bg-white rounded-[14px] flex items-cente` |
| 3 | `apps/web/components/discovery/AppDownloadModal.tsx` | `AppDownloadModal` | `#FF1A6C` | 51 | Web | `<span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-` |
| 4 | `apps/web/components/discovery/AppDownloadModal.tsx` | `AppDownloadModal` | `#FF1A6C` | 96 | Web | `<span className="text-[11px] font-bold text-[#FF1A6C] uppercase tracki` |
| 5 | `apps/web/components/discovery/AppDownloadModal.tsx` | `AppDownloadModal` | `#FF1A6C` | 168 | Web | `className="text-xs font-bold text-gray-700 hover:text-[#FF1A6C] transi` |
| 6 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 343 | Web | `? 'bg-pink-50 text-[#FF1A6C] border border-pink-300 shadow-2xs'` |
| 7 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 355 | Web | `<div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-` |
| 8 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 364 | Web | `<X className="w-3 h-3 text-[#FF1A6C]" />` |
| 9 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 375 | Web | `<Globe className="w-3.5 h-3.5 text-[#FF1A6C]" />` |
| 10 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 385 | Web | `<span className="w-2.5 h-2.5 rounded-full bg-[#FF1A6C] animate-pulse" ` |
| 11 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 389 | Web | `<span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-pin` |
| 12 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 410 | Web | `className="px-4 py-2 rounded-xl bg-[#FF1A6C] text-white text-xs font-b` |
| 13 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 429 | Web | `className="px-4 py-2 rounded-xl bg-[#FF1A6C] text-white text-xs font-b` |
| 14 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 489 | Web | `className="w-12 h-12 rounded-full object-cover ring-2 ring-[#FF1A6C]/3` |
| 15 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 597 | Web | `className="w-full pl-10 pr-4 py-2 rounded-xl bg-gray-100 text-sm text-` |
| 16 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 621 | Web | `? 'bg-pink-50 text-[#FF1A6C] font-bold'` |
| 17 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 632 | Web | `? 'border-[#FF1A6C] bg-[#FF1A6C]'` |
| 18 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 653 | Web | `? 'bg-pink-50 text-[#FF1A6C] font-bold'` |
| 19 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 664 | Web | `? 'border-[#FF1A6C] bg-[#FF1A6C]'` |
| 20 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 686 | Web | `className="text-[#FF1A6C] hover:text-[#e0125c] font-bold"` |
| 21 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 53 | Web | `<div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]` |
| 22 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 57 | Web | `<div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-ful` |
| 23 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 58 | Web | `<span className="w-1.5 h-1.5 rounded-full bg-[#FF1A6C] animate-ping" /` |
| 24 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 100 | Web | `<div className="w-4 h-4 border border-white rounded-xs bg-[#FF1A6C]" /` |
| 25 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 106 | Web | `<div className="w-4 h-4 border border-white rounded-xs bg-[#FF1A6C]" /` |
| 26 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 141 | Web | `className="flex-1 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] ` |
| 27 | `apps/web/components/discovery/LiveRoomCard.tsx` | `LiveRoomCard` | `#FF1A6C` | 195 | Web | `<div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-` |
| 28 | `apps/web/components/discovery/LiveRoomCard.tsx` | `LiveRoomCard` | `#FF1A6C` | 251 | Web | `className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semib` |
| 29 | `apps/web/components/discovery/LiveRoomCard.tsx` | `LiveRoomCard` | `#FF1A6C` | 253 | Web | `<Radio className="w-3.5 h-3.5 text-[#FF1A6C]" />` |
| 30 | `apps/web/components/discovery/LiveRoomCard.tsx` | `LiveRoomCard` | `#FF1A6C` | 295 | Web | `<span className="text-xs sm:text-sm font-extrabold text-gray-900 trunc` |
| 31 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 107 | Web | `<div className="w-12 h-12 rounded-xl bg-[#FF1A6C]/10 border border-[#F` |
| 32 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 113 | Web | `<span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F` |
| 33 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 129 | Web | `? 'bg-[#FF1A6C] text-white'` |
| 34 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 140 | Web | `? 'bg-[#FF1A6C] text-white'` |
| 35 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 154 | Web | `<div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]` |
| 36 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 183 | Web | `className="inline-flex items-center justify-center gap-2 w-full py-3 r` |
| 37 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 195 | Web | `<MapPin className="w-12 h-12 text-[#FF1A6C] mx-auto mb-3" />` |
| 38 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 204 | Web | `className="px-6 py-2.5 rounded-xl bg-[#FF1A6C] text-white text-xs font` |
| 39 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 247 | Web | `className="bg-[#18192A] border border-[#262840] rounded-xl p-3 flex it` |
| 40 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 260 | Web | `<span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#FF1A6` |
| 41 | `apps/web/components/discovery/PartySeatRedirectSheet.tsx` | `PartySeatRedirectSheet` | `#FF1A6C` | 48 | Web | `<div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]` |
| 42 | `apps/web/components/discovery/PartySeatRedirectSheet.tsx` | `PartySeatRedirectSheet` | `#FF1A6C` | 130 | Web | `className="flex-1 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] ` |
| 43 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 214 | Web | `<Heart className="w-5 h-5 text-[#FF1A6C] fill-current" />` |
| 44 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 218 | Web | `<span className="text-xs font-bold px-2 py-0.5 rounded-full bg-pink-10` |
| 45 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 243 | Web | `className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-gra` |
| 46 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 256 | Web | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 47 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 313 | Web | `className="px-4 py-2 rounded-xl bg-[#FF1A6C] text-white text-xs font-b` |
| 48 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 340 | Web | `isLive ? 'ring-[#FF1A6C] ring-offset-2 animate-pulse' : 'ring-gray-200` |
| 49 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 344 | Web | `<span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-ful` |
| 50 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 354 | Web | `<h3 className="text-sm font-extrabold text-gray-900 group-hover:text-[` |
| 51 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 364 | Web | `<p className="text-xs text-[#FF1A6C] font-semibold truncate flex items` |
| 52 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 387 | Web | `? 'bg-pink-50 text-[#FF1A6C] border-pink-200'` |
| 53 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 402 | Web | `: 'bg-[#FF1A6C] hover:bg-[#e0125c] text-white border-transparent'` |
| 54 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 423 | Web | `className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#FF1A6C] to-[` |
| 55 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 508 | Web | `className="py-2.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-[#FF1A6` |
| 56 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 517 | Web | `className="py-2.5 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] text-whit` |
| 57 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 165 | Web | `? 'bg-gradient-to-r from-pink-50 via-rose-50/70 to-pink-50/40 text-[#F` |
| 58 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 175 | Web | `? 'text-[#FF1A6C]'` |
| 59 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 181 | Web | `<span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-` |
| 60 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 197 | Web | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 61 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 199 | Web | `? 'bg-rose-100 text-[#FF1A6C]'` |
| 62 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 223 | Web | `<div className="flex items-center gap-2 text-[#FF1A6C] mb-1">` |
| 63 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 237 | Web | `className="w-full py-1.5 px-3 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125` |
| 64 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 564 | Web | `'New Followers': <UserPlus className="w-6 h-6 text-[#FF1A6C]" />,` |
| 65 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 603 | Web | `<span className="text-xs font-bold px-3 py-1 rounded-full bg-pink-50 t` |
| 66 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 635 | Web | `<span className="w-2 h-2 rounded-full bg-[#FF1A6C]" title="Unread" />` |
| 67 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 771 | Web | `? 'bg-[#FF1A6C] text-white rounded-br-xs'` |
| 68 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 783 | Web | `{msg.isMe && <CheckCheck className="w-3 h-3 text-[#FF1A6C]" />}` |
| 69 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 829 | Web | `className="flex-1 bg-gray-100 border border-gray-200 rounded-xl px-4 p` |
| 70 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 834 | Web | `className="p-2.5 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] disabled:o` |
| 71 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 853 | Web | `<div className="w-10 h-10 rounded-2xl bg-pink-50 border border-pink-20` |
| 72 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 869 | Web | `className="p-2.5 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] text-white` |
| 73 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 885 | Web | `className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border borde` |
| 74 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 906 | Web | `className="w-12 h-12 rounded-full object-cover ring-2 ring-gray-100 gr` |
| 75 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 912 | Web | `<span className="text-[11px] font-bold text-gray-700 max-w-[64px] trun` |
| 76 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 964 | Web | `<span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-` |
| 77 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 969 | Web | `<span className="w-2 h-2 rounded-full bg-[#FF1A6C] shrink-0" />` |
| 78 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 993 | Web | `<span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-` |
| 79 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1024 | Web | `<span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-` |
| 80 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1041 | Web | `<div className="w-10 h-10 rounded-xl bg-[#FF1A6C] text-white flex item` |
| 81 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1055 | Web | `<span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-` |
| 82 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1062 | Web | `<span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-` |
| 83 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1125 | Web | `<h3 className="text-xs sm:text-sm font-bold text-gray-900 group-hover:` |
| 84 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1138 | Web | `<span className="px-2 py-0.5 rounded-full bg-[#FF1A6C] text-white text` |
| 85 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1184 | Web | `<span className="text-[11px] font-bold text-[#FF1A6C]">Chat</span>` |
| 86 | `apps/web/components/discovery/WebMobileNav.tsx` | `WebMobileNav` | `#FF1A6C` | 100 | Web | `? 'text-[#FF1A6C] font-bold'` |
| 87 | `apps/web/components/discovery/WebMobileNav.tsx` | `WebMobileNav` | `#FF1A6C` | 107 | Web | `<span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full` |
| 88 | `apps/web/components/discovery/WebMobileNav.tsx` | `WebMobileNav` | `#FF1A6C` | 121 | Web | `className="flex flex-col items-center justify-center flex-1 py-1 text-` |
| 89 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 315 | Web | `className="w-12 h-12 rounded-full object-cover ring-2 ring-[#FF1A6C] s` |
| 90 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 331 | Web | `<span className="flex items-center gap-1 text-[#FF1A6C] font-semibold"` |
| 91 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 347 | Web | `: 'bg-[#FF1A6C] hover:bg-[#e0125c] text-white'` |
| 92 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 527 | Web | `className="px-3 py-1 rounded-xl bg-pink-50 text-[#FF1A6C] text-xs font` |
| 93 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 592 | Web | `className="flex-1 bg-gray-100 border border-gray-200 rounded-xl px-3 p` |
| 94 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 597 | Web | `className="p-2 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] disabled:opa` |
| 95 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 649 | Web | `className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF1A6C] to-[` |
| 96 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 665 | Web | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 97 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 676 | Web | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 98 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 697 | Web | `? 'bg-pink-50 text-[#FF1A6C] border border-pink-300 shadow-2xs'` |
| 99 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 713 | Web | `<Globe className="w-3.5 h-3.5 text-[#FF1A6C]" />` |
| 100 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 722 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C] mx-auto" />` |
| 101 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 755 | Web | `className="px-4 py-2 rounded-xl bg-[#FF1A6C] text-white text-xs font-b` |
| 102 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 788 | Web | `<h3 className="text-sm font-bold text-gray-900 truncate group-hover:te` |
| 103 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 808 | Web | `<Flame className="w-3 h-3 text-[#FF1A6C] fill-current" />` |
| 104 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 841 | Web | `className="px-3.5 py-1.5 rounded-xl bg-pink-50 hover:bg-[#FF1A6C] text` |
| 105 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 866 | Web | `<Sparkles className="w-5 h-5 text-[#FF1A6C]" />` |
| 106 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 889 | Web | `className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text` |
| 107 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 900 | Web | `className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text` |
| 108 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 919 | Web | `className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text` |
| 109 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 924 | Web | `<p className="font-bold text-[#FF1A6C]">9-Seat Voice Lounge Mode</p>` |
| 110 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 932 | Web | `className="w-full py-3 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] text` |
| 111 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 969 | Web | `className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-x` |
| 112 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 982 | Web | `{selectedCountry === 'ALL' && <Check className="w-4 h-4 text-[#FF1A6C]` |
| 113 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 998 | Web | `{selectedCountry === c.code && <Check className="w-4 h-4 text-[#FF1A6C` |
| 114 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 739 | Web | `className="text-xs font-bold text-[#FF1A6C] hover:underline"` |
| 115 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 750 | Web | `<div className="w-10 h-10 border-4 border-[#FF1A6C] border-t-transpare` |
| 116 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 775 | Web | `className="px-5 py-2.5 rounded-xl bg-[#FF1A6C] text-white text-xs font` |
| 117 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 878 | Web | `<span className="text-[10px] font-black uppercase text-[#FF1A6C] track` |
| 118 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 885 | Web | `<span className="px-3 py-1 rounded-full bg-pink-100 text-[#FF1A6C] tex` |
| 119 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 928 | Web | `className="h-full bg-gradient-to-r from-[#FF1A6C] to-pink-500 rounded-` |
| 120 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 945 | Web | `className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF1A6C] to-[#E` |
| 121 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1028 | Web | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 122 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1039 | Web | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 123 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1098 | Web | `<span className={`w-6 text-center font-black text-xs ${host.rank <= 3 ` |
| 124 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1112 | Web | `<span className="text-xs font-black text-[#FF1A6C]">{host.diamondsEarn` |
| 125 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1230 | Web | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 126 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1259 | Web | `<span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-` |
| 127 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1280 | Web | `className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF1A6C] to-pin` |
| 128 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1374 | Web | `className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF1A6C] to-` |
| 129 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1606 | Web | `<div className="w-10 h-10 rounded-2xl bg-pink-50 text-[#FF1A6C] flex i` |
| 130 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1614 | Web | `<span className="px-3 py-1 rounded-full bg-pink-100 text-[#FF1A6C] tex` |
| 131 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1622 | Web | `<span className="text-[#FF1A6C] font-bold">{shiningPercent}% to Lv.{sh` |
| 132 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1625 | Web | `<div style={{ width: `${shiningPercent}%` }} className="h-full bg-grad` |
| 133 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1858 | Web | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 134 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1982 | Web | `<span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-pi` |
| 135 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1995 | Web | `className="mt-1 block text-xs font-bold text-[#FF1A6C] hover:underline` |
| 136 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2136 | Web | `className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#FF1A6C] to-` |
| 137 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2188 | Web | `className="text-[#FF1A6C] hover:underline"` |
| 138 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2207 | Web | `<Package className="w-6 h-6 text-[#FF1A6C]" />` |
| 139 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2231 | Web | `: 'bg-gradient-to-r from-[#FF1A6C] to-pink-600 text-white hover:bright` |
| 140 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2313 | Web | `<span className="text-[10px] font-black px-1.5 py-0.2 rounded-full bg-` |
| 141 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2566 | Web | `<span className="px-2.5 py-0.5 rounded-md bg-pink-50 text-[#FF1A6C] fo` |
| 142 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2608 | Web | `<span className="block text-base sm:text-xl font-black text-gray-900 g` |
| 143 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2618 | Web | `<span className="block text-base sm:text-xl font-black text-gray-900 g` |
| 144 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2628 | Web | `<span className="block text-base sm:text-xl font-black text-gray-900 g` |
| 145 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2638 | Web | `<span className="block text-base sm:text-xl font-black text-gray-900 g` |
| 146 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2785 | Web | `<span className="text-[11px] font-bold text-gray-700 group-hover:text-` |
| 147 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2800 | Web | `<div className="w-9 h-9 rounded-xl bg-pink-50 text-[#FF1A6C] flex item` |
| 148 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2814 | Web | `className="px-3 py-1.5 rounded-full bg-[#FF1A6C] hover:bg-[#e0125c] te` |
| 149 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2834 | Web | `className="h-full bg-[#FF1A6C]"` |
| 150 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2923 | Web | `className="text-[10px] text-[#FF1A6C] font-bold hover:underline"` |
| 151 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3073 | Web | `<div className="p-2 rounded-xl bg-pink-50 text-[#FF1A6C]">` |
| 152 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3106 | Web | `<Tag className="w-5 h-5 text-[#FF1A6C]" />` |
| 153 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3129 | Web | `className="w-full py-2.5 px-4 rounded-xl border border-gray-200 text-x` |
| 154 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3152 | Web | `className="w-full py-2.5 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] di` |
| 155 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3184 | Web | `<span className="text-[10px] font-bold text-[#FF1A6C] uppercase">{topi` |
| 156 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3348 | Web | `<Users className="w-5 h-5 text-[#FF1A6C]" />` |
| 157 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3369 | Web | `<div className="w-8 h-8 border-2 border-[#FF1A6C] border-t-transparent` |
| 158 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3389 | Web | `<div className="w-12 h-12 rounded-full bg-pink-50 text-[#FF1A6C] flex ` |
| 159 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3439 | Web | `: 'bg-gradient-to-r from-[#FF1A6C] to-[#E0155A] text-white hover:brigh` |
| 160 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 96 | Web | `<div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] v` |
| 161 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 97 | Web | `<div className="w-full h-full bg-white rounded-[14px] flex items-cente` |
| 162 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 102 | Web | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 163 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 130 | Web | `} py-2 bg-gray-100 hover:bg-gray-200/60 focus:bg-white text-sm text-gr` |
| 164 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 185 | Web | `className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-ful` |
| 165 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 187 | Web | `<Download className="w-3.5 h-3.5 text-[#FF1A6C]" />` |
| 166 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 227 | Web | `className="w-8 h-8 rounded-full object-cover ring-2 ring-[#FF1A6C]/50"` |
| 167 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 258 | Web | `className="w-10 h-10 rounded-full object-cover ring-1 ring-[#FF1A6C]"` |
| 168 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 283 | Web | `<User className="w-4 h-4 text-[#FF1A6C]" />` |
| 169 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 352 | Web | `className="w-full pl-10 pr-9 py-2 bg-gray-100 text-sm text-gray-900 ro` |
| 170 | `apps/web/components/navigation/WebHeader.tsx` | `WebHeader` | `#FF1A6C` | 83 | Web | `className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full` |

---

## 3. Category C: Theme and Configuration

> Theme files, CSS stylesheets, and design token definitions.

| # | File Path | Component | Old Color | Line | Platform | Snippet |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `apps/mobile/lib/theme/popo_theme.dart` | `popo_theme` | `#FF1768` | 7 | Flutter | `static const Color primary = Color(0xFFFF1768); // Neon Rose Pink` |
| 2 | `apps/mobile/lib/theme/popo_theme.dart` | `popo_theme` | `#FF1768` | 29 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFFFF5E3A)],` |
| 3 | `apps/web/tailwind.config.ts` | `tailwind.config` | `#FF1A6C` | 16 | Web | `DEFAULT: '#FF1A6C',` |
| 4 | `apps/web/tailwind.config.ts` | `tailwind.config` | `#FF1A6C` | 19 | Web | `glow: 'rgba(255, 26, 108, 0.45)',` |
| 5 | `apps/web/tailwind.config.ts` | `tailwind.config` | `#FF1A6C` | 49 | Web | `highlight: '#FF1A6C',` |
| 6 | `apps/web/tailwind.config.ts` | `tailwind.config` | `#FF1A6C` | 66 | Web | `'glow-pink': '0 0 24px -2px rgba(255, 26, 108, 0.45)',` |
| 7 | `apps/web/tailwind.config.ts` | `tailwind.config` | `#FF1A6C` | 70 | Web | `'card-hover': '0 15px 35px -5px rgba(255, 26, 108, 0.15), 0 0 0 1px rg` |
| 8 | `apps/web/app/globals.css` | `globals` | `#FF1A6C` | 15 | Web | `--poppo-pink: #FF1A6C;` |

---

## 4. Category B: Feature-Specific Components

> Components and views tied to individual feature screens (scheduled for Phases U2–U6).

| # | File Path | Component | Old Color | Line | Platform | Snippet |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 212 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 2 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 238 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 3 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 261 | Flutter | `style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFFF1A6` |
| 4 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 282 | Flutter | `backgroundColor: Color(0xFFFF1A6C),` |
| 5 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 290 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 6 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 299 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 7 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 315 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 8 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 324 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 9 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 400 | Flutter | `style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFFF1A6` |
| 10 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 432 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 11 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 469 | Flutter | `style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFFF1A6` |
| 12 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 496 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 13 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 518 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 14 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 528 | Flutter | `child: CircularProgressIndicator(color: Color(0xFFFF1A6C)),` |
| 15 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 580 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 16 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 625 | Flutter | `if (status == 'SUSPENDED' &#124;&#124; status == 'REJECTED') statusCol` |
| 17 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 724 | Flutter | `selectedColor: const Color(0xFFFF1A6C),` |
| 18 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 816 | Flutter | `selectedColor: const Color(0xFFFF1A6C),` |
| 19 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 829 | Flutter | `const Center(child: CircularProgressIndicator(color: Color(0xFFFF1A6C)` |
| 20 | `apps/mobile/lib/screens/agency_management/agency_management_screen.dart` | `agency_management_screen` | `#FF1A6C` | 883 | Flutter | `icon: const Icon(Icons.cancel_rounded, color: Color(0xFFFF1A6C)),` |
| 21 | `apps/mobile/lib/screens/daily_tasks/daily_host_tasks_screen.dart` | `daily_host_tasks_screen` | `#FF1A6C` | 254 | Flutter | `icon: const Icon(Icons.refresh, color: Color(0xFFFF1A6C)),` |
| 22 | `apps/mobile/lib/screens/daily_tasks/daily_host_tasks_screen.dart` | `daily_host_tasks_screen` | `#FF1A6C` | 260 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 23 | `apps/mobile/lib/screens/daily_tasks/daily_host_tasks_screen.dart` | `daily_host_tasks_screen` | `#FF1A6C` | 334 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 24 | `apps/mobile/lib/screens/daily_tasks/daily_host_tasks_screen.dart` | `daily_host_tasks_screen` | `#FF1A6C` | 365 | Flutter | `const AlwaysStoppedAnimation(Color(0xFFFF1A6C)),` |
| 25 | `apps/mobile/lib/screens/daily_tasks/daily_host_tasks_screen.dart` | `daily_host_tasks_screen` | `#FF1A6C` | 376 | Flutter | `child: CircularProgressIndicator(color: Color(0xFFFF1A6C)),` |
| 26 | `apps/mobile/lib/screens/discovery/explore_home_screen.dart` | `explore_home_screen` | `#FF1768` | 970 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFFFF5252)],` |
| 27 | `apps/mobile/lib/screens/discovery/explore_home_screen.dart` | `explore_home_screen` | `#FF1768` | 1180 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFF8B5CF6)],` |
| 28 | `apps/mobile/lib/screens/discovery/explore_home_screen.dart` | `explore_home_screen` | `#FF1768` | 1297 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFFFF5252)],` |
| 29 | `apps/mobile/lib/screens/discovery/explore_home_screen.dart` | `explore_home_screen` | `#FF1768` | 1303 | Flutter | `color: const Color(0xFFFF1768).withOpacity(0.45),` |
| 30 | `apps/mobile/lib/screens/discovery/room_card.dart` | `room_card` | `#FF1768` | 101 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFFFF5252)],` |
| 31 | `apps/mobile/lib/screens/earning_identity/earning_identity_screen.dart` | `earning_identity_screen` | `#FF1A6C` | 146 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 32 | `apps/mobile/lib/screens/earning_identity/earning_identity_screen.dart` | `earning_identity_screen` | `#FF1A6C` | 176 | Flutter | `SnackBar(content: Text(err), backgroundColor: const Color(0xFFFF1A6C))` |
| 33 | `apps/mobile/lib/screens/earning_identity/earning_identity_screen.dart` | `earning_identity_screen` | `#FF1A6C` | 216 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 34 | `apps/mobile/lib/screens/earning_identity/earning_identity_screen.dart` | `earning_identity_screen` | `#FF1A6C` | 242 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 35 | `apps/mobile/lib/screens/earning_identity/earning_identity_screen.dart` | `earning_identity_screen` | `#FF1A6C` | 252 | Flutter | `child: CircularProgressIndicator(color: Color(0xFFFF1A6C)),` |
| 36 | `apps/mobile/lib/screens/earning_identity/earning_identity_screen.dart` | `earning_identity_screen` | `#FF1A6C` | 293 | Flutter | `statusColor = const Color(0xFFFF1A6C);` |
| 37 | `apps/mobile/lib/screens/earning_identity/earning_identity_screen.dart` | `earning_identity_screen` | `#FF1A6C` | 421 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 38 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 122 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 39 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 152 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 40 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 199 | Flutter | `color: active ? const Color(0xFFFF1A6C) : const Color(0xFF1C0D36),` |
| 41 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 202 | Flutter | `color: active ? const Color(0xFFFF1A6C) : const Color(0x33A855F7),` |
| 42 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 223 | Flutter | `child: CircularProgressIndicator(color: Color(0xFFFF1A6C)),` |
| 43 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 234 | Flutter | `const Icon(Icons.error_outline_rounded, color: Color(0xFFFF1A6C), size` |
| 44 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 244 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 45 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 302 | Flutter | `selectedColor: const Color(0xFFFF1A6C),` |
| 46 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 357 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 47 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 430 | Flutter | `child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFFFF1A` |
| 48 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 535 | Flutter | `border: const Border(top: BorderSide(color: Color(0xFFFF1A6C), width: ` |
| 49 | `apps/mobile/lib/screens/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 552 | Flutter | `color: isPart ? const Color(0xFFFF1A6C) : const Color(0xFF2E174A),` |
| 50 | `apps/mobile/lib/screens/fan_club/fan_club_screen.dart` | `fan_club_screen` | `#FF1A6C` | 344 | Flutter | `colors: [Color(0xFFFF1A6C), Color(0xFFFF8C00)],` |
| 51 | `apps/mobile/lib/screens/fan_club/fan_club_screen.dart` | `fan_club_screen` | `#FF1A6C` | 349 | Flutter | `color: const Color(0xFFFF1A6C).withOpacity(0.3),` |
| 52 | `apps/mobile/lib/screens/fan_club/fan_club_screen.dart` | `fan_club_screen` | `#FF1A6C` | 381 | Flutter | `: const Color(0xFFFF1A6C),` |
| 53 | `apps/mobile/lib/screens/fan_club/fan_club_screen.dart` | `fan_club_screen` | `#FF1A6C` | 525 | Flutter | `colors: [Color(0xFFFF1A6C), Color(0xFFFF8C00)],` |
| 54 | `apps/mobile/lib/screens/gifts/gift_catalogue_screen.dart` | `gift_catalogue_screen` | `#FF1768` | 42 | Flutter | `static const Color _pink = Color(0xFFFF1768);` |
| 55 | `apps/mobile/lib/screens/gifts/widgets/gift_animation_banner.dart` | `gift_animation_banner` | `#FF1768` | 87 | Flutter | `const accentPink = Color(0xFFFF1768);` |
| 56 | `apps/mobile/lib/screens/gifts/widgets/gift_animation_banner.dart` | `gift_animation_banner` | `#FF1768` | 247 | Flutter | `return const Icon(Icons.favorite, color: Color(0xFFFF1768), size: 24);` |
| 57 | `apps/mobile/lib/screens/gifts/widgets/universal_gift_panel.dart` | `universal_gift_panel` | `#FF1768` | 140 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 58 | `apps/mobile/lib/screens/gifts/widgets/universal_gift_panel.dart` | `universal_gift_panel` | `#FF1768` | 266 | Flutter | `backgroundColor: const Color(0xFFFF1768).withOpacity(0.2),` |
| 59 | `apps/mobile/lib/screens/gifts/widgets/universal_gift_panel.dart` | `universal_gift_panel` | `#FF1768` | 273 | Flutter | `style: const TextStyle(fontSize: 10, color: Color(0xFFFF1768)),` |
| 60 | `apps/mobile/lib/screens/gifts/widgets/universal_gift_panel.dart` | `universal_gift_panel` | `#FF1768` | 383 | Flutter | `? const Color(0xFFFF1768)` |
| 61 | `apps/mobile/lib/screens/gifts/widgets/universal_gift_panel.dart` | `universal_gift_panel` | `#FF1768` | 387 | Flutter | `color: isSelected ? const Color(0xFFFF1768) : Colors.white12,` |
| 62 | `apps/mobile/lib/screens/gifts/widgets/universal_gift_panel.dart` | `universal_gift_panel` | `#FF1768` | 411 | Flutter | `child: CircularProgressIndicator(color: Color(0xFFFF1768)),` |
| 63 | `apps/mobile/lib/screens/gifts/widgets/universal_gift_panel.dart` | `universal_gift_panel` | `#FF1768` | 571 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 64 | `apps/mobile/lib/screens/gifts/widgets/universal_gift_panel.dart` | `universal_gift_panel` | `#FF1768` | 616 | Flutter | `return const Icon(Icons.favorite, color: Color(0xFFFF1768), size: 34);` |
| 65 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 174 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 66 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 191 | Flutter | `? const Color(0xFFFF1A6C)` |
| 67 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 218 | Flutter | `? const Color(0xFFFF1A6C)` |
| 68 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 446 | Flutter | `color: const Color(0xFFFF1A6C).withOpacity(0.2),` |
| 69 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 452 | Flutter | `color: Color(0xFFFF1A6C),` |
| 70 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 498 | Flutter | `color: active ? const Color(0xFFFF1A6C) : const Color(0xFF1C0D36),` |
| 71 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 501 | Flutter | `color: active ? const Color(0xFFFF1A6C) : const Color(0x33A855F7),` |
| 72 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 522 | Flutter | `child: CircularProgressIndicator(color: Color(0xFFFF1A6C)),` |
| 73 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 534 | Flutter | `color: Color(0xFFFF1A6C), size: 48),` |
| 74 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 544 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 75 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 680 | Flutter | `color: const Color(0xFFFF1A6C).withOpacity(0.2),` |
| 76 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 853 | Flutter | `top: BorderSide(color: Color(0xFFFF1A6C), width: 1.5),` |
| 77 | `apps/mobile/lib/screens/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 872 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 78 | `apps/mobile/lib/screens/invites/invites_screen.dart` | `invites_screen` | `#FF1A6C` | 212 | Flutter | `selectedBackgroundColor: const Color(0xFFFF1A6C),` |
| 79 | `apps/mobile/lib/screens/invites/invites_screen.dart` | `invites_screen` | `#FF1A6C` | 377 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 80 | `apps/mobile/lib/screens/invites/invites_screen.dart` | `invites_screen` | `#FF1A6C` | 430 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 81 | `apps/mobile/lib/screens/live/cover_upload_screen.dart` | `cover_upload_screen` | `#FF1768` | 387 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFFFF5252)],` |
| 82 | `apps/mobile/lib/screens/live/face_verification_screen.dart` | `face_verification_screen` | `#FF1768` | 362 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFFFF5252)],` |
| 83 | `apps/mobile/lib/screens/live/go_live_gate_screen.dart` | `go_live_gate_screen` | `#FF1768` | 118 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFFFF5252)],` |
| 84 | `apps/mobile/lib/screens/live/go_live_gate_screen.dart` | `go_live_gate_screen` | `#FF1768` | 383 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFFFF5252)],` |
| 85 | `apps/mobile/lib/screens/live/viewer_room_screen.dart` | `viewer_room_screen` | `#FF1768` | 1099 | Flutter | `colors: [Color(0xFF2B0A42), Color(0xFFFF1768)],` |
| 86 | `apps/mobile/lib/screens/live/viewer_room_screen.dart` | `viewer_room_screen` | `#FF1768` | 1342 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFF00E5FF)],` |
| 87 | `apps/mobile/lib/screens/live/viewer_room_screen.dart` | `viewer_room_screen` | `#FF1768` | 1778 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFFFF5252)],` |
| 88 | `apps/mobile/lib/screens/live/viewer_room_screen.dart` | `viewer_room_screen` | `#FF1768` | 1867 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 89 | `apps/mobile/lib/screens/live/viewer_room_screen.dart` | `viewer_room_screen` | `#FF1768` | 1878 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 90 | `apps/mobile/lib/screens/live/viewer_room_screen.dart` | `viewer_room_screen` | `#FF1768` | 1899 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 91 | `apps/mobile/lib/screens/live/watch_history_screen.dart` | `watch_history_screen` | `#FF1A6C` | 309 | Flutter | `? const Color(0xFFFF1A6C)` |
| 92 | `apps/mobile/lib/screens/messages/chat_thread_screen.dart` | `chat_thread_screen` | `#FF1A6C` | 309 | Flutter | `icon: const Icon(Icons.videocam_rounded, color: Color(0xFFFF1A6C)),` |
| 93 | `apps/mobile/lib/screens/messages/message_inbox_screen.dart` | `message_inbox_screen` | `#FF1A6C` | 480 | Flutter | `color: const Color(0xFFFF1A6C).withOpacity(0.18),` |
| 94 | `apps/mobile/lib/screens/messages/message_inbox_screen.dart` | `message_inbox_screen` | `#FF1A6C` | 485 | Flutter | `color: Color(0xFFFF1A6C),` |
| 95 | `apps/mobile/lib/screens/new_host_pack/new_host_pack_screen.dart` | `new_host_pack_screen` | `#FF1A6C` | 137 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 96 | `apps/mobile/lib/screens/new_host_pack/new_host_pack_screen.dart` | `new_host_pack_screen` | `#FF1A6C` | 147 | Flutter | `child: CircularProgressIndicator(color: Color(0xFFFF1A6C)),` |
| 97 | `apps/mobile/lib/screens/new_host_pack/new_host_pack_screen.dart` | `new_host_pack_screen` | `#FF1A6C` | 257 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 98 | `apps/mobile/lib/screens/new_host_pack/new_host_pack_screen.dart` | `new_host_pack_screen` | `#FF1A6C` | 270 | Flutter | `: const Color(0xFFFF1A6C),` |
| 99 | `apps/mobile/lib/screens/new_host_pack/new_host_pack_screen.dart` | `new_host_pack_screen` | `#FF1A6C` | 340 | Flutter | `valueColor: const AlwaysStoppedAnimation(Color(0xFFFF1A6C)),` |
| 100 | `apps/mobile/lib/screens/notices/system_notices_screen.dart` | `system_notices_screen` | `#FF1A6C` | 48 | Flutter | `static const _neonPink = Color(0xFFFF1A6C);` |
| 101 | `apps/mobile/lib/screens/notices/system_notices_screen.dart` | `system_notices_screen` | `#FF1A6C` | 406 | Flutter | `color: notice.isImportant ? const Color(0xFFFBBF24).withOpacity(0.2) :` |
| 102 | `apps/mobile/lib/screens/notices/system_notices_screen.dart` | `system_notices_screen` | `#FF1A6C` | 412 | Flutter | `color: notice.isImportant ? const Color(0xFFFBBF24) : const Color(0xFF` |
| 103 | `apps/mobile/lib/screens/notifications/notifications_screen.dart` | `notifications_screen` | `#FF1A6C` | 19 | Flutter | `static const _neonPink = Color(0xFFFF1A6C);` |
| 104 | `apps/mobile/lib/screens/pk/pk_4host_battle_screen.dart` | `pk_4host_battle_screen` | `#FF1768` | 229 | Flutter | `const Color(0xFFFF1768),` |
| 105 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 15 | Flutter | `/// - Exact 1v1 two-host split-screen layout (Pink #FF1768 vs Cyan #00` |
| 106 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 155 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 107 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 224 | Flutter | `: [const Color(0xFFFF1768), const Color(0xFFB00020)],` |
| 108 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 273 | Flutter | `color: Color(0xFFFF1768),` |
| 109 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 403 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 110 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 464 | Flutter | `accentColor: const Color(0xFFFF1768),` |
| 111 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 541 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFF00E5FF)],` |
| 112 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 546 | Flutter | `color: const Color(0xFFFF1768).withOpacity(0.6),` |
| 113 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 585 | Flutter | `color: const Color(0xFFFF1768).withOpacity(0.2),` |
| 114 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 587 | Flutter | `border: Border.all(color: const Color(0xFFFF1768), width: 0.8),` |
| 115 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 592 | Flutter | `color: Color(0xFFFF1768),` |
| 116 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 654 | Flutter | `? (timerStatus == 'warning_10s' ? const Color(0xFFFF1768) : const Colo` |
| 117 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 701 | Flutter | `color: const Color(0xFFFF1768),` |
| 118 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 763 | Flutter | `color: _isMicMuted ? const Color(0xFFFF1768) : const Color(0xFF00E5FF)` |
| 119 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 771 | Flutter | `color: _isCameraMuted ? const Color(0xFFFF1768) : const Color(0xFF00E5` |
| 120 | `apps/mobile/lib/screens/pk/pk_battle_screen.dart` | `pk_battle_screen` | `#FF1768` | 802 | Flutter | `color: const Color(0xFFFF1768),` |
| 121 | `apps/mobile/lib/screens/pk/pk_battle_type_screen.dart` | `pk_battle_type_screen` | `#FF1768` | 94 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFF00E5FF)],` |
| 122 | `apps/mobile/lib/screens/pk/pk_invite_screen.dart` | `pk_invite_screen` | `#FF1768` | 372 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFF00E5FF)],` |
| 123 | `apps/mobile/lib/screens/pk/pk_score_screen.dart` | `pk_score_screen` | `#FF1768` | 241 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFFFF5252)],` |
| 124 | `apps/mobile/lib/screens/pk/pk_score_screen.dart` | `pk_score_screen` | `#FF1768` | 292 | Flutter | `colors: [Color(0xFFFF1768), Color(0xFF00E5FF)],` |
| 125 | `apps/mobile/lib/screens/pk/widgets/pk_gift_animation_overlay.dart` | `pk_gift_animation_overlay` | `#FF1768` | 93 | Flutter | `final accentColor = isHostA ? const Color(0xFFFF1768) : const Color(0x` |
| 126 | `apps/mobile/lib/screens/pk/widgets/pk_gift_animation_overlay.dart` | `pk_gift_animation_overlay` | `#FF1768` | 235 | Flutter | `return const Icon(Icons.favorite, color: Color(0xFFFF1768), size: 24);` |
| 127 | `apps/mobile/lib/screens/pk/widgets/pk_gift_sheet_dialog.dart` | `pk_gift_sheet_dialog` | `#FF1768` | 164 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 128 | `apps/mobile/lib/screens/pk/widgets/pk_gift_sheet_dialog.dart` | `pk_gift_sheet_dialog` | `#FF1768` | 205 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 129 | `apps/mobile/lib/screens/pk/widgets/pk_gift_sheet_dialog.dart` | `pk_gift_sheet_dialog` | `#FF1768` | 248 | Flutter | `accentColor: const Color(0xFFFF1768),` |
| 130 | `apps/mobile/lib/screens/pk/widgets/pk_gift_sheet_dialog.dart` | `pk_gift_sheet_dialog` | `#FF1768` | 441 | Flutter | `? const Color(0xFFFF1768)` |
| 131 | `apps/mobile/lib/screens/pk/widgets/pk_gift_sheet_dialog.dart` | `pk_gift_sheet_dialog` | `#FF1768` | 537 | Flutter | `return const Icon(Icons.favorite, color: Color(0xFFFF1768), size: 36);` |
| 132 | `apps/mobile/lib/screens/profile/me_screen.dart` | `me_screen` | `#FF1768` | 2816 | Flutter | `'color': const Color(0xFFFF1768),` |
| 133 | `apps/mobile/lib/screens/profile/me_screen.dart` | `me_screen` | `#FF1A6C` | 3285 | Flutter | `iconColor: const Color(0xFFFF1A6C),` |
| 134 | `apps/mobile/lib/screens/profile/settings_screen.dart` | `settings_screen` | `#FF1A6C` | 530 | Flutter | `color: Color(0xFFFF1A6C), size: 22),` |
| 135 | `apps/mobile/lib/screens/profile/settings_screen.dart` | `settings_screen` | `#FF1A6C` | 672 | Flutter | `color: Color(0xFFFF1A6C), size: 20),` |
| 136 | `apps/mobile/lib/screens/square/comments_reports_screen.dart` | `comments_reports_screen` | `#FF1A6C` | 127 | Flutter | `activeColor: const Color(0xFFFF1A6C),` |
| 137 | `apps/mobile/lib/screens/square/comments_reports_screen.dart` | `comments_reports_screen` | `#FF1A6C` | 144 | Flutter | `backgroundColor: const Color(0xFFFF1A6C)),` |
| 138 | `apps/mobile/lib/screens/square/comments_reports_screen.dart` | `comments_reports_screen` | `#FF1A6C` | 208 | Flutter | `color: Color(0xFFFF1A6C),` |
| 139 | `apps/mobile/lib/screens/square/comments_reports_screen.dart` | `comments_reports_screen` | `#FF1A6C` | 326 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 140 | `apps/mobile/lib/screens/square/square_posts_screen.dart` | `square_posts_screen` | `#FF1A6C` | 77 | Flutter | `static const _neonPink = Color(0xFFFF1A6C);` |
| 141 | `apps/mobile/lib/screens/task_level/task_level_screen.dart` | `task_level_screen` | `#FF1A6C` | 93 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 142 | `apps/mobile/lib/screens/task_level/task_level_screen.dart` | `task_level_screen` | `#FF1A6C` | 103 | Flutter | `child: CircularProgressIndicator(color: Color(0xFFFF1A6C)),` |
| 143 | `apps/mobile/lib/screens/task_level/task_level_screen.dart` | `task_level_screen` | `#FF1A6C` | 167 | Flutter | `color: const Color(0xFFFF1A6C).withOpacity(0.12),` |
| 144 | `apps/mobile/lib/screens/task_level/task_level_screen.dart` | `task_level_screen` | `#FF1A6C` | 238 | Flutter | `valueColor: const AlwaysStoppedAnimation(Color(0xFFFF1A6C)),` |
| 145 | `apps/mobile/lib/screens/task_level/task_level_screen.dart` | `task_level_screen` | `#FF1A6C` | 335 | Flutter | `? const Color(0xFFFF1A6C)` |
| 146 | `apps/mobile/lib/screens/task_level/task_level_screen.dart` | `task_level_screen` | `#FF1A6C` | 386 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 147 | `apps/mobile/lib/screens/video_call/active_video_call_screen.dart` | `active_video_call_screen` | `#FF1A6C` | 302 | Flutter | `: const Color(0xFFFF1A6C)),` |
| 148 | `apps/mobile/lib/screens/video_call/active_video_call_screen.dart` | `active_video_call_screen` | `#FF1A6C` | 349 | Flutter | `color: const Color(0xFFFF1A6C).withOpacity(0.9),` |
| 149 | `apps/mobile/lib/screens/video_call/active_video_call_screen.dart` | `active_video_call_screen` | `#FF1A6C` | 402 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 150 | `apps/mobile/lib/screens/video_call/active_video_call_screen.dart` | `active_video_call_screen` | `#FF1A6C` | 424 | Flutter | `color: isActive ? Colors.black54 : const Color(0xFFFF1A6C).withOpacity` |
| 151 | `apps/mobile/lib/screens/video_call/call_end_summary_dialog.dart` | `call_end_summary_dialog` | `#FF1A6C` | 130 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 152 | `apps/mobile/lib/screens/video_call/call_request_screen.dart` | `call_request_screen` | `#FF1A6C` | 84 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 153 | `apps/mobile/lib/screens/video_call/call_request_screen.dart` | `call_request_screen` | `#FF1A6C` | 162 | Flutter | `border: Border.all(color: const Color(0xFFFF1A6C).withOpacity(0.4)),` |
| 154 | `apps/mobile/lib/screens/video_call/call_request_screen.dart` | `call_request_screen` | `#FF1A6C` | 195 | Flutter | `color: const Color(0xFFFF1A6C).withOpacity(0.5 - (_pulseController.val` |
| 155 | `apps/mobile/lib/screens/video_call/call_request_screen.dart` | `call_request_screen` | `#FF1A6C` | 236 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 156 | `apps/mobile/lib/screens/video_call/incoming_call_screen.dart` | `incoming_call_screen` | `#FF1A6C` | 95 | Flutter | `backgroundColor: Color(0xFFFF1A6C),` |
| 157 | `apps/mobile/lib/screens/video_call/incoming_call_screen.dart` | `incoming_call_screen` | `#FF1A6C` | 210 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 158 | `apps/mobile/lib/screens/video_call/video_call_disabled_screen.dart` | `video_call_disabled_screen` | `#FF1A6C` | 34 | Flutter | `border: Border.all(color: const Color(0xFFFF1A6C).withOpacity(0.35)),` |
| 159 | `apps/mobile/lib/screens/video_call/video_call_history_screen.dart` | `video_call_history_screen` | `#FF1A6C` | 96 | Flutter | `child: CircularProgressIndicator(color: Color(0xFFFF1A6C)),` |
| 160 | `apps/mobile/lib/screens/video_call/video_call_history_screen.dart` | `video_call_history_screen` | `#FF1A6C` | 117 | Flutter | `style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFFF1A6` |
| 161 | `apps/mobile/lib/screens/video_call/video_call_history_screen.dart` | `video_call_history_screen` | `#FF1A6C` | 158 | Flutter | `color: const Color(0xFFFF1A6C),` |
| 162 | `apps/mobile/lib/screens/video_call/video_call_rate_card_sheet.dart` | `video_call_rate_card_sheet` | `#FF1A6C` | 91 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 163 | `apps/mobile/lib/screens/video_call/video_call_rate_card_sheet.dart` | `video_call_rate_card_sheet` | `#FF1A6C` | 163 | Flutter | `child: CircularProgressIndicator(color: Color(0xFFFF1A6C)),` |
| 164 | `apps/mobile/lib/screens/video_call/video_call_rate_card_sheet.dart` | `video_call_rate_card_sheet` | `#FF1A6C` | 255 | Flutter | `backgroundColor: hasEnoughCoins ? const Color(0xFFFF1A6C) : Colors.whi` |
| 165 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 284 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 166 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 292 | Web | `className="min-h-screen bg-[#07040E] text-white flex flex-col justify-` |
| 167 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 295 | Web | `<div className="fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1` |
| 168 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 317 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 169 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 328 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 170 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 341 | Web | `<div className="absolute top-0 left-10 right-10 h-[2px] bg-gradient-to` |
| 171 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 372 | Web | `<div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-[3px] bg-grad` |
| 172 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 401 | Web | `className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#1F143D]` |
| 173 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 453 | Web | `: 'border-white/10 focus:border-[#FF1A6C]'` |
| 174 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 501 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-2xl px-4` |
| 175 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 503 | Web | `<div className="absolute right-3.5 top-3 pointer-events-none p-1.5 rou` |
| 176 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 521 | Web | `? 'bg-gradient-to-r from-[#FF1A6C]/80 via-[#9333EA]/80 to-[#FF1A6C]/80` |
| 177 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 539 | Web | `? 'bg-gradient-to-r from-[#FF1A6C]/80 via-[#9333EA]/80 to-[#FF1A6C]/80` |
| 178 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 557 | Web | `? 'bg-gradient-to-r from-[#FF1A6C]/80 via-[#9333EA]/80 to-[#FF1A6C]/80` |
| 179 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 593 | Web | `className="w-full mt-2 py-4 px-6 rounded-full font-bold text-sm tracki` |
| 180 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 644 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-xl pl-10` |
| 181 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 660 | Web | `? 'bg-[#FF1A6C]/20 border border-[#FF1A6C]/50 text-white font-bold'` |
| 182 | `apps/web/app/complete-profile/page.tsx` | `page` | `#FF1A6C` | 689 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 183 | `apps/web/app/design-system/page.tsx` | `page` | `#FF1A6C` | 74 | Web | `{ name: 'Popo Pink (Primary)', hex: '#FF1A6C', desc: 'Main branding, C` |
| 184 | `apps/web/app/design-system/page.tsx` | `page` | `#FF1A6C` | 154 | Web | `Popo Live is built on a high-contrast dark obsidian foundation accente` |
| 185 | `apps/web/app/design-system/page.tsx` | `page` | `#FF1A6C` | 160 | Web | `<span className="text-sm font-bold text-popo-pink">#FF1A6C (Neon Pink)` |
| 186 | `apps/web/app/following/page.tsx` | `page` | `#FF1A6C` | 16 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 187 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 75 | Web | `className="min-h-screen bg-[#07040E] text-white flex flex-col justify-` |
| 188 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 78 | Web | `<div className="fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1` |
| 189 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 99 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 190 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 110 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 191 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 122 | Web | `<div className="absolute top-0 left-10 right-10 h-[2px] bg-gradient-to` |
| 192 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 126 | Web | `<div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]` |
| 193 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 127 | Web | `<div className="w-full h-full bg-[#0E091E] rounded-[14px] flex items-c` |
| 194 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 173 | Web | `className="py-2 px-3 rounded-lg bg-gradient-to-r from-[#FF1A6C] to-[#E` |
| 195 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 218 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white font-bold'` |
| 196 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 233 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white font-bold'` |
| 197 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 254 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-xl pl-10` |
| 198 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 271 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-xl pl-10` |
| 199 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 280 | Web | `className="w-full mt-2 py-3.5 px-6 rounded-full font-bold text-sm trac` |
| 200 | `apps/web/app/forgot-password/page.tsx` | `page` | `#FF1A6C` | 299 | Web | `className="text-[#FF1A6C] font-bold hover:underline"` |
| 201 | `apps/web/app/inbox/page.tsx` | `page` | `#FF1A6C` | 16 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 202 | `apps/web/app/live/page.tsx` | `page` | `#FF1A6C` | 23 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 203 | `apps/web/app/live/[tab]/page.tsx` | `page` | `#FF1A6C` | 38 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 204 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 342 | Web | `className="min-h-screen bg-[#07040E] text-white flex flex-col justify-` |
| 205 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 345 | Web | `<div className="fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1` |
| 206 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 367 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 207 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 378 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 208 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 391 | Web | `<div className="absolute top-0 left-10 right-10 h-[2px] bg-gradient-to` |
| 209 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 412 | Web | `<div className="absolute inset-0 bg-[#FF1A6C] blur-md opacity-60 round` |
| 210 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 414 | Web | `className="relative w-12 h-12 text-[#FF1A6C]"` |
| 211 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 577 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-xl pl-10` |
| 212 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 594 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-xl pl-10` |
| 213 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 612 | Web | `className="w-4 h-4 rounded border-white/20 bg-black/40 text-[#FF1A6C] ` |
| 214 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 628 | Web | `className="w-full mt-2 py-3.5 px-6 rounded-full font-bold text-sm trac` |
| 215 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 657 | Web | `className="w-32 bg-[#18102E] text-white text-xs rounded-xl px-2.5 py-2` |
| 216 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 671 | Web | `className="flex-1 bg-[#18102E] border border-white/10 rounded-xl px-3.` |
| 217 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 685 | Web | `className="w-full mt-2 py-3.5 px-6 rounded-full font-bold text-sm text` |
| 218 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 714 | Web | `className="w-10 h-12 text-center text-lg font-bold font-mono bg-[#1810` |
| 219 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 741 | Web | `className="w-full mt-2 py-3.5 px-6 rounded-full font-bold text-sm text` |
| 220 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 774 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-xl pl-10` |
| 221 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 788 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-xl px-3.` |
| 222 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 805 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-xl pl-10` |
| 223 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 835 | Web | `className="w-full mt-2 py-3.5 px-6 rounded-full font-bold text-sm trac` |
| 224 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 860 | Web | `className="text-[#FF1A6C] font-bold hover:underline"` |
| 225 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 874 | Web | `className="text-[#FF1A6C] font-bold hover:underline"` |
| 226 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 931 | Web | `className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#FF1A6` |
| 227 | `apps/web/app/login/page.tsx` | `page` | `#FF1A6C` | 947 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 228 | `apps/web/app/party/page.tsx` | `page` | `#FF1A6C` | 16 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 229 | `apps/web/app/profile/page.tsx` | `page` | `#FF1A6C` | 16 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 230 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 89 | Web | `className="min-h-screen bg-[#07040E] text-white flex flex-col justify-` |
| 231 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 92 | Web | `<div className="fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1` |
| 232 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 113 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 233 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 124 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 234 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 136 | Web | `<div className="absolute top-0 left-10 right-10 h-[2px] bg-gradient-to` |
| 235 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 140 | Web | `<div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]` |
| 236 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 141 | Web | `<div className="w-full h-full bg-[#0E091E] rounded-[14px] flex items-c` |
| 237 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 196 | Web | `className="w-full py-3.5 px-6 rounded-full font-bold text-sm tracking-` |
| 238 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 220 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-xl pl-10` |
| 239 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 245 | Web | `className="w-full bg-[#18102E] border border-white/10 rounded-xl pl-10` |
| 240 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 260 | Web | `className="w-full mt-2 py-3.5 px-6 rounded-full font-bold text-sm trac` |
| 241 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 279 | Web | `<Link href="/login" className="text-[#FF1A6C] font-bold hover:underlin` |
| 242 | `apps/web/app/reset-password/page.tsx` | `page` | `#FF1A6C` | 299 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 243 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 157 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 244 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 168 | Web | `className="min-h-screen bg-[#07040E] text-white flex flex-col justify-` |
| 245 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 171 | Web | `<div className="fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1` |
| 246 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 193 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 247 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 204 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 248 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 217 | Web | `<div className="absolute top-0 left-10 right-10 h-[2px] bg-gradient-to` |
| 249 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 231 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-md'` |
| 250 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 242 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-md'` |
| 251 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 284 | Web | `<div className="relative w-20 h-20 rounded-full bg-gradient-to-tr from` |
| 252 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 321 | Web | `: 'bg-white/10 hover:bg-[#FF1A6C] border-white/15 text-white shadow-md` |
| 253 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 351 | Web | `className="w-full py-4 px-6 rounded-full font-bold text-sm tracking-wi` |
| 254 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 362 | Web | `<ShieldCheck className="w-4 h-4 text-[#FF1A6C]" />` |
| 255 | `apps/web/app/user-id/page.tsx` | `page` | `#FF1A6C` | 500 | Web | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C]" />` |
| 256 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 87 | Web | `<div className="p-[2px] rounded-full bg-gradient-to-tr from-[#9333EA] ` |
| 257 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 115 | Web | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border bor` |
| 258 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 226 | Web | `comment.isLiked ? 'text-[#FF1A6C]' : 'text-purple-200/70 hover:text-wh` |
| 259 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 229 | Web | `<Heart className={`w-3.5 h-3.5 ${comment.isLiked ? 'fill-[#FF1A6C]' : ` |
| 260 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 306 | Web | `className="mt-3 pl-3 ml-1 sm:ml-2 border-l-2 border-[#FF1A6C]/35 space` |
| 261 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 349 | Web | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 text-[9px]` |
| 262 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 363 | Web | `reply.isLiked ? 'text-[#FF1A6C]' : 'text-purple-200/60 hover:text-whit` |
| 263 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 366 | Web | `<Heart className={`w-3 h-3 ${reply.isLiked ? 'fill-[#FF1A6C]' : ''}`} ` |
| 264 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 67 | Web | `className="flex items-center justify-between gap-2 px-3 py-1.5 rounded` |
| 265 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 96 | Web | `className="w-8 h-8 rounded-xl bg-[#241145] hover:bg-[#FF1A6C]/25 borde` |
| 266 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 108 | Web | `className="w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0 border border-[` |
| 267 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 129 | Web | `validationError ? 'border-amber-400' : 'border-purple-400/25 focus:bor` |
| 268 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 155 | Web | `showEmojis ? 'text-[#FF4D8D] bg-[#FF1A6C]/15' : 'text-purple-200/65 ho` |
| 269 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 168 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] text-white shadow-glow` |
| 270 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 169 | Web | `: 'bg-[#251348] text-purple-200/75 border border-white/10 hover:border` |
| 271 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 253 | Web | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 272 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 280 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 273 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 359 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] border-transparent tex` |
| 274 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 392 | Web | `className="px-4 py-2 rounded-full bg-[#FF1A6C] text-white text-xs font` |
| 275 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 406 | Web | `<div className="w-10 h-10 rounded-full overflow-hidden border-2 border` |
| 276 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 514 | Web | `selectedPost.isLiked ? 'text-[#FF1A6C]' : 'text-purple-200/75 hover:te` |
| 277 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 517 | Web | `<Heart className={`w-4 h-4 ${selectedPost.isLiked ? 'fill-[#FF1A6C]' :` |
| 278 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 767 | Web | `className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 ` |
| 279 | `apps/web/components/comments/commentsLocalStore.ts` | `commentsLocalStore` | `#FF1A6C` | 12 | Web | `authorColor: 'from-[#FF1A6C] to-[#7928CA]',` |
| 280 | `apps/web/components/comments/ReportModal.tsx` | `ReportModal` | `#FF1A6C` | 217 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-white shadow-sm'` |
| 281 | `apps/web/components/comments/ReportModal.tsx` | `ReportModal` | `#FF1A6C` | 223 | Web | `active ? 'border-[#FF1A6C] bg-[#FF1A6C]' : 'border-purple-300/45'` |
| 282 | `apps/web/components/comments/ReportModal.tsx` | `ReportModal` | `#FF1A6C` | 264 | Web | `className="w-full rounded-2xl bg-[#0C041C] border border-purple-400/20` |
| 283 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 573 | Web | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 284 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 605 | Web | `className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounde` |
| 285 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 637 | Web | `className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full` |
| 286 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 662 | Web | `className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-` |
| 287 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 727 | Web | `className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-` |
| 288 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 770 | Web | `<div className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#FF1A6C` |
| 289 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 797 | Web | `className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-f` |
| 290 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 825 | Web | `? 'bg-gradient-to-r from-[#280F4F] to-[#1D0B3B] border-[#FF1A6C] shado` |
| 291 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 831 | Web | `active ? 'bg-[#FF1A6C] text-white' : 'bg-[#29134E] text-[#FF4D8D]'` |
| 292 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 878 | Web | `className="w-full bg-[#0C041C] text-white placeholder:text-purple-200/` |
| 293 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 890 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-white'` |
| 294 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 933 | Web | `className="w-8 h-8 rounded-xl bg-[#1A0D35] hover:bg-[#FF1A6C]/30 text-` |
| 295 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 979 | Web | `className="px-3 py-1 rounded-full bg-[#241047] border border-[#FF1A6C]` |
| 296 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 996 | Web | `? 'bg-gradient-to-br from-[#FF1A6C]/25 to-[#9333EA]/20 border-[#FF1A6C` |
| 297 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1045 | Web | `className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full b` |
| 298 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1056 | Web | `<div className="rounded-3xl bg-gradient-to-br from-[#230B45] to-[#1306` |
| 299 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1061 | Web | `<span className="px-2.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border bor` |
| 300 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1100 | Web | `className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] ` |
| 301 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1140 | Web | `<span className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF1A6C` |
| 302 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1157 | Web | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 round` |
| 303 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 98 | Web | `className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full b` |
| 304 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 145 | Web | `className="px-4 py-1.5 rounded-full bg-[#FF1A6C] text-white text-xs fo` |
| 305 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 189 | Web | `className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/80 hov` |
| 306 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 282 | Web | `className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full b` |
| 307 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 330 | Web | `className="px-4 py-1.5 rounded-full bg-[#FF1A6C] text-white text-xs fo` |
| 308 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 367 | Web | `<div className="px-3.5 py-1.5 rounded-full bg-[#FF1A6C] text-xs font-e` |
| 309 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 413 | Web | `className="w-full bg-[#0C041C] text-white placeholder:text-purple-200/` |
| 310 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 276 | Web | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF` |
| 311 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 304 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 312 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 322 | Web | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounde` |
| 313 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 428 | Web | `<div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-` |
| 314 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 530 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 315 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 610 | Web | `? 'bg-[#FF1A6C]/25 border border-[#FF1A6C]/50 text-[#FF9AC0]'` |
| 316 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 721 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-ambe` |
| 317 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 800 | Web | `? 'bg-[#FF1A6C]/20 text-[#FF85B3]'` |
| 318 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 817 | Web | `className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 r` |
| 319 | `apps/web/components/daily-tasks/DailyProgressSummary.tsx` | `DailyProgressSummary` | `#FF1A6C` | 37 | Web | `className="px-2.5 py-1 rounded-full bg-[#FF1A6C]/20 border border-[#FF` |
| 320 | `apps/web/components/daily-tasks/DailyProgressSummary.tsx` | `DailyProgressSummary` | `#FF1A6C` | 64 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#E` |
| 321 | `apps/web/components/daily-tasks/DailyProgressSummary.tsx` | `DailyProgressSummary` | `#FF1A6C` | 98 | Web | `className="rounded-2xl bg-[#130728] border border-[#FF1A6C]/25 p-3.5 s` |
| 322 | `apps/web/components/daily-tasks/TaskDetailView.tsx` | `TaskDetailView` | `#FF1A6C` | 143 | Web | `<span className="w-5 h-5 rounded-full bg-[#FF1A6C]/20 border border-[#` |
| 323 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 259 | Web | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF` |
| 324 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 288 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 325 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 306 | Web | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounde` |
| 326 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 357 | Web | `? 'bg-[#FF1A6C]/20 text-[#FF6BA3]'` |
| 327 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 413 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 328 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 435 | Web | `<div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-[3px] bg-grad` |
| 329 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 478 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-ambe` |
| 330 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 608 | Web | `className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#FF1` |
| 331 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 781 | Web | `className="mt-0.5 accent-[#FF1A6C]"` |
| 332 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 887 | Web | `<div className="w-full max-w-md rounded-3xl bg-[#15072E] border border` |
| 333 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 900 | Web | `className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF1A6C] to` |
| 334 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 912 | Web | `className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 ` |
| 335 | `apps/web/components/earning-identity/IdentityDocumentSection.tsx` | `IdentityDocumentSection` | `#FF1A6C` | 159 | Web | `<div className="w-11 h-11 rounded-2xl bg-[#FF1A6C]/15 border border-[#` |
| 336 | `apps/web/components/earning-identity/IdentityDocumentSection.tsx` | `IdentityDocumentSection` | `#FF1A6C` | 173 | Web | `className="px-4 py-2 rounded-full bg-[#FF1A6C] hover:brightness-110 te` |
| 337 | `apps/web/components/earning-identity/IdentityDocumentSection.tsx` | `IdentityDocumentSection` | `#FF1A6C` | 288 | Web | `? 'bg-[#280F50] border-[#FF1A6C] shadow-glow-pink'` |
| 338 | `apps/web/components/earning-identity/IdentityHelpSection.tsx` | `IdentityHelpSection` | `#FF1A6C` | 50 | Web | `<div className="w-8 h-8 rounded-xl bg-[#FF1A6C]/15 border border-[#FF1` |
| 339 | `apps/web/components/earning-identity/IdentityHelpSection.tsx` | `IdentityHelpSection` | `#FF1A6C` | 94 | Web | `<div className="rounded-2xl bg-gradient-to-r from-[#220B42] to-[#16072` |
| 340 | `apps/web/components/earning-identity/IdentityHelpSection.tsx` | `IdentityHelpSection` | `#FF1A6C` | 107 | Web | `className="inline-flex items-center justify-center gap-1.5 px-4 py-2 r` |
| 341 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 132 | Web | `className="bg-[#1B0B38] border-purple-400/25 focus:border-[#FF1A6C]"` |
| 342 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 150 | Web | `className="w-full bg-[#1B0B38] text-white text-sm rounded-xl pl-10 pr-` |
| 343 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 177 | Web | `className="bg-[#1B0B38] border-purple-400/25 focus:border-[#FF1A6C] [c` |
| 344 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 200 | Web | `className="w-full bg-[#1B0B38] text-white text-sm rounded-xl pl-10 pr-` |
| 345 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 239 | Web | `className="bg-[#1B0B38] border-purple-400/25 focus:border-[#FF1A6C]"` |
| 346 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 255 | Web | `className="bg-[#1B0B38] border-purple-400/25 focus:border-[#FF1A6C]"` |
| 347 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 271 | Web | `className="bg-[#1B0B38] border-purple-400/25 focus:border-[#FF1A6C]"` |
| 348 | `apps/web/components/earning-identity/VerificationProgressTracker.tsx` | `VerificationProgressTracker` | `#FF1A6C` | 91 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#E` |
| 349 | `apps/web/components/earning-identity/VerificationProgressTracker.tsx` | `VerificationProgressTracker` | `#FF1A6C` | 111 | Web | `? 'bg-[#260E4B] border-[#FF1A6C] shadow-glow-pink'` |
| 350 | `apps/web/components/earning-identity/VerificationProgressTracker.tsx` | `VerificationProgressTracker` | `#FF1A6C` | 122 | Web | `? 'bg-[#FF1A6C] text-white'` |
| 351 | `apps/web/components/earning-identity/VerificationStatusPanel.tsx` | `VerificationStatusPanel` | `#FF1A6C` | 96 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#E` |
| 352 | `apps/web/components/earning-identity/VerificationStatusPanel.tsx` | `VerificationStatusPanel` | `#FF1A6C` | 223 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] border-[#FF4D8D] text-` |
| 353 | `apps/web/components/event-leaderboard/EventDetailsView.tsx` | `EventDetailsView` | `#FF1A6C` | 156 | Web | `className="bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] shadow-glow-pi` |
| 354 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 232 | Web | `<span className="inline-flex items-center px-2 py-0.5 rounded-full bg-` |
| 355 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 273 | Web | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF` |
| 356 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 300 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 357 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 318 | Web | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounde` |
| 358 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 485 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 359 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 584 | Web | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white'` |
| 360 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 666 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 361 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 788 | Web | `<span className="hidden sm:inline-block px-1.5 py-0.5 rounded-full bg-` |
| 362 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 830 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#F` |
| 363 | `apps/web/components/event-leaderboard/FeaturedEventCard.tsx` | `FeaturedEventCard` | `#FF1A6C` | 23 | Web | `classes: 'bg-[#FF1A6C]/20 border-[#FF2E74]/50 text-pink-200',` |
| 364 | `apps/web/components/event-leaderboard/FeaturedEventCard.tsx` | `FeaturedEventCard` | `#FF1A6C` | 143 | Web | `className="bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] shadow-glow-pi` |
| 365 | `apps/web/components/event-leaderboard/MyEventRankingCard.tsx` | `MyEventRankingCard` | `#FF1A6C` | 56 | Web | `className="px-2.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#` |
| 366 | `apps/web/components/event-leaderboard/ParticipantDetailView.tsx` | `ParticipantDetailView` | `#FF1A6C` | 193 | Web | `className="bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] shadow-glow-pi` |
| 367 | `apps/web/components/fan-club/FanBadgePreviewModal.tsx` | `FanBadgePreviewModal` | `#FF1A6C` | 63 | Web | `<div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF1A6C` |
| 368 | `apps/web/components/fan-club/FanClubProfileView.tsx` | `FanClubProfileView` | `#FF1A6C` | 219 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] text-white shadow-glow` |
| 369 | `apps/web/components/fan-club/FanClubProfileView.tsx` | `FanClubProfileView` | `#FF1A6C` | 258 | Web | `className="w-full max-w-xs py-3 px-6 rounded-full bg-gradient-to-r fro` |
| 370 | `apps/web/components/fan-club/FanClubProfileView.tsx` | `FanClubProfileView` | `#FF1A6C` | 468 | Web | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 text-[9px]` |
| 371 | `apps/web/components/fan-club/FanClubProfileView.tsx` | `FanClubProfileView` | `#FF1A6C` | 542 | Web | `<span className="px-2 py-0.5 rounded-full bg-[#FF1A6C]/20 border borde` |
| 372 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 206 | Web | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 373 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 222 | Web | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white shadow-glow-pink'` |
| 374 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 332 | Web | `className="px-7 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to` |
| 375 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 379 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] border-transparent tex` |
| 376 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 446 | Web | `? 'bg-[#200D42] border-[#FF1A6C]/60 shadow-lg'` |
| 377 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 502 | Web | `: 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] text-white shadow-sm h` |
| 378 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 577 | Web | `className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rou` |
| 379 | `apps/web/components/homepage/HeroSection.tsx` | `HeroSection` | `#FF1A6C` | 124 | Web | `className="w-[360px] sm:w-[440px] h-[360px] sm:h-[440px] text-popo-pin` |
| 380 | `apps/web/components/homepage/HeroSection.tsx` | `HeroSection` | `#FF1A6C` | 137 | Web | `<stop stopColor="#FF1A6C" />` |
| 381 | `apps/web/components/host-rankings/HostRankingDetailView.tsx` | `HostRankingDetailView` | `#FF1A6C` | 193 | Web | `className="bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] hover:opacity-` |
| 382 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 183 | Web | `<span className="inline-flex items-center px-2 py-0.5 rounded-full bg-` |
| 383 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 223 | Web | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF` |
| 384 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 250 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 385 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 268 | Web | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounde` |
| 386 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 414 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 387 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 592 | Web | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/25 border bor` |
| 388 | `apps/web/components/host-rankings/MyRankingCard.tsx` | `MyRankingCard` | `#FF1A6C` | 55 | Web | `className="px-2.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#` |
| 389 | `apps/web/components/inbox/ChatsListPanel.tsx` | `ChatsListPanel` | `#FF1A6C` | 93 | Web | `? 'bg-gradient-to-r from-[#FF1A6C]/20 via-[#7928CA]/20 to-transparent ` |
| 390 | `apps/web/components/inbox/ChatsListPanel.tsx` | `ChatsListPanel` | `#FF1A6C` | 142 | Web | `className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#FF1A6C] text-whit` |
| 391 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 142 | Web | `<div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]` |
| 392 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 218 | Web | `? 'bg-[#FF1A6C] animate-pulse'` |
| 393 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 403 | Web | `? 'bg-gradient-to-br from-[#FF1A6C] via-[#E11D84] to-[#A21CAF] text-wh` |
| 394 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 468 | Web | `className="w-8 h-8 rounded-xl bg-[#25124B] hover:bg-[#FF1A6C]/30 text-` |
| 395 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 534 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 396 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 551 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 397 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 565 | Web | `className="flex-1 min-w-0 bg-[#0F0522] hover:bg-[#14072C] focus:bg-[#1` |
| 398 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 573 | Web | `className="px-4 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to` |
| 399 | `apps/web/components/inbox/ContactsTabPanel.tsx` | `ContactsTabPanel` | `#FF1A6C` | 67 | Web | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 400 | `apps/web/components/inbox/ContactsTabPanel.tsx` | `ContactsTabPanel` | `#FF1A6C` | 167 | Web | `className="px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs f` |
| 401 | `apps/web/components/inbox/InboxAvatar.tsx` | `InboxAvatar` | `#FF1A6C` | 14 | Web | `pink: 'from-[#FF1A6C] via-[#EC4899] to-[#D946EF]',` |
| 402 | `apps/web/components/inbox/InboxAvatar.tsx` | `InboxAvatar` | `#FF1A6C` | 16 | Web | `purple: 'from-[#9333EA] via-[#A855F7] to-[#FF1A6C]',` |
| 403 | `apps/web/components/inbox/InboxAvatar.tsx` | `InboxAvatar` | `#FF1A6C` | 81 | Web | `? 'bg-[#FF1A6C] animate-pulse'` |
| 404 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 362 | Web | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 405 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 395 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 406 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 413 | Web | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white shadow-glow-pink'` |
| 407 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 419 | Web | `<span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full` |
| 408 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 527 | Web | `<span className="px-2.5 py-1 rounded-full bg-[#FF1A6C]/20 border borde` |
| 409 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 557 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 410 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 565 | Web | `isActive ? 'bg-white text-[#FF1A6C]' : 'bg-[#FF1A6C] text-white'` |
| 411 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 578 | Web | `<div className="mt-3 px-3 py-1.5 rounded-full bg-[#FF1A6C]/15 border b` |
| 412 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 717 | Web | `className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[` |
| 413 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 725 | Web | `className="flex flex-col items-center gap-1 text-[#FF1A6C]"` |
| 414 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 745 | Web | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 round` |
| 415 | `apps/web/components/inbox/ProfilePreviewModal.tsx` | `ProfilePreviewModal` | `#FF1A6C` | 30 | Web | `pink: 'from-[#FF1A6C] via-[#EC4899] to-[#7928CA]',` |
| 416 | `apps/web/components/inbox/ProfilePreviewModal.tsx` | `ProfilePreviewModal` | `#FF1A6C` | 32 | Web | `purple: 'from-[#9333EA] via-[#A855F7] to-[#FF1A6C]',` |
| 417 | `apps/web/components/inbox/ProfilePreviewModal.tsx` | `ProfilePreviewModal` | `#FF1A6C` | 76 | Web | `? 'bg-[#FF1A6C] animate-pulse'` |
| 418 | `apps/web/components/inbox/ProfilePreviewModal.tsx` | `ProfilePreviewModal` | `#FF1A6C` | 93 | Web | `<span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[` |
| 419 | `apps/web/components/inbox/ProfilePreviewModal.tsx` | `ProfilePreviewModal` | `#FF1A6C` | 108 | Web | `<Users className="w-3 h-3 text-[#FF1A6C]" /> Followers` |
| 420 | `apps/web/components/inbox/ReportBlockModal.tsx` | `ReportBlockModal` | `#FF1A6C` | 99 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-white'` |
| 421 | `apps/web/components/inbox/ReportBlockModal.tsx` | `ReportBlockModal` | `#FF1A6C` | 113 | Web | `className="rounded border-white/20 accent-[#FF1A6C]"` |
| 422 | `apps/web/components/inbox/RequestsTabPanel.tsx` | `RequestsTabPanel` | `#FF1A6C` | 54 | Web | `className="relative rounded-2xl bg-[#180B33]/95 border border-purple-4` |
| 423 | `apps/web/components/inbox/RequestsTabPanel.tsx` | `RequestsTabPanel` | `#FF1A6C` | 137 | Web | `className="flex-1 min-w-[100px] py-1.5 px-3 rounded-full text-xs font-` |
| 424 | `apps/web/components/invites/InviteContactsPanel.tsx` | `InviteContactsPanel` | `#FF1A6C` | 137 | Web | `? 'bg-[#28124F] border-[#FF1A6C]/65 shadow-sm'` |
| 425 | `apps/web/components/invites/InviteContactsPanel.tsx` | `InviteContactsPanel` | `#FF1A6C` | 181 | Web | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white'` |
| 426 | `apps/web/components/invites/InviteDetailView.tsx` | `InviteDetailView` | `#FF1A6C` | 51 | Web | `<div className="w-14 h-14 rounded-2xl bg-[#FF1A6C]/20 border border-[#` |
| 427 | `apps/web/components/invites/InviteHistoryPanel.tsx` | `InviteHistoryPanel` | `#FF1A6C` | 200 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 428 | `apps/web/components/invites/InviteHistoryPanel.tsx` | `InviteHistoryPanel` | `#FF1A6C` | 239 | Web | `? 'bg-[#251049] border-[#FF1A6C]/65 shadow-glow-pink'` |
| 429 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 80 | Web | `accentClass: 'text-[#FF1A6C]',` |
| 430 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 234 | Web | `<div className="w-12 h-12 rounded-2xl mx-auto bg-[#FF1A6C]/15 border b` |
| 431 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 252 | Web | `className="px-7 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to` |
| 432 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 293 | Web | `: 'text-[#FF4D8D] hover:bg-[#FF1A6C]/15'` |
| 433 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 321 | Web | `className="px-3 py-1 rounded-full bg-[#FF1A6C]/20 hover:bg-[#FF1A6C] b` |
| 434 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 347 | Web | `<div className="w-11 h-11 rounded-full bg-[#26124A] group-hover:bg-[#3` |
| 435 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 406 | Web | `className="w-full rounded-2xl bg-[#0F0521] border border-[#FF1A6C]/45 ` |
| 436 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 443 | Web | `className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to` |
| 437 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 541 | Web | `className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-` |
| 438 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 188 | Web | `<div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF1A6C] to` |
| 439 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 194 | Web | `<span className="px-1.5 py-0.5 rounded-md bg-[#FF1A6C]/20 border borde` |
| 440 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 297 | Web | `<div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF1A6C]` |
| 441 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 324 | Web | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 442 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 339 | Web | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 443 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 354 | Web | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 444 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 445 | Web | `className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[` |
| 445 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 458 | Web | `className="flex flex-col items-center gap-0.5 text-[#FF1A6C]"` |
| 446 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 470 | Web | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 round` |
| 447 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 501 | Web | `<span className="w-2 h-2 rounded-full bg-[#FF1A6C] animate-pulse" />` |
| 448 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 524 | Web | `<div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr fro` |
| 449 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 546 | Web | `<div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-f` |
| 450 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 568 | Web | `<div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden rel` |
| 451 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 585 | Web | `: 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white hover:brigh` |
| 452 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 708 | Web | `<div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden` |
| 453 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 724 | Web | `className="w-1 rounded-full bg-gradient-to-t from-[#FF1A6C] to-pink-30` |
| 454 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 738 | Web | `<div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-gradi` |
| 455 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 802 | Web | `className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF1A6C] via-` |
| 456 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 822 | Web | `className="w-8 h-8 rounded-full bg-[#FF1A6C] disabled:bg-white/20 text` |
| 457 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 929 | Web | `className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#E` |
| 458 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 998 | Web | `? 'bg-[#FF1A6C] text-white shadow-sm'` |
| 459 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 1020 | Web | `? 'bg-gradient-to-b from-pink-600/30 to-purple-600/30 border-2 border-` |
| 460 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 1026 | Web | `<div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#F` |
| 461 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 1062 | Web | `? 'bg-[#FF1A6C] text-white'` |
| 462 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 1103 | Web | `className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to` |
| 463 | `apps/web/components/new-host-pack/LearningStepDetailView.tsx` | `LearningStepDetailView` | `#FF1A6C` | 124 | Web | `: 'bg-[#FF1A6C]/20 border-[#FF1A6C]/45 text-[#FF85B3]'` |
| 464 | `apps/web/components/new-host-pack/LearningStepDetailView.tsx` | `LearningStepDetailView` | `#FF1A6C` | 166 | Web | `<span className="w-5 h-5 rounded-full bg-[#FF1A6C]/20 border border-[#` |
| 465 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 181 | Web | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF` |
| 466 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 208 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 467 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 226 | Web | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounde` |
| 468 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 353 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 469 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 577 | Web | `? 'bg-[#FF1A6C]/20 text-[#FF85B3]'` |
| 470 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 594 | Web | `className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 r` |
| 471 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 75 | Web | `className="rounded-2xl bg-[#130728] border border-[#FF1A6C]/30 p-3.5 s` |
| 472 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 89 | Web | `className="rounded-3xl bg-gradient-to-r from-[#1D0B3B] to-[#130728] bo` |
| 473 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 92 | Web | `<div className="w-11 h-11 rounded-2xl bg-[#FF1A6C]/20 border border-[#` |
| 474 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 136 | Web | `className="text-left rounded-3xl bg-[#130728] hover:bg-[#1B0A38] borde` |
| 475 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 163 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-ambe` |
| 476 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 231 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-ambe` |
| 477 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 247 | Web | `className="px-3 py-1.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF` |
| 478 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 270 | Web | `isDone ? 'border-emerald-400/30' : 'border-purple-400/20 hover:border-` |
| 479 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 289 | Web | `: 'bg-[#FF1A6C]/20 border-[#FF1A6C]/40 text-[#FF85B3]'` |
| 480 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 402 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-ambe` |
| 481 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 423 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-ambe` |
| 482 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 440 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 483 | `apps/web/components/new-host-pack/WelcomeHeroCard.tsx` | `WelcomeHeroCard` | `#FF1A6C` | 49 | Web | `<div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-` |
| 484 | `apps/web/components/new-host-pack/WelcomeHeroCard.tsx` | `WelcomeHeroCard` | `#FF1A6C` | 73 | Web | `className="px-3 py-1 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A` |
| 485 | `apps/web/components/new-host-pack/WelcomeHeroCard.tsx` | `WelcomeHeroCard` | `#FF1A6C` | 82 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#E` |
| 486 | `apps/web/components/notices/NoticeCard.tsx` | `NoticeCard` | `#FF1A6C` | 29 | Web | `? 'bg-gradient-to-br from-[#230E48] via-[#1A0B36] to-[#140729] border-` |
| 487 | `apps/web/components/notices/NoticeCard.tsx` | `NoticeCard` | `#FF1A6C` | 33 | Web | `? 'bg-[#180A33] border-purple-400/30 hover:border-[#FF1A6C]/50'` |
| 488 | `apps/web/components/notices/NoticeCard.tsx` | `NoticeCard` | `#FF1A6C` | 61 | Web | `<span className="w-2.5 h-2.5 rounded-full bg-[#FF1A6C] shadow-glow-pin` |
| 489 | `apps/web/components/notices/NoticeDetailView.tsx` | `NoticeDetailView` | `#FF1A6C` | 37 | Web | `<div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]` |
| 490 | `apps/web/components/notices/NoticeDetailView.tsx` | `NoticeDetailView` | `#FF1A6C` | 70 | Web | `<div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FF1A6C] ` |
| 491 | `apps/web/components/notices/NoticeDetailView.tsx` | `NoticeDetailView` | `#FF1A6C` | 141 | Web | `: 'bg-[#FF1A6C]/15 text-[#FF4D8D] border border-[#FF1A6C]/35'` |
| 492 | `apps/web/components/notices/NoticeStyleBadge.tsx` | `NoticeStyleBadge` | `#FF1A6C` | 37 | Web | `pillClass: 'bg-[#3D123D] text-[#FF4D8D] border-[#FF1A6C]/35',` |
| 493 | `apps/web/components/notices/NoticeStyleBadge.tsx` | `NoticeStyleBadge` | `#FF1A6C` | 38 | Web | `iconBg: 'bg-[#FF1A6C]/15 text-[#FF4D8D]',` |
| 494 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 221 | Web | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 495 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 251 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 496 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 266 | Web | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white shadow-glow-pink'` |
| 497 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 272 | Web | `<span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full` |
| 498 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 385 | Web | `className="px-3 py-1.5 rounded-full bg-[#FF1A6C]/20 hover:bg-[#FF1A6C]` |
| 499 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 419 | Web | `: 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 500 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 459 | Web | `? 'bg-[#FF1A6C] text-white border-[#FF1A6C] shadow-glow-pink'` |
| 501 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 516 | Web | `className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[` |
| 502 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 520 | Web | `<Link href="/inbox" className="flex flex-col items-center gap-1 text-[` |
| 503 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 535 | Web | `className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 ` |
| 504 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 24 | Web | `pink: 'from-[#FF1A6C] via-[#EC4899] to-[#9333EA]',` |
| 505 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 50 | Web | `iconColor: 'text-[#FF1A6C]',` |
| 506 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 51 | Web | `boxBg: 'bg-[#281247] border-[#FF1A6C]/35',` |
| 507 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 122 | Web | `? 'bg-[#251049] border-[#FF1A6C]/70 shadow-glow-pink'` |
| 508 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 124 | Web | `? 'bg-[#1B0C36]/95 border-[#FF1A6C]/35 hover:border-[#FF1A6C]/60 shado` |
| 509 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 150 | Web | `className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#FF1A` |
| 510 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 167 | Web | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 text-[9px]` |
| 511 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 193 | Web | `: 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-sm h` |
| 512 | `apps/web/components/notifications/NotificationDetailView.tsx` | `NotificationDetailView` | `#FF1A6C` | 50 | Web | `<div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]` |
| 513 | `apps/web/components/notifications/NotificationDetailView.tsx` | `NotificationDetailView` | `#FF1A6C` | 99 | Web | `<span className="px-2 py-0.5 rounded-full bg-[#FF1A6C]/20 border borde` |
| 514 | `apps/web/components/notifications/NotificationDetailView.tsx` | `NotificationDetailView` | `#FF1A6C` | 159 | Web | `: 'bg-[#FF1A6C]/20 border-[#FF1A6C]/45 text-[#FF6BA3]'` |
| 515 | `apps/web/components/notifications/NotificationDetailView.tsx` | `NotificationDetailView` | `#FF1A6C` | 206 | Web | `<blockquote className="rounded-xl bg-[#1E0E3B] border-l-2 border-[#FF1` |
| 516 | `apps/web/components/notifications/NotificationDetailView.tsx` | `NotificationDetailView` | `#FF1A6C` | 291 | Web | `className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-` |
| 517 | `apps/web/components/notifications/NotificationPreviewModals.tsx` | `NotificationPreviewModals` | `#FF1A6C` | 209 | Web | `className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-` |
| 518 | `apps/web/components/notifications/NotificationSettingsModal.tsx` | `NotificationSettingsModal` | `#FF1A6C` | 100 | Web | `<div className="w-8 h-8 rounded-xl bg-[#FF1A6C]/20 border border-[#FF1` |
| 519 | `apps/web/components/notifications/NotificationSettingsModal.tsx` | `NotificationSettingsModal` | `#FF1A6C` | 146 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] border-[#FF6BA3]/50 sh` |
| 520 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 397 | Web | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 521 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 421 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 522 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 437 | Web | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white shadow-glow-pink'` |
| 523 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 443 | Web | `<span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full` |
| 524 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 576 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C]/45 text-[#FF6BA3] hover:bg-[#FF1A6` |
| 525 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 592 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C]/45 text-[#FF6BA3]'` |
| 526 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 654 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 527 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 664 | Web | `? 'bg-white text-[#FF1A6C]'` |
| 528 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 665 | Web | `: 'bg-[#FF1A6C]/25 text-[#FF6BA3]'` |
| 529 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 787 | Web | `className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[` |
| 530 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 800 | Web | `className="flex flex-col items-center gap-0.5 text-[#FF1A6C]"` |
| 531 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 812 | Web | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 round` |
| 532 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 174 | Web | `<div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF1768] ` |
| 533 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 200 | Web | `<Flame className="w-10 h-10 text-[#FF1768] mx-auto" />` |
| 534 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 208 | Web | `className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF1768] to-[#D` |
| 535 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 250 | Web | `<Clock className="w-4 h-4 text-[#FF1768]" /> {battle.remainingSeconds}` |
| 536 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 260 | Web | `const colors = ['bg-[#FF1768]', 'bg-[#00E5FF]', 'bg-[#FFB800]', 'bg-[#` |
| 537 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 276 | Web | `isSel ? 'border-[#FF1768] shadow-lg shadow-[#FF1768]/20' : 'border-whi` |
| 538 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 321 | Web | `className="px-5 py-2 rounded-lg bg-[#FF1768] disabled:opacity-40 text-` |
| 539 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 334 | Web | `className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#FF1768] to-[` |
| 540 | `apps/web/components/poppo/PoppoLogo.tsx` | `PoppoLogo` | `#FF1A6C` | 26 | Web | `<div className={`${boxDimensions} bg-gradient-to-tr from-[#FF1A6C] via` |
| 541 | `apps/web/components/poppo/PoppoLogo.tsx` | `PoppoLogo` | `#FF1A6C` | 27 | Web | `<div className={`w-full h-full bg-gradient-to-br from-[#FF1A6C] to-[#5` |
| 542 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 193 | Web | `<div className="absolute top-0 left-12 right-12 h-[2px] bg-gradient-to` |
| 543 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 209 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 544 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 220 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 545 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 233 | Web | `<div className="absolute inset-0 bg-[#FF1A6C] blur-md opacity-60 round` |
| 546 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 235 | Web | `className="relative w-12 h-12 text-[#FF1A6C] transform hover:scale-105` |
| 547 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 351 | Web | `<feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#FF1A6C" floo` |
| 548 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 395 | Web | `? 'border-[#FF1A6C]/60 bg-[#FF1A6C]/[0.06]'` |
| 549 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 408 | Web | `? 'bg-gradient-to-tr from-[#FF1A6C] to-[#C026D3] border-transparent sh` |
| 550 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 460 | Web | `? 'border-[#FF1A6C]/60 bg-[#FF1A6C]/[0.06]'` |
| 551 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 473 | Web | `? 'bg-gradient-to-tr from-[#FF1A6C] to-[#C026D3] border-transparent sh` |
| 552 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 575 | Web | `? 'opacity-70 cursor-not-allowed bg-gradient-to-r from-[#FF1A6C] to-[#` |
| 553 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 576 | Web | `: 'bg-gradient-to-r from-[#FF1A6C] via-[#FF2E80] to-[#E0125C] shadow-[` |
| 554 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 651 | Web | `className="w-full py-3.5 px-6 rounded-full font-bold text-sm sm:text-b` |
| 555 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 683 | Web | `<span className="w-2.5 h-2.5 rounded-full bg-[#FF1A6C]" />` |
| 556 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 755 | Web | `className="py-2 px-5 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[` |
| 557 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 8 | Web | `<div className="w-full max-w-sm mx-auto rounded-3xl bg-[#0B0E17] borde` |
| 558 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 10 | Web | `<div className="absolute -top-12 -right-12 w-36 h-36 bg-[#FF1A6C]/20 r` |
| 559 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 15 | Web | `<div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF1A6C]` |
| 560 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 33 | Web | `<div className="w-full aspect-square rounded-xl bg-[#FF1A6C] shadow-md` |
| 561 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 82 | Web | `<button className="h-10 px-4 rounded-full bg-[#FF1A6C] hover:bg-[#E012` |
| 562 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 85 | Web | `<button className="h-10 px-4 rounded-full bg-transparent hover:bg-[#FF` |
| 563 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 95 | Web | `<div className="flex flex-col items-center gap-1 text-white/80 hover:t` |
| 564 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 99 | Web | `<div className="flex flex-col items-center gap-1 text-white/80 hover:t` |
| 565 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 103 | Web | `<div className="flex flex-col items-center gap-1 text-white/80 hover:t` |
| 566 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 107 | Web | `<div className="flex flex-col items-center gap-1 text-white/80 hover:t` |
| 567 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 111 | Web | `<div className="flex flex-col items-center gap-1 text-white/80 hover:t` |
| 568 | `apps/web/components/square/SquareCreatePreviewModal.tsx` | `SquareCreatePreviewModal` | `#FF1A6C` | 63 | Web | `className="w-full bg-[#0C041C] text-white placeholder:text-purple-200/` |
| 569 | `apps/web/components/square/SquareCreatePreviewModal.tsx` | `SquareCreatePreviewModal` | `#FF1A6C` | 71 | Web | `className="accent-[#FF1A6C] rounded"` |
| 570 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 280 | Web | `<div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF1A6C]` |
| 571 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 309 | Web | `className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[` |
| 572 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 350 | Web | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 573 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 526 | Web | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 574 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 665 | Web | `<div className="rounded-3xl bg-gradient-to-br from-[#230B45] to-[#1306` |
| 575 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 676 | Web | `className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-[#FF1` |
| 576 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 706 | Web | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 round` |
| 577 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 728 | Web | `className="rounded-2xl bg-[#170931] border border-purple-400/20 hover:` |
| 578 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 745 | Web | `<span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full` |
| 579 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 774 | Web | `className="text-[10px] font-bold text-[#FF4D8D] bg-[#FF1A6C]/10 px-2 p` |
| 580 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 830 | Web | `<div className="w-11 h-11 rounded-full overflow-hidden bg-[#241046] bo` |
| 581 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 843 | Web | `? 'bg-[#FF1A6C]'` |
| 582 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 871 | Web | `: 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 583 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 534 | Web | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 584 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 563 | Web | `className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full b` |
| 585 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 576 | Web | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 586 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 591 | Web | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white shadow-glow-pink'` |
| 587 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 746 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 588 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 867 | Web | `<div className="rounded-3xl bg-gradient-to-br from-[#230B45] to-[#1306` |
| 589 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 875 | Web | `className="mt-3.5 w-full py-2 px-4 rounded-full bg-gradient-to-r from-` |
| 590 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 958 | Web | `: 'bg-[#FF1A6C] text-white'` |
| 591 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 981 | Web | `<Link href="/square" className="flex flex-col items-center gap-1 text-` |
| 592 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 989 | Web | `className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[` |
| 593 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 1102 | Web | `<div className="w-16 h-16 rounded-full bg-[#FF1A6C] flex items-center ` |
| 594 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 1127 | Web | `idx === mediaPreview.imageIndex ? 'border-[#FF1A6C]' : 'border-white/1` |
| 595 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 1145 | Web | `className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 ` |
| 596 | `apps/web/components/square/squareLocalStore.ts` | `squareLocalStore` | `#FF1A6C` | 81 | Web | `<stop offset="100%" stop-color="#FF1A6C"/>` |
| 597 | `apps/web/components/square/squareLocalStore.ts` | `squareLocalStore` | `#FF1A6C` | 85 | Web | `<circle cx="650" cy="110" r="95" fill="#FF1A6C" fill-opacity="0.28"/>` |
| 598 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 44 | Web | `pink: 'from-[#FF1A6C] to-[#EC4899]',` |
| 599 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 46 | Web | `purple: 'from-[#9333EA] to-[#FF1A6C]',` |
| 600 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 150 | Web | `: 'bg-[#FF1A6C]/20 hover:bg-[#FF1A6C] text-[#FF4D8D] hover:text-white ` |
| 601 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 334 | Web | `<span className="px-2 py-0.5 rounded-full bg-[#FF1A6C] text-white font` |
| 602 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 355 | Web | `<div className="w-14 h-14 rounded-full bg-[#FF1A6C]/90 text-white flex` |
| 603 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 364 | Web | `<span className="px-2.5 py-1 rounded-full bg-[#FF1A6C] text-white font` |
| 604 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 376 | Web | `className="mt-3.5 block w-full py-5 px-4 rounded-2xl bg-gradient-to-r ` |
| 605 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 393 | Web | `post.isLiked ? 'text-[#FF1A6C]' : 'text-purple-200/70 hover:text-white` |
| 606 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 396 | Web | `<Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${post.isLiked ? 'fill-[#` |
| 607 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 425 | Web | `className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-wh` |
| 608 | `apps/web/components/square/SquarePostDetailScreen.tsx` | `SquarePostDetailScreen` | `#FF1A6C` | 517 | Web | `<div className="w-14 h-14 rounded-full overflow-hidden bg-[#241046] bo` |
| 609 | `apps/web/components/square/SquarePostDetailScreen.tsx` | `SquarePostDetailScreen` | `#FF1A6C` | 558 | Web | `: 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 610 | `apps/web/components/square/SquarePostDetailScreen.tsx` | `SquarePostDetailScreen` | `#FF1A6C` | 667 | Web | `<div className="w-16 h-16 rounded-full bg-[#FF1A6C] flex items-center ` |
| 611 | `apps/web/components/square/SquarePostDetailScreen.tsx` | `SquarePostDetailScreen` | `#FF1A6C` | 686 | Web | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 round` |
| 612 | `apps/web/components/square/SquareShareReportModal.tsx` | `SquareShareReportModal` | `#FF1A6C` | 52 | Web | `className="px-3 py-1 rounded-full bg-[#FF1A6C] text-white text-xs font` |
| 613 | `apps/web/components/square/SquareWebNavbar.tsx` | `SquareWebNavbar` | `#FF1A6C` | 55 | Web | `<div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF1A6C] to` |
| 614 | `apps/web/components/square/SquareWebNavbar.tsx` | `SquareWebNavbar` | `#FF1A6C` | 61 | Web | `<span className="px-1.5 py-0.5 rounded-md bg-[#FF1A6C]/20 border borde` |
| 615 | `apps/web/components/square/SquareWebNavbar.tsx` | `SquareWebNavbar` | `#FF1A6C` | 80 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 616 | `apps/web/components/square/SquareWebNavbar.tsx` | `SquareWebNavbar` | `#FF1A6C` | 105 | Web | `className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full` |
| 617 | `apps/web/components/task-level/LevelCardList.tsx` | `LevelCardList` | `#FF1A6C` | 84 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 618 | `apps/web/components/task-level/LevelProgressHeroCard.tsx` | `LevelProgressHeroCard` | `#FF1A6C` | 63 | Web | `className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#` |
| 619 | `apps/web/components/task-level/LevelProgressHeroCard.tsx` | `LevelProgressHeroCard` | `#FF1A6C` | 81 | Web | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#E` |
| 620 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 145 | Web | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF` |
| 621 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 172 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 622 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 190 | Web | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounde` |
| 623 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 315 | Web | `<div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-` |
| 624 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 388 | Web | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow` |
| 625 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 529 | Web | `? 'bg-[#FF1A6C]/20 text-[#FF85B3]'` |
| 626 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 546 | Web | `className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 r` |
| 627 | `apps/web/components/ui/Badge.tsx` | `Badge` | `#FF1A6C` | 21 | Web | `if (lvl >= 70) return 'from-[#FF1A6C] via-[#7928CA] to-[#00E5FF] text-` |
| 628 | `apps/web/components/ui/Badge.tsx` | `Badge` | `#FF1A6C` | 71 | Web | `'inline-flex items-center gap-1.5 bg-gradient-to-r from-popo-live to-[` |
| 629 | `apps/web/components/video-call/FutureVideoCallPreview.tsx` | `FutureVideoCallPreview` | `#FF1A6C` | 70 | Web | `<span className="px-3 py-1 rounded-full bg-[#FF1A6C]/20 border border-` |
| 630 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 14 | Web | `<div className="w-14 h-14 rounded-2xl mx-auto bg-[#FF1A6C]/15 border b` |
| 631 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 18 | Web | `<div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-ful` |
| 632 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 40 | Web | `className="px-2 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF` |
| 633 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 58 | Web | `className="w-12 h-7 rounded-full bg-[#241344] border border-purple-300` |
| 634 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 68 | Web | `className="rounded-2xl bg-[#FF1A6C]/10 border border-[#FF1A6C]/35 px-3` |
| 635 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 101 | Web | `<span className="px-2.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border bor` |
| 636 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` | `VideoCallDisabledButton` | `#FF1A6C` | 39 | Web | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border bor` |
| 637 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` | `VideoCallDisabledButton` | `#FF1A6C` | 54 | Web | `<span className="px-2 py-0.5 rounded-full bg-[#FF1A6C]/20 border borde` |
| 638 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` | `VideoCallDisabledButton` | `#FF1A6C` | 69 | Web | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border bor` |
| 639 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` | `VideoCallDisabledButton` | `#FF1A6C` | 85 | Web | `<div className="w-12 h-12 rounded-2xl mx-auto bg-[#FF1A6C]/15 border b` |
| 640 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` | `VideoCallDisabledButton` | `#FF1A6C` | 119 | Web | `className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-` |
| 641 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` | `VideoCallDisabledScreen` | `#FF1A6C` | 36 | Web | `<div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF1A6C] to` |
| 642 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` | `VideoCallDisabledScreen` | `#FF1A6C` | 42 | Web | `<span className="px-1.5 py-0.5 rounded-md bg-[#FF1A6C]/20 border borde` |
| 643 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` | `VideoCallDisabledScreen` | `#FF1A6C` | 67 | Web | `<div className="w-11 h-11 rounded-2xl bg-[#261148] border border-[#FF1` |
| 644 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` | `VideoCallDisabledScreen` | `#FF1A6C` | 116 | Web | `className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[` |
| 645 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` | `VideoCallDisabledScreen` | `#FF1A6C` | 129 | Web | `className="flex flex-col items-center gap-0.5 text-[#FF1A6C]"` |
| 646 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 151 | Web | `<div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF1A6C] to` |
| 647 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 180 | Web | `className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[` |
| 648 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 193 | Web | `<div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l` |
| 649 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 195 | Web | `<div className="inline-flex items-center gap-2 px-3 py-1 rounded-full ` |
| 650 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 289 | Web | `<div className="p-4 rounded-2xl bg-gradient-to-br from-[#260C45] to-[#` |
| 651 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 291 | Web | `<Smartphone className="w-4 h-4 text-[#FF1A6C]" />` |
| 652 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 299 | Web | `className="w-full mt-2 py-2 rounded-xl bg-[#FF1A6C]/20 hover:bg-[#FF1A` |
| 653 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 328 | Web | `? 'bg-[#FF1A6C] text-white'` |
| 654 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 341 | Web | `<RefreshCw className="w-6 h-6 animate-spin text-[#FF1A6C]" />` |
| 655 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 372 | Web | `? 'bg-[#FF1A6C]/20 text-[#FF6BA3]'` |
| 656 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 454 | Web | `<div className="w-9 h-9 rounded-xl bg-[#FF1A6C]/20 border border-[#FF1` |
| 657 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 485 | Web | `className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF1A6C] to-` |

---

## 5. Category D: Non-UI References

> Documentation, migration guides, design specifications, and test fixtures.

| # | File Path | Component | Old Color | Line | Platform | Snippet |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `apps/mobile/lib/services/live/live_permission_service.dart` | `live_permission_service` | `#FF1768` | 86 | Flutter | `Icon(Icons.videocam_rounded, color: Color(0xFFFF1768), size: 24),` |
| 2 | `apps/mobile/lib/services/live/live_permission_service.dart` | `live_permission_service` | `#FF1768` | 112 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 3 | `apps/mobile/lib/services/location/location_consent_service.dart` | `location_consent_service` | `#FF1768` | 266 | Flutter | `Icon(Icons.location_on_rounded, color: Color(0xFFFF1768), size: 24),` |
| 4 | `apps/mobile/lib/services/location/location_consent_service.dart` | `location_consent_service` | `#FF1768` | 303 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 5 | `apps/mobile/lib/services/location/location_consent_service.dart` | `location_consent_service` | `#FF1768` | 349 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 6 | `apps/mobile/lib/services/location/location_consent_service.dart` | `location_consent_service` | `#FF1768` | 386 | Flutter | `backgroundColor: const Color(0xFFFF1768),` |
| 7 | `apps/mobile/lib/services/messaging/inbox_service.dart` | `inbox_service` | `#FF1A6C` | 28 | Flutter | `this.ringColor = const Color(0xFFFF1A6C),` |
| 8 | `apps/mobile/lib/services/messaging/inbox_service.dart` | `inbox_service` | `#FF1A6C` | 106 | Flutter | `final ringHex = opp['ringColorHex'] as String? ?? '#FF1A6C';` |
| 9 | `apps/mobile/lib/services/messaging/inbox_service.dart` | `inbox_service` | `#FF1A6C` | 107 | Flutter | `Color ringColor = const Color(0xFFFF1A6C);` |
| 10 | `apps/mobile/lib/services/notifications/push_notification_service.dart` | `push_notification_service` | `#FF1768` | 134 | Flutter | `side: const BorderSide(color: Color(0xFFFF1768), width: 1.2),` |
| 11 | `apps/mobile/lib/services/notifications/push_notification_service.dart` | `push_notification_service` | `#FF1768` | 142 | Flutter | `color: Color(0xFFFF1768),` |
| 12 | `apps/mobile/lib/services/square/square_service.dart` | `square_service` | `#FF1768` | 269 | Flutter | `final ringHex = creator['ringColor'] as String? ?? '#FF1768';` |
| 13 | `apps/mobile/lib/services/square/square_service.dart` | `square_service` | `#FF1768` | 270 | Flutter | `Color ringColor = const Color(0xFFFF1768);` |
| 14 | `apps/mobile/screens_backup_m0/daily_tasks/daily_host_tasks_screen.dart` | `daily_host_tasks_screen` | `#FF1A6C` | 112 | Flutter | `valueColor: const AlwaysStoppedAnimation(Color(0xFFFF1A6C)),` |
| 15 | `apps/mobile/screens_backup_m0/earning_identity/earning_identity_screen.dart` | `earning_identity_screen` | `#FF1A6C` | 59 | Flutter | `border: Border.all(color: const Color(0xFFFF1A6C), width: 3),` |
| 16 | `apps/mobile/screens_backup_m0/earning_identity/earning_identity_screen.dart` | `earning_identity_screen` | `#FF1A6C` | 136 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 17 | `apps/mobile/screens_backup_m0/event_leaderboard/event_leaderboard_screen.dart` | `event_leaderboard_screen` | `#FF1A6C` | 89 | Flutter | `selectedColor: const Color(0xFFFF1A6C),` |
| 18 | `apps/mobile/screens_backup_m0/fan_club/fan_club_screen.dart` | `fan_club_screen` | `#FF1A6C` | 90 | Flutter | `backgroundColor: isJoined ? Colors.teal : const Color(0xFFFF1A6C),` |
| 19 | `apps/mobile/screens_backup_m0/host_rankings/host_rankings_screen.dart` | `host_rankings_screen` | `#FF1A6C` | 67 | Flutter | `selectedColor: const Color(0xFFFF1A6C),` |
| 20 | `apps/mobile/screens_backup_m0/inbox/inbox_screen.dart` | `inbox_screen` | `#FF1A6C` | 83 | Flutter | `static const _neonPink = Color(0xFFFF1A6C);` |
| 21 | `apps/mobile/screens_backup_m0/inbox/inbox_screen.dart` | `inbox_screen` | `#FF1A6C` | 107 | Flutter | `ringColor: Color(0xFFFF1A6C),` |
| 22 | `apps/mobile/screens_backup_m0/inbox/inbox_screen.dart` | `inbox_screen` | `#FF1A6C` | 219 | Flutter | `ringColor: Color(0xFFFF1A6C),` |
| 23 | `apps/mobile/screens_backup_m0/inbox/inbox_screen.dart` | `inbox_screen` | `#FF1A6C` | 548 | Flutter | `color: isMine ? const Color(0xFFFF1A6C) : const Color(0xFF1D0F39),` |
| 24 | `apps/mobile/screens_backup_m0/inbox/inbox_screen.dart` | `inbox_screen` | `#FF1A6C` | 571 | Flutter | `icon: const Icon(Icons.send, color: Color(0xFFFF1A6C)),` |
| 25 | `apps/mobile/screens_backup_m0/invites/invites_screen.dart` | `invites_screen` | `#FF1A6C` | 131 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 26 | `apps/mobile/screens_backup_m0/new_host_pack/new_host_pack_screen.dart` | `new_host_pack_screen` | `#FF1A6C` | 93 | Flutter | `valueColor: const AlwaysStoppedAnimation(Color(0xFFFF1A6C)),` |
| 27 | `apps/mobile/screens_backup_m0/notices/system_notices_screen.dart` | `system_notices_screen` | `#FF1A6C` | 45 | Flutter | `static const _neonPink = Color(0xFFFF1A6C);` |
| 28 | `apps/mobile/screens_backup_m0/notices/system_notices_screen.dart` | `system_notices_screen` | `#FF1A6C` | 361 | Flutter | `child: const Text('Mark Unread', style: TextStyle(color: Color(0xFFFF1` |
| 29 | `apps/mobile/screens_backup_m0/notices/system_notices_screen.dart` | `system_notices_screen` | `#FF1A6C` | 370 | Flutter | `Text(notice.badgeLabel, style: const TextStyle(color: Color(0xFFFF1A6C` |
| 30 | `apps/mobile/screens_backup_m0/notifications/notifications_screen.dart` | `notifications_screen` | `#FF1A6C` | 34 | Flutter | `'ring': const Color(0xFFFF1A6C),` |
| 31 | `apps/mobile/screens_backup_m0/notifications/notifications_screen.dart` | `notifications_screen` | `#FF1A6C` | 111 | Flutter | `selectedColor: const Color(0xFFFF1A6C),` |
| 32 | `apps/mobile/screens_backup_m0/square/comments_reports_screen.dart` | `comments_reports_screen` | `#FF1A6C` | 122 | Flutter | `activeColor: const Color(0xFFFF1A6C),` |
| 33 | `apps/mobile/screens_backup_m0/square/comments_reports_screen.dart` | `comments_reports_screen` | `#FF1A6C` | 134 | Flutter | `style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFFF1A6` |
| 34 | `apps/mobile/screens_backup_m0/square/comments_reports_screen.dart` | `comments_reports_screen` | `#FF1A6C` | 179 | Flutter | `const Text('POST', style: TextStyle(color: Color(0xFFFF1A6C), fontSize` |
| 35 | `apps/mobile/screens_backup_m0/square/comments_reports_screen.dart` | `comments_reports_screen` | `#FF1A6C` | 255 | Flutter | `style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFFF1A6` |
| 36 | `apps/mobile/screens_backup_m0/square/create_post_screen.dart` | `create_post_screen` | `#FF1A6C` | 16 | Flutter | `static const _neonPink = Color(0xFFFF1A6C);` |
| 37 | `apps/mobile/screens_backup_m0/square/square_posts_screen.dart` | `square_posts_screen` | `#FF1A6C` | 74 | Flutter | `static const _neonPink = Color(0xFFFF1A6C);` |
| 38 | `apps/mobile/screens_backup_m0/task_level/task_level_screen.dart` | `task_level_screen` | `#FF1A6C` | 92 | Flutter | `valueColor: const AlwaysStoppedAnimation(Color(0xFFFF1A6C)),` |
| 39 | `apps/mobile/screens_backup_m0/task_level/task_level_screen.dart` | `task_level_screen` | `#FF1A6C` | 105 | Flutter | `backgroundColor: const Color(0xFFFF1A6C),` |
| 40 | `apps/mobile/screens_backup_m0/video_call/video_call_disabled_screen.dart` | `video_call_disabled_screen` | `#FF1A6C` | 28 | Flutter | `border: Border.all(color: const Color(0xFFFF1A6C).withOpacity(0.35)),` |
| 41 | `apps/mobile/test/verify_m9_google_play_release_e2e.js` | `verify_m9_google_play_release_e2e` | `#FF1768` | 319 | Flutter | `assert(bgContent.includes('#FF1768'), 'Background vector utilizes bran` |
| 42 | `apps/web/components/daily-tasks/mockDailyTasksData.ts` | `mockDailyTasksData` | `#FF1A6C` | 62 | Web | `badgeClasses: 'bg-[#FF1A6C]/20 border-[#FF1A6C]/45 text-[#FF85B3]',` |
| 43 | `apps/web/components/daily-tasks/mockDailyTasksData.ts` | `mockDailyTasksData` | `#FF1A6C` | 63 | Web | `cardBorderClasses: 'border-[#FF1A6C]/35 hover:border-[#FF1A6C]/60',` |
| 44 | `apps/web/components/daily-tasks/mockDailyTasksData.ts` | `mockDailyTasksData` | `#FF1A6C` | 64 | Web | `progressBarClasses: 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899]',` |
| 45 | `apps/web/components/earning-identity/mockEarningIdentityData.ts` | `mockEarningIdentityData` | `#FF1A6C` | 118 | Web | `const accent = side === 'Front' ? '#FF1A6C' : '#A855F7';` |
| 46 | `apps/web/components/event-leaderboard/mockEventLeaderboardData.ts` | `mockEventLeaderboardData` | `#FF1A6C` | 475 | Web | `'#FF1A6C',` |
| 47 | `apps/web/components/fan-club/mockFanClubData.ts` | `mockFanClubData` | `#FF1A6C` | 29 | Web | `avatarColor: 'from-[#FF1A6C] to-[#7928CA]',` |
| 48 | `apps/web/components/task-level/mockTaskLevelData.ts` | `mockTaskLevelData` | `#FF1A6C` | 262 | Web | `cardBorderClasses: 'border-[#FF1A6C]/50 bg-[#1B0939] shadow-glow-pink'` |
| 49 | `apps/web/components/task-level/mockTaskLevelData.ts` | `mockTaskLevelData` | `#FF1A6C` | 263 | Web | `progressBarClasses: 'bg-gradient-to-r from-[#FF1A6C] via-[#EC4899] to-` |
| 50 | `apps/web/lib/messaging.ts` | `messaging` | `#FF1A6C` | 133 | Web | `return { status: 'online', lastSeen: 'Online now', ringColorHex: '#FF1` |
| 51 | `apps/web/lib/messaging.ts` | `messaging` | `#FF1A6C` | 765 | Web | `if (r.category === 'followers') ringColor = '#FF1A6C';` |
| 52 | `apps/web/lib/squareCommunity.ts` | `squareCommunity` | `#FF1A6C` | 310 | Web | `avatarColor: 'from-[#FF1A6C] to-[#7928CA]',` |
| 53 | `apps/web/lib/squareCommunity.ts` | `squareCommunity` | `#FF1768` | 311 | Web | `ringColor: r.author_level >= 5 ? '#FF1768' : '#00E5FF',` |
| 54 | `apps/web/lib/squareCommunity.ts` | `squareCommunity` | `#FF1A6C` | 526 | Web | `avatarColor: 'from-[#FF1A6C] to-[#7928CA]',` |
| 55 | `apps/web/lib/squareCommunity.ts` | `squareCommunity` | `#FF1768` | 527 | Web | `ringColor: r.author_level >= 5 ? '#FF1768' : '#00E5FF',` |
| 56 | `apps/web/lib/squareCommunity.ts` | `squareCommunity` | `#FF1768` | 723 | Web | `authorColor: '#FF1768',` |
| 57 | `apps/web/lib/squareCommunity.ts` | `squareCommunity` | `#FF1768` | 869 | Web | `authorColor: '#FF1768',` |
| 58 | `apps/web/tokens/colors.ts` | `colors` | `#FF1A6C` | 9 | Web | `DEFAULT: '#FF1A6C',      // Electric Neon Pink / Rose` |
| 59 | `apps/web/tokens/colors.ts` | `colors` | `#FF1A6C` | 13 | Web | `subtle: 'rgba(255, 26, 108, 0.12)',` |
| 60 | `apps/web/tokens/colors.ts` | `colors` | `#FF1A6C` | 14 | Web | `glow: 'rgba(255, 26, 108, 0.45)',` |
| 61 | `apps/web/tokens/colors.ts` | `colors` | `#FF1A6C` | 40 | Web | `badge: '#FF1A6C',` |
| 62 | `apps/web/tokens/colors.ts` | `colors` | `#FF1A6C` | 59 | Web | `pink: '#FF1A6C',         // Accent text` |
| 63 | `apps/web/tokens/colors.ts` | `colors` | `#FF1A6C` | 67 | Web | `pink: 'rgba(255, 26, 108, 0.4)',` |
| 64 | `apps/web/tokens/colors.ts` | `colors` | `#FF1A6C` | 80 | Web | `primary: 'linear-gradient(135deg, #FF1A6C 0%, #FF5E3A 100%)',` |
| 65 | `apps/web/tokens/colors.ts` | `colors` | `#FF1A6C` | 82 | Web | `party: 'linear-gradient(135deg, #7928CA 0%, #FF1A6C 100%)',` |
| 66 | `apps/web/tokens/colors.ts` | `colors` | `#FF1A6C` | 83 | Web | `pkRed: 'linear-gradient(135deg, #FF1A6C 0%, #FF2B44 100%)',` |
| 67 | `apps/web/tokens/colors.ts` | `colors` | `#FF1A6C` | 86 | Web | `liveBadge: 'linear-gradient(90deg, #FF1A6C 0%, #FF455B 100%)',` |
| 68 | `apps/web/tokens/spacing.ts` | `spacing` | `#FF1A6C` | 36 | Web | `cardHover: '0 12px 32px -4px rgba(255, 26, 108, 0.18), 0 0 0 1px rgba(` |
| 69 | `apps/web/tokens/spacing.ts` | `spacing` | `#FF1A6C` | 37 | Web | `glowPink: '0 0 24px -2px rgba(255, 26, 108, 0.5)',` |
| 70 | `docs/DESIGN_SYSTEM.md` | `DESIGN_SYSTEM` | `#FF1768` | 55 | Docs | `> - `#FF1768` (Legacy Neon Rose Pink)` |
| 71 | `docs/DESIGN_SYSTEM.md` | `DESIGN_SYSTEM` | `#FF1A6C` | 56 | Docs | `> - `#FF1A6C` (Legacy Accent Pink)` |
| 72 | `docs/DESIGN_SYSTEM.md` | `DESIGN_SYSTEM` | `#FF1768` | 68 | Docs | `&#124; `legacy-primary` &#124; `#FF1768` &#124; **DEPRECATED** &#124; ` |
| 73 | `docs/DESIGN_SYSTEM.md` | `DESIGN_SYSTEM` | `#FF1A6C` | 69 | Docs | `&#124; `legacy-accent` &#124; `#FF1A6C` &#124; **DEPRECATED** &#124; P` |
| 74 | `docs/NEXT_IMPLEMENTATION_PLAN.md` | `NEXT_IMPLEMENTATION_PLAN` | `#FF1768` | 96 | Docs | `- Primary: `#FF1768`` |
| 75 | `docs/POPO_LIVE_PURPLE_UI_UX_PLAN.md` | `POPO_LIVE_PURPLE_UI_UX_PLAN` | `#FF1768` | 46 | Docs | `*Note: The legacy phone theme was dark pink (`#FF1768` on `#0D0D12`). ` |
| 76 | `docs/POPO_LIVE_PURPLE_UI_UX_PLAN.md` | `POPO_LIVE_PURPLE_UI_UX_PLAN` | `#FF1768` | 76 | Docs | `- List every shared widget that hardcodes `#FF1768` / `#FF1A6C` so U1 ` |
| 77 | `docs/POPO_LIVE_PURPLE_UI_UX_PLAN.md` | `POPO_LIVE_PURPLE_UI_UX_PLAN` | `#FF1A6C` | 112 | Docs | `- `DiscoveryShell` already light: shift accents from `#FF1A6C` to purp` |
| 78 | `docs/U0_LOCK_THE_PURPLE_KIT_REPORT.md` | `U0_LOCK_THE_PURPLE_KIT_REPORT` | `#FF1768` | 27 | Docs | `&#124; 3 &#124; **Theme Deprecation** &#124; **ACTIVE** &#124; Legacy ` |
| 79 | `docs/U0_LOCK_THE_PURPLE_KIT_REPORT.md` | `U0_LOCK_THE_PURPLE_KIT_REPORT` | `#FF1768` | 84 | Docs | `- `apps/mobile/lib/theme/popo_theme.dart`: Lines 7 (`#FF1768`), Line 2` |
