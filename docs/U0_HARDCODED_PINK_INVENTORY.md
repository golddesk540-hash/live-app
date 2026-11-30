# Popo Live — Hardcoded Pink Color Inventory (Phase U0)

> **Scope:** Shared widgets, theme definitions, shells, and web UI components.
> **Target Migration:** Phase U1 (Theme Foundation).
> **Target Replacement:** Locked Purple Tokens (`#7B2BFF`, `#9B4DFF → #6A1BFF`, `#F4F0FA`, `#FFFFFF`).

| # | File Path | Widget Name | Old Color | Line Number | Code Snippet |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `apps/mobile/lib/theme/popo_theme.dart` | `popo_theme` | `#FF1768` | 7 | `static const Color primary = Color(0xFFFF1768); // Neon Rose Pink` |
| 2 | `apps/mobile/lib/theme/popo_theme.dart` | `popo_theme` | `#FF1768` | 29 | `colors: [Color(0xFFFF1768), Color(0xFFFF5E3A)],` |
| 3 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 87 | `<div className="p-[2px] rounded-full bg-gradient-to-tr from-[#9333EA] to-[#FF1A6` |
| 4 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 115 | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A` |
| 5 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 226 | `comment.isLiked ? 'text-[#FF1A6C]' : 'text-purple-200/70 hover:text-white'` |
| 6 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 229 | `<Heart className={`w-3.5 h-3.5 ${comment.isLiked ? 'fill-[#FF1A6C]' : ''}`} />` |
| 7 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 306 | `className="mt-3 pl-3 ml-1 sm:ml-2 border-l-2 border-[#FF1A6C]/35 space-y-2"` |
| 8 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 349 | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 text-[9px] font-bold` |
| 9 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 363 | `reply.isLiked ? 'text-[#FF1A6C]' : 'text-purple-200/60 hover:text-white'` |
| 10 | `apps/web/components/comments/CommentCard.tsx` | `CommentCard` | `#FF1A6C` | 366 | `<Heart className={`w-3 h-3 ${reply.isLiked ? 'fill-[#FF1A6C]' : ''}`} />` |
| 11 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 67 | `className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#2` |
| 12 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 96 | `className="w-8 h-8 rounded-xl bg-[#241145] hover:bg-[#FF1A6C]/25 border border-w` |
| 13 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 108 | `className="w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0 border border-[#FF1A6C]/5` |
| 14 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 129 | `validationError ? 'border-amber-400' : 'border-purple-400/25 focus:border-[#FF1A` |
| 15 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 155 | `showEmojis ? 'text-[#FF4D8D] bg-[#FF1A6C]/15' : 'text-purple-200/65 hover:text-w` |
| 16 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 168 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] text-white shadow-glow-pink hove` |
| 17 | `apps/web/components/comments/CommentComposer.tsx` | `CommentComposer` | `#FF1A6C` | 169 | `: 'bg-[#251348] text-purple-200/75 border border-white/10 hover:border-[#FF1A6C]` |
| 18 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 253 | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 19 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 280 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 20 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 359 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] border-transparent text-white sh` |
| 21 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 392 | `className="px-4 py-2 rounded-full bg-[#FF1A6C] text-white text-xs font-bold shad` |
| 22 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 406 | `<div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#FF1A6C]` |
| 23 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 514 | `selectedPost.isLiked ? 'text-[#FF1A6C]' : 'text-purple-200/75 hover:text-white'` |
| 24 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 517 | `<Heart className={`w-4 h-4 ${selectedPost.isLiked ? 'fill-[#FF1A6C]' : ''}`} />` |
| 25 | `apps/web/components/comments/CommentsAndReportsScreen.tsx` | `CommentsAndReportsScreen` | `#FF1A6C` | 767 | `className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 ` |
| 26 | `apps/web/components/comments/ReportModal.tsx` | `ReportModal` | `#FF1A6C` | 217 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-white shadow-sm'` |
| 27 | `apps/web/components/comments/ReportModal.tsx` | `ReportModal` | `#FF1A6C` | 223 | `active ? 'border-[#FF1A6C] bg-[#FF1A6C]' : 'border-purple-300/45'` |
| 28 | `apps/web/components/comments/ReportModal.tsx` | `ReportModal` | `#FF1A6C` | 264 | `className="w-full rounded-2xl bg-[#0C041C] border border-purple-400/20 focus:bor` |
| 29 | `apps/web/components/comments/commentsLocalStore.ts` | `commentsLocalStore` | `#FF1A6C` | 12 | `authorColor: 'from-[#FF1A6C] to-[#7928CA]',` |
| 30 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 573 | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 31 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 605 | `className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full bg-` |
| 32 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 637 | `className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FF1A` |
| 33 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 662 | `className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-t` |
| 34 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 727 | `className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-t` |
| 35 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 770 | `<div className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#FF1A6C] to-[#EC4` |
| 36 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 797 | `className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F` |
| 37 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 825 | `? 'bg-gradient-to-r from-[#280F4F] to-[#1D0B3B] border-[#FF1A6C] shadow-glow-pin` |
| 38 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 831 | `active ? 'bg-[#FF1A6C] text-white' : 'bg-[#29134E] text-[#FF4D8D]'` |
| 39 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 878 | `className="w-full bg-[#0C041C] text-white placeholder:text-purple-200/45 text-sm` |
| 40 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 890 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-white'` |
| 41 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 933 | `className="w-8 h-8 rounded-xl bg-[#1A0D35] hover:bg-[#FF1A6C]/30 text-base flex ` |
| 42 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 979 | `className="px-3 py-1 rounded-full bg-[#241047] border border-[#FF1A6C]/35 text-x` |
| 43 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 996 | `? 'bg-gradient-to-br from-[#FF1A6C]/25 to-[#9333EA]/20 border-[#FF1A6C] text-whi` |
| 44 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1045 | `className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient` |
| 45 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1056 | `<div className="rounded-3xl bg-gradient-to-br from-[#230B45] to-[#130627] border` |
| 46 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1061 | `<span className="px-2.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A` |
| 47 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1100 | `className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#EC489` |
| 48 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1140 | `<span className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[#933` |
| 49 | `apps/web/components/create/CreatePostScreen.tsx` | `CreatePostScreen` | `#FF1A6C` | 1157 | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg` |
| 50 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 98 | `className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient` |
| 51 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 145 | `className="px-4 py-1.5 rounded-full bg-[#FF1A6C] text-white text-xs font-bold ho` |
| 52 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 189 | `className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/80 hover:bg-[#FF` |
| 53 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 282 | `className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient` |
| 54 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 330 | `className="px-4 py-1.5 rounded-full bg-[#FF1A6C] text-white text-xs font-bold ho` |
| 55 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 367 | `<div className="px-3.5 py-1.5 rounded-full bg-[#FF1A6C] text-xs font-extrabold s` |
| 56 | `apps/web/components/create/MediaAttachmentEditors.tsx` | `MediaAttachmentEditors` | `#FF1A6C` | 413 | `className="w-full bg-[#0C041C] text-white placeholder:text-purple-200/40 text-xs` |
| 57 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 276 | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF1A6C] flex` |
| 58 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 304 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 59 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 322 | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-` |
| 60 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 428 | `<div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-[#FF1A6C] ` |
| 61 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 530 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 62 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 610 | `? 'bg-[#FF1A6C]/25 border border-[#FF1A6C]/50 text-[#FF9AC0]'` |
| 63 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 721 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-amber-300 tran` |
| 64 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 800 | `? 'bg-[#FF1A6C]/20 text-[#FF85B3]'` |
| 65 | `apps/web/components/daily-tasks/DailyHostTasksScreen.tsx` | `DailyHostTasksScreen` | `#FF1A6C` | 817 | `className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-ful` |
| 66 | `apps/web/components/daily-tasks/DailyProgressSummary.tsx` | `DailyProgressSummary` | `#FF1A6C` | 37 | `className="px-2.5 py-1 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C]/45 t` |
| 67 | `apps/web/components/daily-tasks/DailyProgressSummary.tsx` | `DailyProgressSummary` | `#FF1A6C` | 64 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#EC4899] to-` |
| 68 | `apps/web/components/daily-tasks/DailyProgressSummary.tsx` | `DailyProgressSummary` | `#FF1A6C` | 98 | `className="rounded-2xl bg-[#130728] border border-[#FF1A6C]/25 p-3.5 space-y-1"` |
| 69 | `apps/web/components/daily-tasks/TaskDetailView.tsx` | `TaskDetailView` | `#FF1A6C` | 143 | `<span className="w-5 h-5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C]/40` |
| 70 | `apps/web/components/daily-tasks/mockDailyTasksData.ts` | `mockDailyTasksData` | `#FF1A6C` | 62 | `badgeClasses: 'bg-[#FF1A6C]/20 border-[#FF1A6C]/45 text-[#FF85B3]',` |
| 71 | `apps/web/components/daily-tasks/mockDailyTasksData.ts` | `mockDailyTasksData` | `#FF1A6C` | 63 | `cardBorderClasses: 'border-[#FF1A6C]/35 hover:border-[#FF1A6C]/60',` |
| 72 | `apps/web/components/daily-tasks/mockDailyTasksData.ts` | `mockDailyTasksData` | `#FF1A6C` | 64 | `progressBarClasses: 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899]',` |
| 73 | `apps/web/components/discovery/AppDownloadModal.tsx` | `AppDownloadModal` | `#FF1A6C` | 43 | `<div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] via-purpl` |
| 74 | `apps/web/components/discovery/AppDownloadModal.tsx` | `AppDownloadModal` | `#FF1A6C` | 44 | `<div className="w-full h-full bg-white rounded-[14px] flex items-center justify-` |
| 75 | `apps/web/components/discovery/AppDownloadModal.tsx` | `AppDownloadModal` | `#FF1A6C` | 51 | `<span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-full bg-pi` |
| 76 | `apps/web/components/discovery/AppDownloadModal.tsx` | `AppDownloadModal` | `#FF1A6C` | 96 | `<span className="text-[11px] font-bold text-[#FF1A6C] uppercase tracking-wider f` |
| 77 | `apps/web/components/discovery/AppDownloadModal.tsx` | `AppDownloadModal` | `#FF1A6C` | 168 | `className="text-xs font-bold text-gray-700 hover:text-[#FF1A6C] transition-color` |
| 78 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 343 | `? 'bg-pink-50 text-[#FF1A6C] border border-pink-300 shadow-2xs'` |
| 79 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 355 | `<div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-50 bo` |
| 80 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 364 | `<X className="w-3 h-3 text-[#FF1A6C]" />` |
| 81 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 375 | `<Globe className="w-3.5 h-3.5 text-[#FF1A6C]" />` |
| 82 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 385 | `<span className="w-2.5 h-2.5 rounded-full bg-[#FF1A6C] animate-pulse" />` |
| 83 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 389 | `<span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-pink-100 text` |
| 84 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 410 | `className="px-4 py-2 rounded-xl bg-[#FF1A6C] text-white text-xs font-bold shadow` |
| 85 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 429 | `className="px-4 py-2 rounded-xl bg-[#FF1A6C] text-white text-xs font-bold shadow` |
| 86 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 489 | `className="w-12 h-12 rounded-full object-cover ring-2 ring-[#FF1A6C]/30"` |
| 87 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 597 | `className="w-full pl-10 pr-4 py-2 rounded-xl bg-gray-100 text-sm text-gray-900 p` |
| 88 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 621 | `? 'bg-pink-50 text-[#FF1A6C] font-bold'` |
| 89 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 632 | `? 'border-[#FF1A6C] bg-[#FF1A6C]'` |
| 90 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 653 | `? 'bg-pink-50 text-[#FF1A6C] font-bold'` |
| 91 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 664 | `? 'border-[#FF1A6C] bg-[#FF1A6C]'` |
| 92 | `apps/web/components/discovery/DiscoveryShell.tsx` | `DiscoveryShell` | `#FF1A6C` | 686 | `className="text-[#FF1A6C] hover:text-[#e0125c] font-bold"` |
| 93 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 53 | `<div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] via-[#FF4` |
| 94 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 57 | `<div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-` |
| 95 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 58 | `<span className="w-1.5 h-1.5 rounded-full bg-[#FF1A6C] animate-ping" />` |
| 96 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 100 | `<div className="w-4 h-4 border border-white rounded-xs bg-[#FF1A6C]" />` |
| 97 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 106 | `<div className="w-4 h-4 border border-white rounded-xs bg-[#FF1A6C]" />` |
| 98 | `apps/web/components/discovery/GoLiveRedirectSheet.tsx` | `GoLiveRedirectSheet` | `#FF1A6C` | 141 | `className="flex-1 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#E0125` |
| 99 | `apps/web/components/discovery/LiveRoomCard.tsx` | `LiveRoomCard` | `#FF1A6C` | 195 | `<div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-t` |
| 100 | `apps/web/components/discovery/LiveRoomCard.tsx` | `LiveRoomCard` | `#FF1A6C` | 251 | `className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-g` |
| 101 | `apps/web/components/discovery/LiveRoomCard.tsx` | `LiveRoomCard` | `#FF1A6C` | 253 | `<Radio className="w-3.5 h-3.5 text-[#FF1A6C]" />` |
| 102 | `apps/web/components/discovery/LiveRoomCard.tsx` | `LiveRoomCard` | `#FF1A6C` | 295 | `<span className="text-xs sm:text-sm font-extrabold text-gray-900 truncate group-` |
| 103 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 107 | `<div className="w-12 h-12 rounded-xl bg-[#FF1A6C]/10 border border-[#FF1A6C]/30 ` |
| 104 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 113 | `<span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF1A6C] tex` |
| 105 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 129 | `? 'bg-[#FF1A6C] text-white'` |
| 106 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 140 | `? 'bg-[#FF1A6C] text-white'` |
| 107 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 154 | `<div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[#FF5E` |
| 108 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 183 | `className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl ` |
| 109 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 195 | `<MapPin className="w-12 h-12 text-[#FF1A6C] mx-auto mb-3" />` |
| 110 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 204 | `className="px-6 py-2.5 rounded-xl bg-[#FF1A6C] text-white text-xs font-bold hove` |
| 111 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 247 | `className="bg-[#18192A] border border-[#262840] rounded-xl p-3 flex items-center` |
| 112 | `apps/web/components/discovery/NearDiscoveryPanel.tsx` | `NearDiscoveryPanel` | `#FF1A6C` | 260 | `<span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#FF1A6C]/15 text` |
| 113 | `apps/web/components/discovery/PartySeatRedirectSheet.tsx` | `PartySeatRedirectSheet` | `#FF1A6C` | 48 | `<div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-purple` |
| 114 | `apps/web/components/discovery/PartySeatRedirectSheet.tsx` | `PartySeatRedirectSheet` | `#FF1A6C` | 130 | `className="flex-1 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#E0125` |
| 115 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 214 | `<Heart className="w-5 h-5 text-[#FF1A6C] fill-current" />` |
| 116 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 218 | `<span className="text-xs font-bold px-2 py-0.5 rounded-full bg-pink-100 text-[#F` |
| 117 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 243 | `className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-gray-200 text` |
| 118 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 256 | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 119 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 313 | `className="px-4 py-2 rounded-xl bg-[#FF1A6C] text-white text-xs font-bold shadow` |
| 120 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 340 | `isLive ? 'ring-[#FF1A6C] ring-offset-2 animate-pulse' : 'ring-gray-200'` |
| 121 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 344 | `<span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-full bg-[#FF1` |
| 122 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 354 | `<h3 className="text-sm font-extrabold text-gray-900 group-hover:text-[#FF1A6C] t` |
| 123 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 364 | `<p className="text-xs text-[#FF1A6C] font-semibold truncate flex items-center ga` |
| 124 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 387 | `? 'bg-pink-50 text-[#FF1A6C] border-pink-200'` |
| 125 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 402 | `: 'bg-[#FF1A6C] hover:bg-[#e0125c] text-white border-transparent'` |
| 126 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 423 | `className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] t` |
| 127 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 508 | `className="py-2.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-[#FF1A6C] text-xs` |
| 128 | `apps/web/components/discovery/WebFollowingPanel.tsx` | `WebFollowingPanel` | `#FF1A6C` | 517 | `className="py-2.5 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] text-white text-xs ` |
| 129 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 165 | `? 'bg-gradient-to-r from-pink-50 via-rose-50/70 to-pink-50/40 text-[#FF1A6C] bor` |
| 130 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 175 | `? 'text-[#FF1A6C]'` |
| 131 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 181 | `<span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#FF1A6C] ` |
| 132 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 197 | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 133 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 199 | `? 'bg-rose-100 text-[#FF1A6C]'` |
| 134 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 223 | `<div className="flex items-center gap-2 text-[#FF1A6C] mb-1">` |
| 135 | `apps/web/components/discovery/WebLeftRail.tsx` | `WebLeftRail` | `#FF1A6C` | 237 | `className="w-full py-1.5 px-3 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] text-wh` |
| 136 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 564 | `'New Followers': <UserPlus className="w-6 h-6 text-[#FF1A6C]" />,` |
| 137 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 603 | `<span className="text-xs font-bold px-3 py-1 rounded-full bg-pink-50 text-[#FF1A` |
| 138 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 635 | `<span className="w-2 h-2 rounded-full bg-[#FF1A6C]" title="Unread" />` |
| 139 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 771 | `? 'bg-[#FF1A6C] text-white rounded-br-xs'` |
| 140 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 783 | `{msg.isMe && <CheckCheck className="w-3 h-3 text-[#FF1A6C]" />}` |
| 141 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 829 | `className="flex-1 bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text` |
| 142 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 834 | `className="p-2.5 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] disabled:opacity-40 ` |
| 143 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 853 | `<div className="w-10 h-10 rounded-2xl bg-pink-50 border border-pink-200 flex ite` |
| 144 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 869 | `className="p-2.5 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] text-white transitio` |
| 145 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 885 | `className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200` |
| 146 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 906 | `className="w-12 h-12 rounded-full object-cover ring-2 ring-gray-100 group-hover:` |
| 147 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 912 | `<span className="text-[11px] font-bold text-gray-700 max-w-[64px] truncate text-` |
| 148 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 964 | `<span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-[#FF1A6C] ` |
| 149 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 969 | `<span className="w-2 h-2 rounded-full bg-[#FF1A6C] shrink-0" />` |
| 150 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 993 | `<span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-[#FF1A6C] ` |
| 151 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1024 | `<span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-[#FF1A6C] ` |
| 152 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1041 | `<div className="w-10 h-10 rounded-xl bg-[#FF1A6C] text-white flex items-center j` |
| 153 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1055 | `<span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-[#FF1A6C] ` |
| 154 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1062 | `<span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-[#FF1A6C] ` |
| 155 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1125 | `<h3 className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-[#FF1` |
| 156 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1138 | `<span className="px-2 py-0.5 rounded-full bg-[#FF1A6C] text-white text-[10px] fo` |
| 157 | `apps/web/components/discovery/WebMessagePanel.tsx` | `WebMessagePanel` | `#FF1A6C` | 1184 | `<span className="text-[11px] font-bold text-[#FF1A6C]">Chat</span>` |
| 158 | `apps/web/components/discovery/WebMobileNav.tsx` | `WebMobileNav` | `#FF1A6C` | 100 | `? 'text-[#FF1A6C] font-bold'` |
| 159 | `apps/web/components/discovery/WebMobileNav.tsx` | `WebMobileNav` | `#FF1A6C` | 107 | `<span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#FF1A` |
| 160 | `apps/web/components/discovery/WebMobileNav.tsx` | `WebMobileNav` | `#FF1A6C` | 121 | `className="flex flex-col items-center justify-center flex-1 py-1 text-gray-500 h` |
| 161 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 315 | `className="w-12 h-12 rounded-full object-cover ring-2 ring-[#FF1A6C] shrink-0"` |
| 162 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 331 | `<span className="flex items-center gap-1 text-[#FF1A6C] font-semibold">` |
| 163 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 347 | `: 'bg-[#FF1A6C] hover:bg-[#e0125c] text-white'` |
| 164 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 527 | `className="px-3 py-1 rounded-xl bg-pink-50 text-[#FF1A6C] text-xs font-bold hove` |
| 165 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 592 | `className="flex-1 bg-gray-100 border border-gray-200 rounded-xl px-3 py-2 text-x` |
| 166 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 597 | `className="p-2 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] disabled:opacity-40 te` |
| 167 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 649 | `className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] h` |
| 168 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 665 | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 169 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 676 | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 170 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 697 | `? 'bg-pink-50 text-[#FF1A6C] border border-pink-300 shadow-2xs'` |
| 171 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 713 | `<Globe className="w-3.5 h-3.5 text-[#FF1A6C]" />` |
| 172 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 722 | `<Loader2 className="w-8 h-8 animate-spin text-[#FF1A6C] mx-auto" />` |
| 173 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 755 | `className="px-4 py-2 rounded-xl bg-[#FF1A6C] text-white text-xs font-bold shadow` |
| 174 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 788 | `<h3 className="text-sm font-bold text-gray-900 truncate group-hover:text-[#FF1A6` |
| 175 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 808 | `<Flame className="w-3 h-3 text-[#FF1A6C] fill-current" />` |
| 176 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 841 | `className="px-3.5 py-1.5 rounded-xl bg-pink-50 hover:bg-[#FF1A6C] text-[#FF1A6C]` |
| 177 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 866 | `<Sparkles className="w-5 h-5 text-[#FF1A6C]" />` |
| 178 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 889 | `className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-g` |
| 179 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 900 | `className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-g` |
| 180 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 919 | `className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-g` |
| 181 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 924 | `<p className="font-bold text-[#FF1A6C]">9-Seat Voice Lounge Mode</p>` |
| 182 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 932 | `className="w-full py-3 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] text-white tex` |
| 183 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 969 | `className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs text-gra` |
| 184 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 982 | `{selectedCountry === 'ALL' && <Check className="w-4 h-4 text-[#FF1A6C]" />}` |
| 185 | `apps/web/components/discovery/WebPartyPanel.tsx` | `WebPartyPanel` | `#FF1A6C` | 998 | `{selectedCountry === c.code && <Check className="w-4 h-4 text-[#FF1A6C]" />}` |
| 186 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 739 | `className="text-xs font-bold text-[#FF1A6C] hover:underline"` |
| 187 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 750 | `<div className="w-10 h-10 border-4 border-[#FF1A6C] border-t-transparent rounded` |
| 188 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 775 | `className="px-5 py-2.5 rounded-xl bg-[#FF1A6C] text-white text-xs font-bold shad` |
| 189 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 878 | `<span className="text-[10px] font-black uppercase text-[#FF1A6C] tracking-wider"` |
| 190 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 885 | `<span className="px-3 py-1 rounded-full bg-pink-100 text-[#FF1A6C] text-xs font-` |
| 191 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 928 | `className="h-full bg-gradient-to-r from-[#FF1A6C] to-pink-500 rounded-full trans` |
| 192 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 945 | `className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF1A6C] to-[#E0155A] hov` |
| 193 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1028 | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 194 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1039 | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 195 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1098 | `<span className={`w-6 text-center font-black text-xs ${host.rank <= 3 ? 'text-[#` |
| 196 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1112 | `<span className="text-xs font-black text-[#FF1A6C]">{host.diamondsEarned.toLocal` |
| 197 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1230 | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 198 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1259 | `<span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-rose` |
| 199 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1280 | `className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF1A6C] to-pink-600 hove` |
| 200 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1374 | `className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF1A6C] to-pink-500 t` |
| 201 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1606 | `<div className="w-10 h-10 rounded-2xl bg-pink-50 text-[#FF1A6C] flex items-cente` |
| 202 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1614 | `<span className="px-3 py-1 rounded-full bg-pink-100 text-[#FF1A6C] text-xs font-` |
| 203 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1622 | `<span className="text-[#FF1A6C] font-bold">{shiningPercent}% to Lv.{shiningLevel` |
| 204 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1625 | `<div style={{ width: `${shiningPercent}%` }} className="h-full bg-gradient-to-r ` |
| 205 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1858 | `? 'bg-[#FF1A6C] text-white shadow-xs'` |
| 206 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1982 | `<span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-pink-100 tex` |
| 207 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 1995 | `className="mt-1 block text-xs font-bold text-[#FF1A6C] hover:underline"` |
| 208 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2136 | `className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#FF1A6C] to-pink-600 t` |
| 209 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2188 | `className="text-[#FF1A6C] hover:underline"` |
| 210 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2207 | `<Package className="w-6 h-6 text-[#FF1A6C]" />` |
| 211 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2231 | `: 'bg-gradient-to-r from-[#FF1A6C] to-pink-600 text-white hover:brightness-110 s` |
| 212 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2313 | `<span className="text-[10px] font-black px-1.5 py-0.2 rounded-full bg-pink-100 t` |
| 213 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2566 | `<span className="px-2.5 py-0.5 rounded-md bg-pink-50 text-[#FF1A6C] font-extrabo` |
| 214 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2608 | `<span className="block text-base sm:text-xl font-black text-gray-900 group-hover` |
| 215 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2618 | `<span className="block text-base sm:text-xl font-black text-gray-900 group-hover` |
| 216 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2628 | `<span className="block text-base sm:text-xl font-black text-gray-900 group-hover` |
| 217 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2638 | `<span className="block text-base sm:text-xl font-black text-gray-900 group-hover` |
| 218 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2785 | `<span className="text-[11px] font-bold text-gray-700 group-hover:text-[#FF1A6C] ` |
| 219 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2800 | `<div className="w-9 h-9 rounded-xl bg-pink-50 text-[#FF1A6C] flex items-center j` |
| 220 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2814 | `className="px-3 py-1.5 rounded-full bg-[#FF1A6C] hover:bg-[#e0125c] text-white t` |
| 221 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2834 | `className="h-full bg-[#FF1A6C]"` |
| 222 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 2923 | `className="text-[10px] text-[#FF1A6C] font-bold hover:underline"` |
| 223 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3073 | `<div className="p-2 rounded-xl bg-pink-50 text-[#FF1A6C]">` |
| 224 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3106 | `<Tag className="w-5 h-5 text-[#FF1A6C]" />` |
| 225 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3129 | `className="w-full py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-mon` |
| 226 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3152 | `className="w-full py-2.5 rounded-xl bg-[#FF1A6C] hover:bg-[#e0125c] disabled:opa` |
| 227 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3184 | `<span className="text-[10px] font-bold text-[#FF1A6C] uppercase">{topic.category` |
| 228 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3348 | `<Users className="w-5 h-5 text-[#FF1A6C]" />` |
| 229 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3369 | `<div className="w-8 h-8 border-2 border-[#FF1A6C] border-t-transparent rounded-f` |
| 230 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3389 | `<div className="w-12 h-12 rounded-full bg-pink-50 text-[#FF1A6C] flex items-cent` |
| 231 | `apps/web/components/discovery/WebProfilePanel.tsx` | `WebProfilePanel` | `#FF1A6C` | 3439 | `: 'bg-gradient-to-r from-[#FF1A6C] to-[#E0155A] text-white hover:brightness-105 ` |
| 232 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 96 | `<div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] via-purple-` |
| 233 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 97 | `<div className="w-full h-full bg-white rounded-[14px] flex items-center justify-` |
| 234 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 102 | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 235 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 130 | `} py-2 bg-gray-100 hover:bg-gray-200/60 focus:bg-white text-sm text-gray-900 pla` |
| 236 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 185 | `className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradi` |
| 237 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 187 | `<Download className="w-3.5 h-3.5 text-[#FF1A6C]" />` |
| 238 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 227 | `className="w-8 h-8 rounded-full object-cover ring-2 ring-[#FF1A6C]/50"` |
| 239 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 258 | `className="w-10 h-10 rounded-full object-cover ring-1 ring-[#FF1A6C]"` |
| 240 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 283 | `<User className="w-4 h-4 text-[#FF1A6C]" />` |
| 241 | `apps/web/components/discovery/WebTopNav.tsx` | `WebTopNav` | `#FF1A6C` | 352 | `className="w-full pl-10 pr-9 py-2 bg-gray-100 text-sm text-gray-900 rounded-full` |
| 242 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 259 | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF1A6C] flex` |
| 243 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 288 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 244 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 306 | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-` |
| 245 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 357 | `? 'bg-[#FF1A6C]/20 text-[#FF6BA3]'` |
| 246 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 413 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 247 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 435 | `<div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-[3px] bg-gradient-to-tr` |
| 248 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 478 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-amber-400 tran` |
| 249 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 608 | `className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#` |
| 250 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 781 | `className="mt-0.5 accent-[#FF1A6C]"` |
| 251 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 887 | `<div className="w-full max-w-md rounded-3xl bg-[#15072E] border border-[#FF1A6C]` |
| 252 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 900 | `className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#EC4899]` |
| 253 | `apps/web/components/earning-identity/EarningIdentityScreen.tsx` | `EarningIdentityScreen` | `#FF1A6C` | 912 | `className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 ` |
| 254 | `apps/web/components/earning-identity/IdentityDocumentSection.tsx` | `IdentityDocumentSection` | `#FF1A6C` | 159 | `<div className="w-11 h-11 rounded-2xl bg-[#FF1A6C]/15 border border-[#FF1A6C]/35` |
| 255 | `apps/web/components/earning-identity/IdentityDocumentSection.tsx` | `IdentityDocumentSection` | `#FF1A6C` | 173 | `className="px-4 py-2 rounded-full bg-[#FF1A6C] hover:brightness-110 text-white t` |
| 256 | `apps/web/components/earning-identity/IdentityDocumentSection.tsx` | `IdentityDocumentSection` | `#FF1A6C` | 288 | `? 'bg-[#280F50] border-[#FF1A6C] shadow-glow-pink'` |
| 257 | `apps/web/components/earning-identity/IdentityHelpSection.tsx` | `IdentityHelpSection` | `#FF1A6C` | 50 | `<div className="w-8 h-8 rounded-xl bg-[#FF1A6C]/15 border border-[#FF1A6C]/35 fl` |
| 258 | `apps/web/components/earning-identity/IdentityHelpSection.tsx` | `IdentityHelpSection` | `#FF1A6C` | 94 | `<div className="rounded-2xl bg-gradient-to-r from-[#220B42] to-[#16072E] border ` |
| 259 | `apps/web/components/earning-identity/IdentityHelpSection.tsx` | `IdentityHelpSection` | `#FF1A6C` | 107 | `className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-ful` |
| 260 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 132 | `className="bg-[#1B0B38] border-purple-400/25 focus:border-[#FF1A6C]"` |
| 261 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 150 | `className="w-full bg-[#1B0B38] text-white text-sm rounded-xl pl-10 pr-4 py-2.5 b` |
| 262 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 177 | `className="bg-[#1B0B38] border-purple-400/25 focus:border-[#FF1A6C] [color-schem` |
| 263 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 200 | `className="w-full bg-[#1B0B38] text-white text-sm rounded-xl pl-10 pr-4 py-2.5 b` |
| 264 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 239 | `className="bg-[#1B0B38] border-purple-400/25 focus:border-[#FF1A6C]"` |
| 265 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 255 | `className="bg-[#1B0B38] border-purple-400/25 focus:border-[#FF1A6C]"` |
| 266 | `apps/web/components/earning-identity/PersonalIdentityForm.tsx` | `PersonalIdentityForm` | `#FF1A6C` | 271 | `className="bg-[#1B0B38] border-purple-400/25 focus:border-[#FF1A6C]"` |
| 267 | `apps/web/components/earning-identity/VerificationProgressTracker.tsx` | `VerificationProgressTracker` | `#FF1A6C` | 91 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#EC4899] to-` |
| 268 | `apps/web/components/earning-identity/VerificationProgressTracker.tsx` | `VerificationProgressTracker` | `#FF1A6C` | 111 | `? 'bg-[#260E4B] border-[#FF1A6C] shadow-glow-pink'` |
| 269 | `apps/web/components/earning-identity/VerificationProgressTracker.tsx` | `VerificationProgressTracker` | `#FF1A6C` | 122 | `? 'bg-[#FF1A6C] text-white'` |
| 270 | `apps/web/components/earning-identity/VerificationStatusPanel.tsx` | `VerificationStatusPanel` | `#FF1A6C` | 96 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#EC4899] to-` |
| 271 | `apps/web/components/earning-identity/VerificationStatusPanel.tsx` | `VerificationStatusPanel` | `#FF1A6C` | 223 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] border-[#FF4D8D] text-white shad` |
| 272 | `apps/web/components/earning-identity/mockEarningIdentityData.ts` | `mockEarningIdentityData` | `#FF1A6C` | 118 | `const accent = side === 'Front' ? '#FF1A6C' : '#A855F7';` |
| 273 | `apps/web/components/event-leaderboard/EventDetailsView.tsx` | `EventDetailsView` | `#FF1A6C` | 156 | `className="bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] shadow-glow-pink"` |
| 274 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 232 | `<span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FF1A6C]/` |
| 275 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 273 | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF1A6C] flex` |
| 276 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 300 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 277 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 318 | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-` |
| 278 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 485 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 279 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 584 | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white'` |
| 280 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 666 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 281 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 788 | `<span className="hidden sm:inline-block px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/` |
| 282 | `apps/web/components/event-leaderboard/EventLeaderboardScreen.tsx` | `EventLeaderboardScreen` | `#FF1A6C` | 830 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#F43F5E] to-` |
| 283 | `apps/web/components/event-leaderboard/FeaturedEventCard.tsx` | `FeaturedEventCard` | `#FF1A6C` | 23 | `classes: 'bg-[#FF1A6C]/20 border-[#FF2E74]/50 text-pink-200',` |
| 284 | `apps/web/components/event-leaderboard/FeaturedEventCard.tsx` | `FeaturedEventCard` | `#FF1A6C` | 143 | `className="bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] shadow-glow-pink"` |
| 285 | `apps/web/components/event-leaderboard/MyEventRankingCard.tsx` | `MyEventRankingCard` | `#FF1A6C` | 56 | `className="px-2.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C]/45` |
| 286 | `apps/web/components/event-leaderboard/ParticipantDetailView.tsx` | `ParticipantDetailView` | `#FF1A6C` | 193 | `className="bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] shadow-glow-pink"` |
| 287 | `apps/web/components/event-leaderboard/mockEventLeaderboardData.ts` | `mockEventLeaderboardData` | `#FF1A6C` | 475 | `'#FF1A6C',` |
| 288 | `apps/web/components/fan-club/FanBadgePreviewModal.tsx` | `FanBadgePreviewModal` | `#FF1A6C` | 63 | `<div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF1A6C] to-[#792` |
| 289 | `apps/web/components/fan-club/FanClubProfileView.tsx` | `FanClubProfileView` | `#FF1A6C` | 219 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] text-white shadow-glow-pink'` |
| 290 | `apps/web/components/fan-club/FanClubProfileView.tsx` | `FanClubProfileView` | `#FF1A6C` | 258 | `className="w-full max-w-xs py-3 px-6 rounded-full bg-gradient-to-r from-[#FF1A6C` |
| 291 | `apps/web/components/fan-club/FanClubProfileView.tsx` | `FanClubProfileView` | `#FF1A6C` | 468 | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 text-[9px] font-bold` |
| 292 | `apps/web/components/fan-club/FanClubProfileView.tsx` | `FanClubProfileView` | `#FF1A6C` | 542 | `<span className="px-2 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C` |
| 293 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 206 | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 294 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 222 | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white shadow-glow-pink'` |
| 295 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 332 | `className="px-7 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#EC4899]` |
| 296 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 379 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] border-transparent text-white sh` |
| 297 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 446 | `? 'bg-[#200D42] border-[#FF1A6C]/60 shadow-lg'` |
| 298 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 502 | `: 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] text-white shadow-sm hover:brigh` |
| 299 | `apps/web/components/fan-club/FanClubScreen.tsx` | `FanClubScreen` | `#FF1A6C` | 577 | `className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full ` |
| 300 | `apps/web/components/fan-club/mockFanClubData.ts` | `mockFanClubData` | `#FF1A6C` | 29 | `avatarColor: 'from-[#FF1A6C] to-[#7928CA]',` |
| 301 | `apps/web/components/homepage/HeroSection.tsx` | `HeroSection` | `#FF1A6C` | 137 | `<stop stopColor="#FF1A6C" />` |
| 302 | `apps/web/components/host-rankings/HostRankingDetailView.tsx` | `HostRankingDetailView` | `#FF1A6C` | 193 | `className="bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] hover:opacity-95 shadow-` |
| 303 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 183 | `<span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FF1A6C]/` |
| 304 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 223 | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF1A6C] flex` |
| 305 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 250 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 306 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 268 | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-` |
| 307 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 414 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 308 | `apps/web/components/host-rankings/HostRankingsScreen.tsx` | `HostRankingsScreen` | `#FF1A6C` | 592 | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/25 border border-[#FF1A` |
| 309 | `apps/web/components/host-rankings/MyRankingCard.tsx` | `MyRankingCard` | `#FF1A6C` | 55 | `className="px-2.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C]/45` |
| 310 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 142 | `<div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]/25 to-[#7` |
| 311 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 218 | `? 'bg-[#FF1A6C] animate-pulse'` |
| 312 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 403 | `? 'bg-gradient-to-br from-[#FF1A6C] via-[#E11D84] to-[#A21CAF] text-white rounde` |
| 313 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 468 | `className="w-8 h-8 rounded-xl bg-[#25124B] hover:bg-[#FF1A6C]/30 text-base flex ` |
| 314 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 534 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 315 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 551 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 316 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 565 | `className="flex-1 min-w-0 bg-[#0F0522] hover:bg-[#14072C] focus:bg-[#160830] tex` |
| 317 | `apps/web/components/inbox/ChatWindow.tsx` | `ChatWindow` | `#FF1A6C` | 573 | `className="px-4 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#D946EF]` |
| 318 | `apps/web/components/inbox/ChatsListPanel.tsx` | `ChatsListPanel` | `#FF1A6C` | 93 | `? 'bg-gradient-to-r from-[#FF1A6C]/20 via-[#7928CA]/20 to-transparent border bor` |
| 319 | `apps/web/components/inbox/ChatsListPanel.tsx` | `ChatsListPanel` | `#FF1A6C` | 142 | `className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#FF1A6C] text-white text-[11` |
| 320 | `apps/web/components/inbox/ContactsTabPanel.tsx` | `ContactsTabPanel` | `#FF1A6C` | 67 | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 321 | `apps/web/components/inbox/ContactsTabPanel.tsx` | `ContactsTabPanel` | `#FF1A6C` | 167 | `className="px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold b` |
| 322 | `apps/web/components/inbox/InboxAvatar.tsx` | `InboxAvatar` | `#FF1A6C` | 14 | `pink: 'from-[#FF1A6C] via-[#EC4899] to-[#D946EF]',` |
| 323 | `apps/web/components/inbox/InboxAvatar.tsx` | `InboxAvatar` | `#FF1A6C` | 16 | `purple: 'from-[#9333EA] via-[#A855F7] to-[#FF1A6C]',` |
| 324 | `apps/web/components/inbox/InboxAvatar.tsx` | `InboxAvatar` | `#FF1A6C` | 81 | `? 'bg-[#FF1A6C] animate-pulse'` |
| 325 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 362 | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 326 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 395 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 327 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 413 | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white shadow-glow-pink'` |
| 328 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 419 | `<span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#FF1A` |
| 329 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 527 | `<span className="px-2.5 py-1 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C` |
| 330 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 557 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 331 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 565 | `isActive ? 'bg-white text-[#FF1A6C]' : 'bg-[#FF1A6C] text-white'` |
| 332 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 578 | `<div className="mt-3 px-3 py-1.5 rounded-full bg-[#FF1A6C]/15 border border-[#FF` |
| 333 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 717 | `className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[#9333EA] f` |
| 334 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 725 | `className="flex flex-col items-center gap-1 text-[#FF1A6C]"` |
| 335 | `apps/web/components/inbox/InboxScreen.tsx` | `InboxScreen` | `#FF1A6C` | 745 | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg` |
| 336 | `apps/web/components/inbox/ProfilePreviewModal.tsx` | `ProfilePreviewModal` | `#FF1A6C` | 30 | `pink: 'from-[#FF1A6C] via-[#EC4899] to-[#7928CA]',` |
| 337 | `apps/web/components/inbox/ProfilePreviewModal.tsx` | `ProfilePreviewModal` | `#FF1A6C` | 32 | `purple: 'from-[#9333EA] via-[#A855F7] to-[#FF1A6C]',` |
| 338 | `apps/web/components/inbox/ProfilePreviewModal.tsx` | `ProfilePreviewModal` | `#FF1A6C` | 76 | `? 'bg-[#FF1A6C] animate-pulse'` |
| 339 | `apps/web/components/inbox/ProfilePreviewModal.tsx` | `ProfilePreviewModal` | `#FF1A6C` | 93 | `<span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF1A6C]/1` |
| 340 | `apps/web/components/inbox/ProfilePreviewModal.tsx` | `ProfilePreviewModal` | `#FF1A6C` | 108 | `<Users className="w-3 h-3 text-[#FF1A6C]" /> Followers` |
| 341 | `apps/web/components/inbox/ReportBlockModal.tsx` | `ReportBlockModal` | `#FF1A6C` | 99 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-white'` |
| 342 | `apps/web/components/inbox/ReportBlockModal.tsx` | `ReportBlockModal` | `#FF1A6C` | 113 | `className="rounded border-white/20 accent-[#FF1A6C]"` |
| 343 | `apps/web/components/inbox/RequestsTabPanel.tsx` | `RequestsTabPanel` | `#FF1A6C` | 54 | `className="relative rounded-2xl bg-[#180B33]/95 border border-purple-400/20 p-3.` |
| 344 | `apps/web/components/inbox/RequestsTabPanel.tsx` | `RequestsTabPanel` | `#FF1A6C` | 137 | `className="flex-1 min-w-[100px] py-1.5 px-3 rounded-full text-xs font-bold bg-gr` |
| 345 | `apps/web/components/invites/InviteContactsPanel.tsx` | `InviteContactsPanel` | `#FF1A6C` | 137 | `? 'bg-[#28124F] border-[#FF1A6C]/65 shadow-sm'` |
| 346 | `apps/web/components/invites/InviteContactsPanel.tsx` | `InviteContactsPanel` | `#FF1A6C` | 181 | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white'` |
| 347 | `apps/web/components/invites/InviteDetailView.tsx` | `InviteDetailView` | `#FF1A6C` | 51 | `<div className="w-14 h-14 rounded-2xl bg-[#FF1A6C]/20 border border-[#FF1A6C]/35` |
| 348 | `apps/web/components/invites/InviteHistoryPanel.tsx` | `InviteHistoryPanel` | `#FF1A6C` | 200 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 349 | `apps/web/components/invites/InviteHistoryPanel.tsx` | `InviteHistoryPanel` | `#FF1A6C` | 239 | `? 'bg-[#251049] border-[#FF1A6C]/65 shadow-glow-pink'` |
| 350 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 80 | `accentClass: 'text-[#FF1A6C]',` |
| 351 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 234 | `<div className="w-12 h-12 rounded-2xl mx-auto bg-[#FF1A6C]/15 border border-[#FF` |
| 352 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 252 | `className="px-7 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#EC4899]` |
| 353 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 293 | `: 'text-[#FF4D8D] hover:bg-[#FF1A6C]/15'` |
| 354 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 321 | `className="px-3 py-1 rounded-full bg-[#FF1A6C]/20 hover:bg-[#FF1A6C] border bord` |
| 355 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 347 | `<div className="w-11 h-11 rounded-full bg-[#26124A] group-hover:bg-[#341963] bor` |
| 356 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 406 | `className="w-full rounded-2xl bg-[#0F0521] border border-[#FF1A6C]/45 focus:bord` |
| 357 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 443 | `className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#D946EF]` |
| 358 | `apps/web/components/invites/InviteSharePanel.tsx` | `InviteSharePanel` | `#FF1A6C` | 541 | `className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-t` |
| 359 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 188 | `<div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF1A6C] to-[#9333EA]` |
| 360 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 194 | `<span className="px-1.5 py-0.5 rounded-md bg-[#FF1A6C]/20 border border-[#FF1A6C` |
| 361 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 297 | `<div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF1A6C] to-[#9333` |
| 362 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 324 | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 363 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 339 | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 364 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 354 | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 365 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 445 | `className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[#9333EA] f` |
| 366 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 458 | `className="flex flex-col items-center gap-0.5 text-[#FF1A6C]"` |
| 367 | `apps/web/components/invites/InvitesScreen.tsx` | `InvitesScreen` | `#FF1A6C` | 470 | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg` |
| 368 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 501 | `<span className="w-2 h-2 rounded-full bg-[#FF1A6C] animate-pulse" />` |
| 369 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 524 | `<div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-[#FF1A6C` |
| 370 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 546 | `<div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gra` |
| 371 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 568 | `<div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden relative ring` |
| 372 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 585 | `: 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white hover:brightness-110'` |
| 373 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 708 | `<div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden relative ` |
| 374 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 724 | `className="w-1 rounded-full bg-gradient-to-t from-[#FF1A6C] to-pink-300 animate-` |
| 375 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 802 | `className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#FF4D8D] ` |
| 376 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 822 | `className="w-8 h-8 rounded-full bg-[#FF1A6C] disabled:bg-white/20 text-white fle` |
| 377 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 929 | `className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] dis` |
| 378 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 998 | `? 'bg-[#FF1A6C] text-white shadow-sm'` |
| 379 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 1020 | `? 'bg-gradient-to-b from-pink-600/30 to-purple-600/30 border-2 border-[#FF1A6C] ` |
| 380 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 1026 | `<div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#FF1A6C] tex` |
| 381 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 1062 | `? 'bg-[#FF1A6C] text-white'` |
| 382 | `apps/web/components/live/ViewerRoomScreen.tsx` | `ViewerRoomScreen` | `#FF1A6C` | 1103 | `className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#E0125C]` |
| 383 | `apps/web/components/navigation/WebHeader.tsx` | `WebHeader` | `#FF1A6C` | 83 | `className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#FF1A` |
| 384 | `apps/web/components/new-host-pack/LearningStepDetailView.tsx` | `LearningStepDetailView` | `#FF1A6C` | 124 | `: 'bg-[#FF1A6C]/20 border-[#FF1A6C]/45 text-[#FF85B3]'` |
| 385 | `apps/web/components/new-host-pack/LearningStepDetailView.tsx` | `LearningStepDetailView` | `#FF1A6C` | 166 | `<span className="w-5 h-5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C]/40` |
| 386 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 181 | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF1A6C] flex` |
| 387 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 208 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 388 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 226 | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-` |
| 389 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 353 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 390 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 577 | `? 'bg-[#FF1A6C]/20 text-[#FF85B3]'` |
| 391 | `apps/web/components/new-host-pack/NewHostPackScreen.tsx` | `NewHostPackScreen` | `#FF1A6C` | 594 | `className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-ful` |
| 392 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 75 | `className="rounded-2xl bg-[#130728] border border-[#FF1A6C]/30 p-3.5 space-y-1"` |
| 393 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 89 | `className="rounded-3xl bg-gradient-to-r from-[#1D0B3B] to-[#130728] border borde` |
| 394 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 92 | `<div className="w-11 h-11 rounded-2xl bg-[#FF1A6C]/20 border border-[#FF1A6C]/40` |
| 395 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 136 | `className="text-left rounded-3xl bg-[#130728] hover:bg-[#1B0A38] border border-p` |
| 396 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 163 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-amber-300 tran` |
| 397 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 231 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-amber-300 tran` |
| 398 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 247 | `className="px-3 py-1.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C]/45 t` |
| 399 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 270 | `isDone ? 'border-emerald-400/30' : 'border-purple-400/20 hover:border-[#FF1A6C]/` |
| 400 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 289 | `: 'bg-[#FF1A6C]/20 border-[#FF1A6C]/40 text-[#FF85B3]'` |
| 401 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 402 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-amber-300 tran` |
| 402 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 423 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] to-amber-300"` |
| 403 | `apps/web/components/new-host-pack/StarterPackSections.tsx` | `StarterPackSections` | `#FF1A6C` | 440 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 404 | `apps/web/components/new-host-pack/WelcomeHeroCard.tsx` | `WelcomeHeroCard` | `#FF1A6C` | 49 | `<div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-[#FF1A6C] ` |
| 405 | `apps/web/components/new-host-pack/WelcomeHeroCard.tsx` | `WelcomeHeroCard` | `#FF1A6C` | 73 | `className="px-3 py-1 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C]/45 tex` |
| 406 | `apps/web/components/new-host-pack/WelcomeHeroCard.tsx` | `WelcomeHeroCard` | `#FF1A6C` | 82 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#EC4899] to-` |
| 407 | `apps/web/components/notices/NoticeCard.tsx` | `NoticeCard` | `#FF1A6C` | 29 | `? 'bg-gradient-to-br from-[#230E48] via-[#1A0B36] to-[#140729] border-[#FF1A6C]/` |
| 408 | `apps/web/components/notices/NoticeCard.tsx` | `NoticeCard` | `#FF1A6C` | 33 | `? 'bg-[#180A33] border-purple-400/30 hover:border-[#FF1A6C]/50'` |
| 409 | `apps/web/components/notices/NoticeCard.tsx` | `NoticeCard` | `#FF1A6C` | 61 | `<span className="w-2.5 h-2.5 rounded-full bg-[#FF1A6C] shadow-glow-pink" />` |
| 410 | `apps/web/components/notices/NoticeDetailView.tsx` | `NoticeDetailView` | `#FF1A6C` | 37 | `<div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]/25 to-[#7` |
| 411 | `apps/web/components/notices/NoticeDetailView.tsx` | `NoticeDetailView` | `#FF1A6C` | 70 | `<div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FF1A6C] to-[#7928C` |
| 412 | `apps/web/components/notices/NoticeDetailView.tsx` | `NoticeDetailView` | `#FF1A6C` | 141 | `: 'bg-[#FF1A6C]/15 text-[#FF4D8D] border border-[#FF1A6C]/35'` |
| 413 | `apps/web/components/notices/NoticeStyleBadge.tsx` | `NoticeStyleBadge` | `#FF1A6C` | 37 | `pillClass: 'bg-[#3D123D] text-[#FF4D8D] border-[#FF1A6C]/35',` |
| 414 | `apps/web/components/notices/NoticeStyleBadge.tsx` | `NoticeStyleBadge` | `#FF1A6C` | 38 | `iconBg: 'bg-[#FF1A6C]/15 text-[#FF4D8D]',` |
| 415 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 221 | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 416 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 251 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 417 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 266 | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white shadow-glow-pink'` |
| 418 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 272 | `<span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#FF1A` |
| 419 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 385 | `className="px-3 py-1.5 rounded-full bg-[#FF1A6C]/20 hover:bg-[#FF1A6C]/30 border` |
| 420 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 419 | `: 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 421 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 459 | `? 'bg-[#FF1A6C] text-white border-[#FF1A6C] shadow-glow-pink'` |
| 422 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 516 | `className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[#9333EA] f` |
| 423 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 520 | `<Link href="/inbox" className="flex flex-col items-center gap-1 text-[#FF1A6C]">` |
| 424 | `apps/web/components/notices/SystemNoticesScreen.tsx` | `SystemNoticesScreen` | `#FF1A6C` | 535 | `className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 ` |
| 425 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 24 | `pink: 'from-[#FF1A6C] via-[#EC4899] to-[#9333EA]',` |
| 426 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 50 | `iconColor: 'text-[#FF1A6C]',` |
| 427 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 51 | `boxBg: 'bg-[#281247] border-[#FF1A6C]/35',` |
| 428 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 122 | `? 'bg-[#251049] border-[#FF1A6C]/70 shadow-glow-pink'` |
| 429 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 124 | `? 'bg-[#1B0C36]/95 border-[#FF1A6C]/35 hover:border-[#FF1A6C]/60 shadow-lg'` |
| 430 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 150 | `className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#FF1A6C] border` |
| 431 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 167 | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 text-[9px] font-bold` |
| 432 | `apps/web/components/notifications/NotificationCard.tsx` | `NotificationCard` | `#FF1A6C` | 193 | `: 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-sm hover:brigh` |
| 433 | `apps/web/components/notifications/NotificationDetailView.tsx` | `NotificationDetailView` | `#FF1A6C` | 50 | `<div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF1A6C]/25 to-[#7` |
| 434 | `apps/web/components/notifications/NotificationDetailView.tsx` | `NotificationDetailView` | `#FF1A6C` | 99 | `<span className="px-2 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C` |
| 435 | `apps/web/components/notifications/NotificationDetailView.tsx` | `NotificationDetailView` | `#FF1A6C` | 159 | `: 'bg-[#FF1A6C]/20 border-[#FF1A6C]/45 text-[#FF6BA3]'` |
| 436 | `apps/web/components/notifications/NotificationDetailView.tsx` | `NotificationDetailView` | `#FF1A6C` | 206 | `<blockquote className="rounded-xl bg-[#1E0E3B] border-l-2 border-[#FF1A6C] px-3.` |
| 437 | `apps/web/components/notifications/NotificationDetailView.tsx` | `NotificationDetailView` | `#FF1A6C` | 291 | `className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-t` |
| 438 | `apps/web/components/notifications/NotificationPreviewModals.tsx` | `NotificationPreviewModals` | `#FF1A6C` | 209 | `className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-t` |
| 439 | `apps/web/components/notifications/NotificationSettingsModal.tsx` | `NotificationSettingsModal` | `#FF1A6C` | 100 | `<div className="w-8 h-8 rounded-xl bg-[#FF1A6C]/20 border border-[#FF1A6C]/35 fl` |
| 440 | `apps/web/components/notifications/NotificationSettingsModal.tsx` | `NotificationSettingsModal` | `#FF1A6C` | 146 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] border-[#FF6BA3]/50 shadow-glow-` |
| 441 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 397 | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 442 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 421 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 443 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 437 | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white shadow-glow-pink'` |
| 444 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 443 | `<span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#FF1A` |
| 445 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 576 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C]/45 text-[#FF6BA3] hover:bg-[#FF1A6C] hover:t` |
| 446 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 592 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C]/45 text-[#FF6BA3]'` |
| 447 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 654 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 448 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 664 | `? 'bg-white text-[#FF1A6C]'` |
| 449 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 665 | `: 'bg-[#FF1A6C]/25 text-[#FF6BA3]'` |
| 450 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 787 | `className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[#9333EA] f` |
| 451 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 800 | `className="flex flex-col items-center gap-0.5 text-[#FF1A6C]"` |
| 452 | `apps/web/components/notifications/NotificationsScreen.tsx` | `NotificationsScreen` | `#FF1A6C` | 812 | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg` |
| 453 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 174 | `<div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF1768] to-[#00E5F` |
| 454 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 200 | `<Flame className="w-10 h-10 text-[#FF1768] mx-auto" />` |
| 455 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 208 | `className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF1768] to-[#D91656] fon` |
| 456 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 250 | `<Clock className="w-4 h-4 text-[#FF1768]" /> {battle.remainingSeconds}s` |
| 457 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 260 | `const colors = ['bg-[#FF1768]', 'bg-[#00E5FF]', 'bg-[#FFB800]', 'bg-[#8B5CF6]'];` |
| 458 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 276 | `isSel ? 'border-[#FF1768] shadow-lg shadow-[#FF1768]/20' : 'border-white/10'` |
| 459 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 321 | `className="px-5 py-2 rounded-lg bg-[#FF1768] disabled:opacity-40 text-sm font-bo` |
| 460 | `apps/web/components/pk/PKFourHostArena.tsx` | `PKFourHostArena` | `#FF1768` | 334 | `className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#FF1768] to-[#D91656] f` |
| 461 | `apps/web/components/poppo/PoppoLogo.tsx` | `PoppoLogo` | `#FF1A6C` | 26 | `<div className={`${boxDimensions} bg-gradient-to-tr from-[#FF1A6C] via-[#FFB800]` |
| 462 | `apps/web/components/poppo/PoppoLogo.tsx` | `PoppoLogo` | `#FF1A6C` | 27 | `<div className={`w-full h-full bg-gradient-to-br from-[#FF1A6C] to-[#5653FE] ${i` |
| 463 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 193 | `<div className="absolute top-0 left-12 right-12 h-[2px] bg-gradient-to-r from-tr` |
| 464 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 209 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 465 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 220 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] text-white shadow-sm'` |
| 466 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 233 | `<div className="absolute inset-0 bg-[#FF1A6C] blur-md opacity-60 rounded-full" /` |
| 467 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 235 | `className="relative w-12 h-12 text-[#FF1A6C] transform hover:scale-105 transitio` |
| 468 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 351 | `<feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#FF1A6C" floodOpacity="` |
| 469 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 395 | `? 'border-[#FF1A6C]/60 bg-[#FF1A6C]/[0.06]'` |
| 470 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 408 | `? 'bg-gradient-to-tr from-[#FF1A6C] to-[#C026D3] border-transparent shadow-[0_0_` |
| 471 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 460 | `? 'border-[#FF1A6C]/60 bg-[#FF1A6C]/[0.06]'` |
| 472 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 473 | `? 'bg-gradient-to-tr from-[#FF1A6C] to-[#C026D3] border-transparent shadow-[0_0_` |
| 473 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 575 | `? 'opacity-70 cursor-not-allowed bg-gradient-to-r from-[#FF1A6C] to-[#E0125C]'` |
| 474 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 576 | `: 'bg-gradient-to-r from-[#FF1A6C] via-[#FF2E80] to-[#E0125C] shadow-[0_8px_25px` |
| 475 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 651 | `className="w-full py-3.5 px-6 rounded-full font-bold text-sm sm:text-base text-w` |
| 476 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 683 | `<span className="w-2.5 h-2.5 rounded-full bg-[#FF1A6C]" />` |
| 477 | `apps/web/components/poppo/PoppoTermsGate.tsx` | `PoppoTermsGate` | `#FF1A6C` | 755 | `className="py-2 px-5 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#E0125C] t` |
| 478 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 8 | `<div className="w-full max-w-sm mx-auto rounded-3xl bg-[#0B0E17] border border-[` |
| 479 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 10 | `<div className="absolute -top-12 -right-12 w-36 h-36 bg-[#FF1A6C]/20 rounded-ful` |
| 480 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 15 | `<div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF1A6C] to-[#7038` |
| 481 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 33 | `<div className="w-full aspect-square rounded-xl bg-[#FF1A6C] shadow-md shadow-[#` |
| 482 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 82 | `<button className="h-10 px-4 rounded-full bg-[#FF1A6C] hover:bg-[#E0125C] text-w` |
| 483 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 85 | `<button className="h-10 px-4 rounded-full bg-transparent hover:bg-[#FF1A6C]/10 t` |
| 484 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 95 | `<div className="flex flex-col items-center gap-1 text-white/80 hover:text-[#FF1A` |
| 485 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 99 | `<div className="flex flex-col items-center gap-1 text-white/80 hover:text-[#FF1A` |
| 486 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 103 | `<div className="flex flex-col items-center gap-1 text-white/80 hover:text-[#FF1A` |
| 487 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 107 | `<div className="flex flex-col items-center gap-1 text-white/80 hover:text-[#FF1A` |
| 488 | `apps/web/components/references/DesignSystemReferenceCard.tsx` | `DesignSystemReferenceCard` | `#FF1A6C` | 111 | `<div className="flex flex-col items-center gap-1 text-white/80 hover:text-[#FF1A` |
| 489 | `apps/web/components/square/SquareCreatePreviewModal.tsx` | `SquareCreatePreviewModal` | `#FF1A6C` | 63 | `className="w-full bg-[#0C041C] text-white placeholder:text-purple-200/45 text-sm` |
| 490 | `apps/web/components/square/SquareCreatePreviewModal.tsx` | `SquareCreatePreviewModal` | `#FF1A6C` | 71 | `className="accent-[#FF1A6C] rounded"` |
| 491 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 280 | `<div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF1A6C] to-[#9333` |
| 492 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 309 | `className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#D946EF] t` |
| 493 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 350 | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 494 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 526 | `? 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 495 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 665 | `<div className="rounded-3xl bg-gradient-to-br from-[#230B45] to-[#130627] border` |
| 496 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 676 | `className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#` |
| 497 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 706 | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg` |
| 498 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 728 | `className="rounded-2xl bg-[#170931] border border-purple-400/20 hover:border-[#F` |
| 499 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 745 | `<span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#FF1A` |
| 500 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 774 | `className="text-[10px] font-bold text-[#FF4D8D] bg-[#FF1A6C]/10 px-2 py-0.5 roun` |
| 501 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 830 | `<div className="w-11 h-11 rounded-full overflow-hidden bg-[#241046] border-2 bor` |
| 502 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 843 | `? 'bg-[#FF1A6C]'` |
| 503 | `apps/web/components/square/SquareDiscoveryScreen.tsx` | `SquareDiscoveryScreen` | `#FF1A6C` | 871 | `: 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 504 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 534 | `Popo <span className="text-[#FF1A6C]">Live</span>` |
| 505 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 563 | `className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient` |
| 506 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 576 | `? 'bg-[#FF1A6C]/20 border-[#FF1A6C] text-[#FF4D8D]'` |
| 507 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 591 | `? 'bg-[#FF1A6C] border-[#FF1A6C] text-white shadow-glow-pink'` |
| 508 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 746 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 509 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 867 | `<div className="rounded-3xl bg-gradient-to-br from-[#230B45] to-[#130627] border` |
| 510 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 875 | `className="mt-3.5 w-full py-2 px-4 rounded-full bg-gradient-to-r from-[#FF1A6C] ` |
| 511 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 958 | `: 'bg-[#FF1A6C] text-white'` |
| 512 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 981 | `<Link href="/square" className="flex flex-col items-center gap-1 text-[#FF1A6C]"` |
| 513 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 989 | `className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[#9333EA] f` |
| 514 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 1102 | `<div className="w-16 h-16 rounded-full bg-[#FF1A6C] flex items-center justify-ce` |
| 515 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 1127 | `idx === mediaPreview.imageIndex ? 'border-[#FF1A6C]' : 'border-white/15 opacity-` |
| 516 | `apps/web/components/square/SquareFeedScreen.tsx` | `SquareFeedScreen` | `#FF1A6C` | 1145 | `className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 ` |
| 517 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 44 | `pink: 'from-[#FF1A6C] to-[#EC4899]',` |
| 518 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 46 | `purple: 'from-[#9333EA] to-[#FF1A6C]',` |
| 519 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 150 | `: 'bg-[#FF1A6C]/20 hover:bg-[#FF1A6C] text-[#FF4D8D] hover:text-white border bor` |
| 520 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 334 | `<span className="px-2 py-0.5 rounded-full bg-[#FF1A6C] text-white font-mono text` |
| 521 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 355 | `<div className="w-14 h-14 rounded-full bg-[#FF1A6C]/90 text-white flex items-cen` |
| 522 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 364 | `<span className="px-2.5 py-1 rounded-full bg-[#FF1A6C] text-white font-mono text` |
| 523 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 376 | `className="mt-3.5 block w-full py-5 px-4 rounded-2xl bg-gradient-to-r from-[#230` |
| 524 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 393 | `post.isLiked ? 'text-[#FF1A6C]' : 'text-purple-200/70 hover:text-white'` |
| 525 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 396 | `<Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${post.isLiked ? 'fill-[#FF1A6C]' :` |
| 526 | `apps/web/components/square/SquarePostCard.tsx` | `SquarePostCard` | `#FF1A6C` | 425 | `className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/5 hove` |
| 527 | `apps/web/components/square/SquarePostDetailScreen.tsx` | `SquarePostDetailScreen` | `#FF1A6C` | 517 | `<div className="w-14 h-14 rounded-full overflow-hidden bg-[#241046] border-2 bor` |
| 528 | `apps/web/components/square/SquarePostDetailScreen.tsx` | `SquarePostDetailScreen` | `#FF1A6C` | 558 | `: 'bg-[#FF1A6C] text-white shadow-glow-pink'` |
| 529 | `apps/web/components/square/SquarePostDetailScreen.tsx` | `SquarePostDetailScreen` | `#FF1A6C` | 667 | `<div className="w-16 h-16 rounded-full bg-[#FF1A6C] flex items-center justify-ce` |
| 530 | `apps/web/components/square/SquarePostDetailScreen.tsx` | `SquarePostDetailScreen` | `#FF1A6C` | 686 | `className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg` |
| 531 | `apps/web/components/square/SquareShareReportModal.tsx` | `SquareShareReportModal` | `#FF1A6C` | 52 | `className="px-3 py-1 rounded-full bg-[#FF1A6C] text-white text-xs font-bold shri` |
| 532 | `apps/web/components/square/SquareWebNavbar.tsx` | `SquareWebNavbar` | `#FF1A6C` | 55 | `<div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF1A6C] to-[#9333EA]` |
| 533 | `apps/web/components/square/SquareWebNavbar.tsx` | `SquareWebNavbar` | `#FF1A6C` | 61 | `<span className="px-1.5 py-0.5 rounded-md bg-[#FF1A6C]/20 border border-[#FF1A6C` |
| 534 | `apps/web/components/square/SquareWebNavbar.tsx` | `SquareWebNavbar` | `#FF1A6C` | 80 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 535 | `apps/web/components/square/SquareWebNavbar.tsx` | `SquareWebNavbar` | `#FF1A6C` | 105 | `className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#FF1A` |
| 536 | `apps/web/components/square/squareLocalStore.ts` | `squareLocalStore` | `#FF1A6C` | 81 | `<stop offset="100%" stop-color="#FF1A6C"/>` |
| 537 | `apps/web/components/square/squareLocalStore.ts` | `squareLocalStore` | `#FF1A6C` | 85 | `<circle cx="650" cy="110" r="95" fill="#FF1A6C" fill-opacity="0.28"/>` |
| 538 | `apps/web/components/task-level/LevelCardList.tsx` | `LevelCardList` | `#FF1A6C` | 84 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 539 | `apps/web/components/task-level/LevelProgressHeroCard.tsx` | `LevelProgressHeroCard` | `#FF1A6C` | 63 | `className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FF1A6C]/20` |
| 540 | `apps/web/components/task-level/LevelProgressHeroCard.tsx` | `LevelProgressHeroCard` | `#FF1A6C` | 81 | `className="h-full rounded-full bg-gradient-to-r from-[#FF1A6C] via-[#EC4899] to-` |
| 541 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 145 | `<div className="w-8 h-8 rounded-full bg-[#1F0B3B] border-2 border-[#FF1A6C] flex` |
| 542 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 172 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 543 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 190 | `<span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-` |
| 544 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 315 | `<div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-[#FF1A6C] ` |
| 545 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 388 | `? 'bg-gradient-to-r from-[#FF1A6C] to-[#EC4899] text-white shadow-glow-pink'` |
| 546 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 529 | `? 'bg-[#FF1A6C]/20 text-[#FF85B3]'` |
| 547 | `apps/web/components/task-level/TaskLevelScreen.tsx` | `TaskLevelScreen` | `#FF1A6C` | 546 | `className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-ful` |
| 548 | `apps/web/components/task-level/mockTaskLevelData.ts` | `mockTaskLevelData` | `#FF1A6C` | 262 | `cardBorderClasses: 'border-[#FF1A6C]/50 bg-[#1B0939] shadow-glow-pink',` |
| 549 | `apps/web/components/task-level/mockTaskLevelData.ts` | `mockTaskLevelData` | `#FF1A6C` | 263 | `progressBarClasses: 'bg-gradient-to-r from-[#FF1A6C] via-[#EC4899] to-amber-300'` |
| 550 | `apps/web/components/ui/Badge.tsx` | `Badge` | `#FF1A6C` | 21 | `if (lvl >= 70) return 'from-[#FF1A6C] via-[#7928CA] to-[#00E5FF] text-white'; //` |
| 551 | `apps/web/components/ui/Badge.tsx` | `Badge` | `#FF1A6C` | 71 | `'inline-flex items-center gap-1.5 bg-gradient-to-r from-popo-live to-[#FF1A6C] t` |
| 552 | `apps/web/components/video-call/FutureVideoCallPreview.tsx` | `FutureVideoCallPreview` | `#FF1A6C` | 70 | `<span className="px-3 py-1 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C]/` |
| 553 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 14 | `<div className="w-14 h-14 rounded-2xl mx-auto bg-[#FF1A6C]/15 border border-[#FF` |
| 554 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 18 | `<div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF1` |
| 555 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 40 | `className="px-2 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C]/45 t` |
| 556 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 58 | `className="w-12 h-7 rounded-full bg-[#241344] border border-purple-300/25 p-1 fl` |
| 557 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 68 | `className="rounded-2xl bg-[#FF1A6C]/10 border border-[#FF1A6C]/35 px-3.5 py-2.5 ` |
| 558 | `apps/web/components/video-call/VideoCallDisabledBanner.tsx` | `VideoCallDisabledBanner` | `#FF1A6C` | 101 | `<span className="px-2.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A` |
| 559 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` | `VideoCallDisabledButton` | `#FF1A6C` | 39 | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A` |
| 560 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` | `VideoCallDisabledButton` | `#FF1A6C` | 54 | `<span className="px-2 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A6C` |
| 561 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` | `VideoCallDisabledButton` | `#FF1A6C` | 69 | `<span className="px-1.5 py-0.5 rounded-full bg-[#FF1A6C]/20 border border-[#FF1A` |
| 562 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` | `VideoCallDisabledButton` | `#FF1A6C` | 85 | `<div className="w-12 h-12 rounded-2xl mx-auto bg-[#FF1A6C]/15 border border-[#FF` |
| 563 | `apps/web/components/video-call/VideoCallDisabledButton.tsx` | `VideoCallDisabledButton` | `#FF1A6C` | 119 | `className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-t` |
| 564 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` | `VideoCallDisabledScreen` | `#FF1A6C` | 36 | `<div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF1A6C] to-[#9333EA]` |
| 565 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` | `VideoCallDisabledScreen` | `#FF1A6C` | 42 | `<span className="px-1.5 py-0.5 rounded-md bg-[#FF1A6C]/20 border border-[#FF1A6C` |
| 566 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` | `VideoCallDisabledScreen` | `#FF1A6C` | 67 | `<div className="w-11 h-11 rounded-2xl bg-[#261148] border border-[#FF1A6C]/40 fl` |
| 567 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` | `VideoCallDisabledScreen` | `#FF1A6C` | 116 | `className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[#9333EA] f` |
| 568 | `apps/web/components/video-call/VideoCallDisabledScreen.tsx` | `VideoCallDisabledScreen` | `#FF1A6C` | 129 | `className="flex flex-col items-center gap-0.5 text-[#FF1A6C]"` |
| 569 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 151 | `<div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF1A6C] to-[#9333EA]` |
| 570 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 180 | `className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF1A6C] to-[#E11D48] h` |
| 571 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 193 | `<div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-[#FF` |
| 572 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 195 | `<div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF1A6` |
| 573 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 289 | `<div className="p-4 rounded-2xl bg-gradient-to-br from-[#260C45] to-[#18062F] bo` |
| 574 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 291 | `<Smartphone className="w-4 h-4 text-[#FF1A6C]" />` |
| 575 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 299 | `className="w-full mt-2 py-2 rounded-xl bg-[#FF1A6C]/20 hover:bg-[#FF1A6C]/30 bor` |
| 576 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 328 | `? 'bg-[#FF1A6C] text-white'` |
| 577 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 341 | `<RefreshCw className="w-6 h-6 animate-spin text-[#FF1A6C]" />` |
| 578 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 372 | `? 'bg-[#FF1A6C]/20 text-[#FF6BA3]'` |
| 579 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 454 | `<div className="w-9 h-9 rounded-xl bg-[#FF1A6C]/20 border border-[#FF1A6C]/40 fl` |
| 580 | `apps/web/components/video-call/WebVideoCallDashboard.tsx` | `WebVideoCallDashboard` | `#FF1A6C` | 485 | `className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF1A6C] to-[#E11D48] ` |
