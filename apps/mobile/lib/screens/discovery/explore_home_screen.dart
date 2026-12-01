import 'package:flutter/material.dart';

import '../../theme/popo_theme.dart';
import '../../l10n/strings.dart';
import '../../design/design_fixtures.dart';
import '../../widgets/popo_empty_state.dart';
import '../../widgets/popo_error_state.dart';
import '../../widgets/popo_icon_button.dart';
import '../../api/api_config.dart';
import '../../models/discovery_room.dart';
import '../../repositories/discovery_repository.dart';
import 'country_chips.dart';
import 'room_card.dart';
import 'search_screen.dart';
import 'rankings_bottom_sheet.dart';
import '../recognition/recognition_screen.dart';
import '../live/go_live_gate_screen.dart';
import '../live/viewer_room_screen.dart';
import 'near_discovery_screen.dart';
import 'banners_carousel.dart';
import '../event_leaderboard/event_leaderboard_screen.dart';
import '../agency_management/agency_management_screen.dart';
import '../wallet/wallet_screen.dart';
import '../../widgets/popo_top_header.dart';
import '../notifications/notifications_screen.dart';
import '../gifts/gift_catalogue_screen.dart';

/// Complete Explore Home Screen (Phase 3 - D2 Prompt 1)
/// Fully wired with Popo Live D0 Fixture Data, 3 Discovery Tabs, Country Chips,
/// Honor Tile, Activity Center Tile, PK Ranking Banner, 8 Live Rooms, and Pink LIVE Button.
class ExploreHomeScreen extends StatefulWidget {
  const ExploreHomeScreen({super.key});

  @override
  State<ExploreHomeScreen> createState() => _ExploreHomeScreenState();
}

class _ExploreHomeScreenState extends State<ExploreHomeScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final ScrollController _scrollController = ScrollController();

  String _selectedCountry = 'ALL';

  // Live API discovery state
  bool _isLoadingExplore = false;
  String? _exploreError;
  List<DiscoveryRoom> _liveExploreRooms = [];

  bool _isLoadingFollowing = false;
  String? _followingError;
  List<DiscoveryRoom> _liveFollowingRooms = [];

  bool _isLoadingForYou = false;
  String? _forYouError;
  List<DiscoveryRoom> _liveForYouRooms = [];

  @override
  void initState() {
    super.initState();
    // Exactly 3 Discovery Tabs: 0: Following, 1: Explore (DEFAULT), 2: For You
    _tabController = TabController(length: 3, vsync: this, initialIndex: 1);
    _tabController.addListener(() {
      if (!_tabController.indexIsChanging) {
        setState(() {});
      }
    });

    if (ApiConfig.useLiveApi) {
      _loadLiveExplore();
      _loadLiveFollowing();
      _loadLiveForYou();
    }
  }

  Future<void> _loadLiveExplore({bool refresh = false, String? country}) async {
    if (!mounted) return;
    setState(() {
      _isLoadingExplore = true;
      _exploreError = null;
    });

    try {
      final rooms = await DiscoveryRepository.instance.fetchExplore(
        refresh: refresh,
        countryCode:
            country ?? (_selectedCountry == 'ALL' ? null : _selectedCountry),
      );
      if (mounted) {
        setState(() {
          _liveExploreRooms = rooms;
          _isLoadingExplore = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _exploreError = e.toString();
          _isLoadingExplore = false;
          _liveExploreRooms = [];
        });
      }
    }
  }

  Future<void> _loadLiveFollowing({bool refresh = false}) async {
    if (!mounted) return;
    setState(() {
      _isLoadingFollowing = true;
      _followingError = null;
    });

    try {
      final rooms =
          await DiscoveryRepository.instance.fetchFollowing(refresh: refresh);
      if (mounted) {
        setState(() {
          _liveFollowingRooms = rooms;
          _isLoadingFollowing = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _followingError = e.toString();
          _isLoadingFollowing = false;
          _liveFollowingRooms = [];
        });
      }
    }
  }

  Future<void> _loadLiveForYou({bool refresh = false}) async {
    if (!mounted) return;
    setState(() {
      _isLoadingForYou = true;
      _forYouError = null;
    });

    try {
      final rooms =
          await DiscoveryRepository.instance.fetchForYou(refresh: refresh);
      if (mounted) {
        setState(() {
          _liveForYouRooms = rooms;
          _isLoadingForYou = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _forYouError = e.toString();
          _isLoadingForYou = false;
          _liveForYouRooms = [];
        });
      }
    }
  }

  @override
  void dispose() {
    _scrollController.dispose();
    _tabController.dispose();
    super.dispose();
  }

  // ==========================================
  // NAVIGATION ACTIONS
  // ==========================================
  void _openLiveViewer(FixtureLiveRoom room) {
    Navigator.of(context).push(
      MaterialPageRoute(
        settings: const RouteSettings(name: 'ViewerRoom'),
        builder: (_) => ViewerRoomScreen(
          roomId: room.id,
          initialTitle: room.title,
          initialHostNickname: room.hostNickname,
          initialCoverUrl: room.coverUrl,
        ),
      ),
    );
  }

  void _openGoLiveGate() {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => const GoLiveGateScreen(),
      ),
    );
  }

  void _openHonorScreen() {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => const RecognitionScreen(
          apiBaseUrl: '',
          previewDemo: true,
          initialCategory: 'honor',
        ),
      ),
    );
  }

  void _openActivityCenter() {
    RankingsBottomSheet.show(context);
  }

  void _openSearchScreen() {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const SearchScreen()),
    );
  }

  void _openNearDiscovery() {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const NearDiscoveryScreen()),
    );
  }

  void _openNotifications() {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const NotificationsScreen()),
    );
  }

  void _openGiftCatalogue() {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const GiftCatalogueScreen()),
    );
  }

  void _openEvent() {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const EventLeaderboardScreen()),
    );
  }

  void _openRank() {
    RankingsBottomSheet.show(context);
  }

  void _openAgency() {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const AgencyManagementScreen()),
    );
  }

  void _openWallet() {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const WalletScreen()),
    );
  }

  void _onCountrySelected(String code) {
    if (_selectedCountry == code) return;
    setState(() {
      _selectedCountry = code;
    });
    if (ApiConfig.useLiveApi) {
      _loadLiveExplore(refresh: true, country: code == 'ALL' ? null : code);
    }
  }

  // ==========================================
  // FIXTURE DATA PROVIDERS
  // ==========================================
  List<FixtureLiveRoom> _getFilteredExploreRooms() {
    if (DesignFixtures.isError || DesignFixtures.isEmpty) {
      return const [];
    }
    final allRooms = DesignFixtures.liveRooms;
    if (_selectedCountry == 'ALL') {
      return allRooms;
    }
    return allRooms
        .where((r) =>
            r.countryCode.toUpperCase() == _selectedCountry.toUpperCase())
        .toList();
  }

  List<FixtureLiveRoom> _getFollowingRooms() {
    if (DesignFixtures.isError || DesignFixtures.isEmpty) {
      return const [];
    }
    final allRooms = DesignFixtures.liveRooms;
    // Followed creators in fixture: room_002, room_003, room_004
    return allRooms
        .where((r) => ['room_002', 'room_003', 'room_004'].contains(r.id))
        .toList();
  }

  List<FixtureLiveRoom> _getForYouRooms() {
    if (DesignFixtures.isError || DesignFixtures.isEmpty) {
      return const [];
    }
    final allRooms = List<FixtureLiveRoom>.from(DesignFixtures.liveRooms);
    // Sort by heatScore descending for curated recommendations
    allRooms.sort((a, b) => b.heatScore.compareTo(a.heatScore));
    return allRooms;
  }

  // ==========================================
  // BUILD METHOD
  // ==========================================
  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<String>(
      valueListenable: PopoStrings.currentLanguage,
      builder: (context, lang, _) {
        final isUrdu = lang == 'ur';
        return Directionality(
          textDirection: isUrdu ? TextDirection.rtl : TextDirection.ltr,
          child: Scaffold(
            backgroundColor: PopoTheme.background,
            appBar: PopoTopHeader(
              onSearchTap: _openSearchScreen,
              onGiftTap: _openGiftCatalogue,
              onNotificationTap: _openNotifications,
              extraActions: [
                PopoIconButton(
                  icon: Icons.near_me_rounded,
                  iconSize: 20.0,
                  size: 38.0,
                  color: PopoTheme.primary,
                  tooltip: 'Near Broadcasters',
                  onPressed: _openNearDiscovery,
                ),
              ],
              bottom: PreferredSize(
                preferredSize: const Size.fromHeight(44),
                child: Container(
                  height: 44,
                  decoration: const BoxDecoration(
                    color: PopoTheme.surface,
                    border: Border(
                      bottom: BorderSide(
                        color: PopoTheme.borderSubtle,
                        width: 0.5,
                      ),
                    ),
                  ),
                  child: TabBar(
                    key: const Key('explore_tab_bar'),
                    controller: _tabController,
                    isScrollable: false,
                    indicatorColor: PopoTheme.primary,
                    indicatorWeight: 3.0,
                    indicatorSize: TabBarIndicatorSize.label,
                    labelColor: PopoTheme.primary,
                    unselectedLabelColor: PopoTheme.textSecondary,
                    labelStyle: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.bold,
                    ),
                    unselectedLabelStyle: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                    ),
                    tabs: [
                      Tab(text: PopoStrings.get('tab_follow')),
                      Tab(text: PopoStrings.get('tab_explore')),
                      Tab(text: PopoStrings.get('tab_for_you')),
                    ],
                  ),
                ),
              ),
            ),
            body: TabBarView(
              controller: _tabController,
              children: [
                // 1. Following Tab
                _buildFollowingTab(),

                // 2. Explore Tab (Default)
                _buildExploreTab(),

                // 3. For You Tab
                _buildForYouTab(),
              ],
            ),
            floatingActionButton: _buildPinkLiveButton(),
            floatingActionButtonLocation: FloatingActionButtonLocation.endFloat,
          ),
        );
      },
    );
  }

  // ==========================================
  // TAB 1: FOLLOWING
  // ==========================================
  Widget _buildFollowingTab() {
    if (ApiConfig.useLiveApi) {
      if (_isLoadingFollowing) {
        return const Center(
          child: CircularProgressIndicator(color: PopoTheme.primary),
        );
      }
      if (_followingError != null) {
        return PopoErrorState(
          title: 'Unable to Load Following Streams',
          message: _followingError!,
          retryText: 'Retry',
          onRetry: () => _loadLiveFollowing(refresh: true),
        );
      }
      if (_liveFollowingRooms.isEmpty) {
        return PopoEmptyState(
          title: 'No Followed Broadcasters Live',
          subtitle: 'Follow your favorite creators to see them appear here!',
          icon: Icons.favorite_border_rounded,
          actionText: 'Discover Creators',
          onActionTap: () => _tabController.animateTo(1),
        );
      }

      return RefreshIndicator(
        onRefresh: () => _loadLiveFollowing(refresh: true),
        color: PopoTheme.primary,
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(
              parent: BouncingScrollPhysics()),
          slivers: [
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
                child: Row(
                  children: [
                    const Icon(Icons.favorite_rounded,
                        color: PopoTheme.primary, size: 16),
                    const SizedBox(width: 6),
                    Text(
                      'Followed Creators (${_liveFollowingRooms.length} Live)',
                      style: const TextStyle(
                        color: PopoTheme.textPrimary,
                        fontSize: 13,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            SliverPadding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              sliver: SliverGrid(
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  crossAxisSpacing: 10,
                  mainAxisSpacing: 10,
                  childAspectRatio: 3 / 4,
                ),
                delegate: SliverChildBuilderDelegate(
                  (context, index) {
                    final room = _liveFollowingRooms[index];
                    return RoomCard(
                      room: room,
                      onTap: () => _openLiveViewer(room.toFixtureLiveRoom()),
                    );
                  },
                  childCount: _liveFollowingRooms.length,
                ),
              ),
            ),
            const SliverToBoxAdapter(child: SizedBox(height: 80)),
          ],
        ),
      );
    }

    if (DesignFixtures.isError) {
      return _buildErrorState();
    }
    if (DesignFixtures.isEmpty) {
      return _buildEmptyState();
    }

    final followingRooms = _getFollowingRooms();
    if (followingRooms.isEmpty) {
      return PopoEmptyState(
        title: 'No Followed Broadcasters Live',
        subtitle: 'Follow your favorite creators to see them appear here!',
        icon: Icons.favorite_border_rounded,
        actionText: 'Discover Creators',
        onActionTap: () => _tabController.animateTo(1),
      );
    }

    return RefreshIndicator(
      onRefresh: () async => setState(() {}),
      color: PopoTheme.primary,
      child: CustomScrollView(
        physics: const AlwaysScrollableScrollPhysics(
            parent: BouncingScrollPhysics()),
        slivers: [
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
              child: Row(
                children: [
                  const Icon(Icons.favorite_rounded,
                      color: PopoTheme.primary, size: 16),
                  const SizedBox(width: 6),
                  Text(
                    'Followed Creators (${followingRooms.length} Live)',
                    style: const TextStyle(
                      color: PopoTheme.textPrimary,
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            sliver: SliverGrid(
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                crossAxisSpacing: 10,
                mainAxisSpacing: 10,
                childAspectRatio: 3 / 4,
              ),
              delegate: SliverChildBuilderDelegate(
                (context, index) {
                  final room = followingRooms[index];
                  return RoomCard.fromFixture(
                    fixture: room,
                    onTap: () => _openLiveViewer(room),
                  );
                },
                childCount: followingRooms.length,
              ),
            ),
          ),
          const SliverToBoxAdapter(child: SizedBox(height: 80)),
        ],
      ),
    );
  }

  // ==========================================
  // SHORTCUT ICON ROW (U3 PROMPT 1)
  // ==========================================
  Widget _buildShortcutRow() {
    final shortcuts = [
      {
        'key': 'shortcut_event',
        'icon': Icons.emoji_events_rounded,
        'label': 'Event',
        'color': PopoTheme.gold,
        'onTap': _openEvent,
      },
      {
        'key': 'shortcut_rank',
        'icon': Icons.leaderboard_rounded,
        'label': 'Rank',
        'color': PopoTheme.primary,
        'onTap': _openRank,
      },
      {
        'key': 'shortcut_agency',
        'icon': Icons.business_center_rounded,
        'label': 'Agency',
        'color': PopoTheme.cyan,
        'onTap': _openAgency,
      },
      {
        'key': 'shortcut_wallet',
        'icon': Icons.account_balance_wallet_rounded,
        'label': 'Wallet',
        'color': const Color(0xFFFF5252),
        'onTap': _openWallet,
      },
    ];

    return Container(
      margin: const EdgeInsets.fromLTRB(16, 6, 16, 6),
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 12),
      decoration: BoxDecoration(
        color: PopoTheme.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: PopoTheme.borderSubtle, width: 1.0),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.04),
            blurRadius: 10,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,
        children: shortcuts.map((item) {
          final onTap = item['onTap'] as VoidCallback;
          final color = item['color'] as Color;

          return InkWell(
            key: Key(item['key'] as String),
            onTap: onTap,
            borderRadius: BorderRadius.circular(12),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 44,
                    height: 44,
                    decoration: BoxDecoration(
                      color: color.withOpacity(0.12),
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: color.withOpacity(0.25),
                        width: 1.0,
                      ),
                    ),
                    child: Icon(
                      item['icon'] as IconData,
                      color: color,
                      size: 22,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    item['label'] as String,
                    style: const TextStyle(
                      color: PopoTheme.textPrimary,
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ),
          );
        }).toList(),
      ),
    );
  }

  // ==========================================
  // TOP HOSTS SECTION (U3 PROMPT 1)
  // ==========================================
  Widget _buildTopHostsSection(List<FixtureLiveRoom> rooms) {
    final effectiveRooms = rooms.isNotEmpty ? rooms : DesignFixtures.liveRooms;
    if (effectiveRooms.isEmpty) return const SizedBox.shrink();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
          child: Row(
            children: [
              Container(
                width: 4,
                height: 16,
                decoration: BoxDecoration(
                  color: PopoTheme.primary,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(width: 8),
              const Text(
                'Top Hosts',
                key: Key('top_hosts_section_title'),
                style: TextStyle(
                  color: PopoTheme.textPrimary,
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 0.2,
                ),
              ),
              const Spacer(),
              Text(
                '${effectiveRooms.length} Active',
                style: const TextStyle(
                  color: PopoTheme.textSecondary,
                  fontSize: 12,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
        SizedBox(
          height: 155,
          child: ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            scrollDirection: Axis.horizontal,
            physics: const BouncingScrollPhysics(),
            itemCount: effectiveRooms.length,
            separatorBuilder: (_, __) => const SizedBox(width: 10),
            itemBuilder: (context, index) {
              final room = effectiveRooms[index];
              return _buildTopHostCard(room, index + 1);
            },
          ),
        ),
      ],
    );
  }

  Widget _buildTopHostCard(FixtureLiveRoom room, int rank) {
    return GestureDetector(
      key: Key('top_host_card_${room.id}'),
      onTap: () => _openLiveViewer(room),
      child: Container(
        width: 110,
        decoration: BoxDecoration(
          color: PopoTheme.surface,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: PopoTheme.borderSubtle, width: 1.0),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.06),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        clipBehavior: Clip.antiAlias,
        child: Stack(
          fit: StackFit.expand,
          children: [
            // Cover Image
            if (room.coverUrl.isNotEmpty)
              Image.network(
                room.coverUrl,
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => Container(
                  color: PopoTheme.searchFill,
                  child: const Center(
                    child: Icon(Icons.person_rounded,
                        color: PopoTheme.textSecondary, size: 36),
                  ),
                ),
              )
            else
              Container(color: PopoTheme.searchFill),

            // Gradient Scrim
            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Colors.black.withOpacity(0.35),
                    Colors.transparent,
                    Colors.black.withOpacity(0.85),
                  ],
                  stops: const [0.0, 0.4, 1.0],
                ),
              ),
            ),

            // Top Badges: Red LIVE badge (rendered only if host is live)
            if (room.isLive)
              Positioned(
                top: 6,
                left: 6,
                child: Container(
                  key: const Key('top_host_live_badge'),
                  padding:
                      const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: PopoTheme.liveBadge,
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.fiber_manual_record,
                          color: Colors.white, size: 6),
                      SizedBox(width: 3),
                      Text(
                        'LIVE',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 8,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 0.5,
                        ),
                      ),
                    ],
                  ),
                ),
              ),

            // Top Right: Viewer Count
            Positioned(
              top: 6,
              right: 6,
              child: Container(
                key: const Key('top_host_viewer_badge'),
                padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                decoration: BoxDecoration(
                  color: Colors.black45,
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.visibility_rounded,
                        color: Colors.white, size: 9),
                    const SizedBox(width: 3),
                    Text(
                      room.viewerCount >= 1000
                          ? '${(room.viewerCount / 1000).toStringAsFixed(1)}k'
                          : '${room.viewerCount}',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 8,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ),

            // Bottom Host Info
            Positioned(
              bottom: 6,
              left: 6,
              right: 6,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    room.hostNickname,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 11,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  Text(
                    room.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: Colors.white.withOpacity(0.8),
                      fontSize: 9,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ==========================================
  // TAB 2: EXPLORE (DEFAULT)
  // ==========================================
  Widget _buildExploreTab() {
    if (!ApiConfig.useLiveApi) {
      if (DesignFixtures.isError) {
        return _buildErrorState();
      }
      if (DesignFixtures.isEmpty) {
        return _buildEmptyState();
      }
    }

    final filteredRooms = !ApiConfig.useLiveApi
        ? _getFilteredExploreRooms()
        : const <FixtureLiveRoom>[];

    return RefreshIndicator(
      onRefresh: () async {
        if (ApiConfig.useLiveApi) {
          await _loadLiveExplore(refresh: true);
        } else {
          setState(() {});
        }
      },
      color: PopoTheme.primary,
      child: CustomScrollView(
        controller: _scrollController,
        physics: const AlwaysScrollableScrollPhysics(
            parent: BouncingScrollPhysics()),
        slivers: [
          // 1. Promotional Hero Banner Carousel (Live Your Moment)
          const SliverToBoxAdapter(
            child: Padding(
              padding: EdgeInsets.only(top: 10, bottom: 4),
              child: BannersCarousel(),
            ),
          ),

          // 2. Shortcut Icon Row (Event, Rank, Agency, Wallet)
          SliverToBoxAdapter(
            child: _buildShortcutRow(),
          ),

          // 3. Top Hosts Horizontal Cards
          SliverToBoxAdapter(
            child: _buildTopHostsSection(
              ApiConfig.useLiveApi
                  ? _liveExploreRooms.map((r) => r.toFixtureLiveRoom()).toList()
                  : DesignFixtures.liveRooms,
            ),
          ),

          // 4. Country Selection Chips
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: CountryChips(
                selectedCountryCode: _selectedCountry,
                onCountrySelected: _onCountrySelected,
              ),
            ),
          ),

          // 5. Two Feature Tiles: Honor Tile & Activity Center Tile
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 6, 16, 0),
              child: Row(
                children: [
                  // Honor Tile
                  Expanded(child: _buildHonorTile()),
                  const SizedBox(width: 10),
                  // Activity Center Tile
                  Expanded(child: _buildActivityCenterTile()),
                ],
              ),
            ),
          ),

          // 6. PK Ranking Banner
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
              child: _buildPkRankingBanner(),
            ),
          ),

          // 4. Live Room Grid or State Handlers
          if (ApiConfig.useLiveApi) ...[
            if (_isLoadingExplore)
              const SliverFillRemaining(
                hasScrollBody: false,
                child: Center(
                  child: CircularProgressIndicator(color: PopoTheme.primary),
                ),
              )
            else if (_exploreError != null)
              SliverFillRemaining(
                hasScrollBody: false,
                child: PopoErrorState(
                  title: 'Unable to Load Live Streams',
                  message: _exploreError!,
                  retryText: 'Retry',
                  onRetry: () => _loadLiveExplore(refresh: true),
                ),
              )
            else if (_liveExploreRooms.isEmpty)
              SliverFillRemaining(
                hasScrollBody: false,
                child: PopoEmptyState(
                  title: 'No Live Streams Found',
                  subtitle:
                      'No broadcasters live right now in this selected country.',
                  icon: Icons.public_off_rounded,
                  actionText: 'Show All Rooms',
                  onActionTap: () => _onCountrySelected('ALL'),
                ),
              )
            else
              SliverPadding(
                padding:
                    const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                sliver: SliverGrid(
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    crossAxisSpacing: 10,
                    mainAxisSpacing: 10,
                    childAspectRatio: 3 / 4,
                  ),
                  delegate: SliverChildBuilderDelegate(
                    (context, index) {
                      final room = _liveExploreRooms[index];
                      return RoomCard(
                        room: room,
                        onTap: () => _openLiveViewer(room.toFixtureLiveRoom()),
                      );
                    },
                    childCount: _liveExploreRooms.length,
                  ),
                ),
              ),
          ] else ...[
            if (filteredRooms.isEmpty)
              SliverFillRemaining(
                hasScrollBody: false,
                child: PopoEmptyState(
                  title: 'No Live Streams Found',
                  subtitle:
                      'No broadcasters live right now in this selected country.',
                  icon: Icons.public_off_rounded,
                  actionText: 'Show All Rooms',
                  onActionTap: () => _onCountrySelected('ALL'),
                ),
              )
            else
              SliverPadding(
                padding:
                    const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                sliver: SliverGrid(
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    crossAxisSpacing: 10,
                    mainAxisSpacing: 10,
                    childAspectRatio: 3 / 4,
                  ),
                  delegate: SliverChildBuilderDelegate(
                    (context, index) {
                      final room = filteredRooms[index];
                      return RoomCard.fromFixture(
                        fixture: room,
                        onTap: () => _openLiveViewer(room),
                      );
                    },
                    childCount: filteredRooms.length,
                  ),
                ),
              ),
          ],

          const SliverToBoxAdapter(child: SizedBox(height: 80)),
        ],
      ),
    );
  }

  // ==========================================
  // TAB 3: FOR YOU
  // ==========================================
  Widget _buildForYouTab() {
    if (ApiConfig.useLiveApi) {
      if (_isLoadingForYou) {
        return const Center(
          child: CircularProgressIndicator(color: PopoTheme.primary),
        );
      }
      if (_forYouError != null) {
        return PopoErrorState(
          title: 'Unable to Load Recommendations',
          message: _forYouError!,
          retryText: 'Retry',
          onRetry: () => _loadLiveForYou(refresh: true),
        );
      }
      if (_liveForYouRooms.isEmpty) {
        return PopoEmptyState(
          title: 'No Recommendations Available',
          subtitle:
              'Check back soon for personalized live stream recommendations.',
          icon: Icons.auto_awesome_rounded,
          actionText: 'Explore Live Streams',
          onActionTap: () => _tabController.animateTo(1),
        );
      }

      return RefreshIndicator(
        onRefresh: () => _loadLiveForYou(refresh: true),
        color: PopoTheme.primary,
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(
              parent: BouncingScrollPhysics()),
          slivers: [
            const SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.fromLTRB(16, 14, 16, 8),
                child: Row(
                  children: [
                    Icon(Icons.auto_awesome_rounded,
                        color: PopoTheme.gold, size: 16),
                    SizedBox(width: 6),
                    Text(
                      'Recommended For You',
                      style: TextStyle(
                        color: PopoTheme.textPrimary,
                        fontSize: 13,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            SliverPadding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              sliver: SliverGrid(
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  crossAxisSpacing: 10,
                  mainAxisSpacing: 10,
                  childAspectRatio: 3 / 4,
                ),
                delegate: SliverChildBuilderDelegate(
                  (context, index) {
                    final room = _liveForYouRooms[index];
                    return RoomCard(
                      room: room,
                      onTap: () => _openLiveViewer(room.toFixtureLiveRoom()),
                    );
                  },
                  childCount: _liveForYouRooms.length,
                ),
              ),
            ),
            const SliverToBoxAdapter(child: SizedBox(height: 80)),
          ],
        ),
      );
    }

    if (DesignFixtures.isError) {
      return _buildErrorState();
    }
    if (DesignFixtures.isEmpty) {
      return _buildEmptyState();
    }

    final forYouRooms = _getForYouRooms();

    return RefreshIndicator(
      onRefresh: () async => setState(() {}),
      color: PopoTheme.primary,
      child: CustomScrollView(
        physics: const AlwaysScrollableScrollPhysics(
            parent: BouncingScrollPhysics()),
        slivers: [
          const SliverToBoxAdapter(
            child: Padding(
              padding: EdgeInsets.fromLTRB(16, 14, 16, 8),
              child: Row(
                children: [
                  Icon(Icons.auto_awesome_rounded,
                      color: PopoTheme.gold, size: 16),
                  SizedBox(width: 6),
                  Text(
                    'Recommended For You',
                    style: TextStyle(
                      color: PopoTheme.textPrimary,
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            sliver: SliverGrid(
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                crossAxisSpacing: 10,
                mainAxisSpacing: 10,
                childAspectRatio: 3 / 4,
              ),
              delegate: SliverChildBuilderDelegate(
                (context, index) {
                  final room = forYouRooms[index];
                  return RoomCard.fromFixture(
                    fixture: room,
                    onTap: () => _openLiveViewer(room),
                  );
                },
                childCount: forYouRooms.length,
              ),
            ),
          ),
          const SliverToBoxAdapter(child: SizedBox(height: 80)),
        ],
      ),
    );
  }

  // ==========================================
  // FEATURE TILE: HONOR
  // ==========================================
  Widget _buildHonorTile() {
    return GestureDetector(
      onTap: _openHonorScreen,
      child: Container(
        height: 74,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        decoration: BoxDecoration(
          color: PopoTheme.surface,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: PopoTheme.borderSubtle,
            width: 1.0,
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.04),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: const LinearGradient(
                  colors: [Color(0xFFFFD700), Color(0xFFFF9100)],
                ),
                boxShadow: [
                  BoxShadow(
                    color: PopoTheme.gold.withOpacity(0.4),
                    blurRadius: 6,
                  ),
                ],
              ),
              child: const Icon(
                Icons.military_tech_rounded,
                color: Colors.black87,
                size: 24,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          PopoStrings.get('honor_title'),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: PopoTheme.textPrimary,
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      const SizedBox(width: 4),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 4, vertical: 1),
                        decoration: BoxDecoration(
                          color: PopoTheme.gold.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(4),
                          border: Border.all(color: PopoTheme.gold, width: 0.5),
                        ),
                        child: const Text(
                          'Lv.10',
                          style: TextStyle(
                            color: PopoTheme.gold,
                            fontSize: 8,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 3),
                  const Text(
                    'Wealth & Shining',
                    style: TextStyle(
                      color: PopoTheme.textSecondary,
                      fontSize: 10,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ==========================================
  // FEATURE TILE: ACTIVITY CENTER
  // ==========================================
  Widget _buildActivityCenterTile() {
    return GestureDetector(
      onTap: _openActivityCenter,
      child: Container(
        height: 74,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        decoration: BoxDecoration(
          color: PopoTheme.surface,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: PopoTheme.borderSubtle,
            width: 1.0,
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.04),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: PopoTheme.primaryGradient,
                boxShadow: [
                  BoxShadow(
                    color: PopoTheme.primary.withOpacity(0.35),
                    blurRadius: 6,
                  ),
                ],
              ),
              child: const Icon(
                Icons.local_fire_department_rounded,
                color: Colors.white,
                size: 22,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          PopoStrings.get('activity_center'),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: PopoTheme.textPrimary,
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      const SizedBox(width: 4),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 4, vertical: 1),
                        decoration: BoxDecoration(
                          color: PopoTheme.primary.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(4),
                          border:
                              Border.all(color: PopoTheme.primary, width: 0.5),
                        ),
                        child: const Text(
                          'HOT',
                          style: TextStyle(
                            color: PopoTheme.primary,
                            fontSize: 8,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 3),
                  const Text(
                    'Star Hunt 2026',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: PopoTheme.textSecondary,
                      fontSize: 10,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ==========================================
  // PK RANKING BANNER
  // ==========================================
  Widget _buildPkRankingBanner() {
    final eventRankings = DesignFixtures.eventRankings;
    final r1 = eventRankings.isNotEmpty
        ? eventRankings[0]
        : const FixtureEventRanking(
            rank: 1,
            eventName: 'Kigio Live Star Hunt 2026',
            hostNickname: 'Top Star Host',
            avatarUrl:
                'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
            eventPoints: 2450000,
            badgeTitle: 'Grand Champion',
          );
    final r2 = eventRankings.length > 1
        ? eventRankings[1]
        : const FixtureEventRanking(
            rank: 2,
            eventName: 'Kigio Live Star Hunt 2026',
            hostNickname: 'Rising Creator',
            avatarUrl:
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
            eventPoints: 1920000,
            badgeTitle: '1st Runner Up',
          );

    return GestureDetector(
      onTap: _openActivityCenter,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(16),
          gradient: const LinearGradient(
            colors: [Color(0xFF2B0A42), Color(0xFF450D2E)],
            begin: Alignment.centerLeft,
            end: Alignment.centerRight,
          ),
          border: Border.all(
            color: const Color(0xFF8B5CF6).withOpacity(0.4),
            width: 1.0,
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.35),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Column(
          children: [
            // Header line
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Row(
                    children: [
                      const Icon(
                        Icons.flash_on_rounded,
                        color: PopoTheme.gold,
                        size: 16,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        PopoStrings.get('pk_ranking_title'),
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 12,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 0.5,
                        ),
                      ),
                      const SizedBox(width: 6),
                      Flexible(
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: Colors.black38,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            r1.eventName,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              color: PopoTheme.cyan,
                              fontSize: 9,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                const Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      'Rankings',
                      style: TextStyle(
                        color: PopoTheme.textSecondary,
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    Icon(
                      Icons.chevron_right_rounded,
                      color: PopoTheme.textSecondary,
                      size: 16,
                    ),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 10),

            // Contenders Row
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                // Contender 1 (Rank 1)
                _buildContenderItem(
                  rank: 1,
                  nickname: r1.hostNickname,
                  avatarUrl: r1.avatarUrl,
                  pointsFormatted: '2.45M',
                  accentColor: PopoTheme.gold,
                ),

                // Center VS Badge
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      colors: [PopoTheme.liveBadge, PopoTheme.primaryDeep],
                    ),
                    borderRadius: BorderRadius.circular(12),
                    boxShadow: [
                      BoxShadow(
                        color: PopoTheme.primary.withOpacity(0.5),
                        blurRadius: 8,
                      ),
                    ],
                  ),
                  child: const Text(
                    'VS',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 13,
                      fontWeight: FontWeight.w900,
                      fontStyle: FontStyle.italic,
                    ),
                  ),
                ),

                // Contender 2 (Rank 2)
                _buildContenderItem(
                  rank: 2,
                  nickname: r2.hostNickname,
                  avatarUrl: r2.avatarUrl,
                  pointsFormatted: '1.92M',
                  accentColor: const Color(0xFFC0C0C0),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildContenderItem({
    required int rank,
    required String nickname,
    required String avatarUrl,
    required String pointsFormatted,
    required Color accentColor,
  }) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Stack(
          clipBehavior: Clip.none,
          children: [
            CircleAvatar(
              radius: 17,
              backgroundColor: accentColor.withOpacity(0.5),
              child: CircleAvatar(
                radius: 15,
                backgroundImage: NetworkImage(avatarUrl),
                backgroundColor: PopoTheme.surface,
              ),
            ),
            Positioned(
              bottom: -4,
              right: -4,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
                decoration: BoxDecoration(
                  color: accentColor,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  '#$rank',
                  style: const TextStyle(
                    color: Colors.black87,
                    fontSize: 8,
                    fontWeight: FontWeight.w900,
                  ),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(width: 8),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              nickname,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 11,
                fontWeight: FontWeight.bold,
              ),
            ),
            Text(
              '$pointsFormatted pts',
              style: TextStyle(
                color: accentColor,
                fontSize: 10,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ],
    );
  }

  // ==========================================
  // PINK LIVE BUTTON
  // ==========================================
  Widget _buildPinkLiveButton() {
    return Container(
      key: const Key('pink_live_button'),
      margin: const EdgeInsets.only(bottom: 8, right: 4),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(30),
        gradient: PopoTheme.ctaGradient,
        boxShadow: [
          BoxShadow(
            color: PopoTheme.primary.withOpacity(0.40),
            blurRadius: 14,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(30),
          onTap: _openGoLiveGate,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 11),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(
                  Icons.videocam_rounded,
                  color: Colors.white,
                  size: 22,
                ),
                const SizedBox(width: 8),
                Text(
                  PopoStrings.get('go_live_btn'),
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.w900,
                    fontSize: 14,
                    letterSpacing: 0.8,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  // ==========================================
  // EMPTY & ERROR STATES
  // ==========================================
  Widget _buildEmptyState() {
    const emptyInfo = DesignFixtures.liveRoomsEmpty;
    return PopoEmptyState(
      title: emptyInfo.title,
      subtitle: emptyInfo.message,
      icon: Icons.live_tv_rounded,
      actionText: emptyInfo.actionLabel,
      onActionTap: _openGoLiveGate,
    );
  }

  Widget _buildErrorState() {
    const errorInfo = DesignFixtures.liveRoomsError;
    return PopoErrorState(
      title: errorInfo.title,
      message: errorInfo.message,
      retryText: errorInfo.actionLabel,
      onRetry: () => setState(() {}),
    );
  }
}
