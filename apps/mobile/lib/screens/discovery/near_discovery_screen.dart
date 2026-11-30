import 'dart:math' as math;
import 'package:flutter/material.dart';

import '../../api/api_client.dart';
import '../../models/discovery/near_host_model.dart';
import '../../services/location/location_consent_service.dart';
import '../../theme/popo_theme.dart';
import '../../widgets/popo_empty_state.dart';
import '../../widgets/popo_error_state.dart';
import '../live/viewer_room_screen.dart';

enum NearViewMode { list, radar }

/// Official Near Discovery Screen (Phase F1 Prompt 3)
/// Provides real-time nearby live host discovery with dual List & Radar Map modes,
/// privacy-first coarse distance representations, permissions rationale, and authentic error states.
class NearDiscoveryScreen extends StatefulWidget {
  const NearDiscoveryScreen({super.key});

  @override
  State<NearDiscoveryScreen> createState() => _NearDiscoveryScreenState();
}

class _NearDiscoveryScreenState extends State<NearDiscoveryScreen> {
  NearViewMode _viewMode = NearViewMode.list;

  bool _isLoading = false;
  String? _errorMessage;
  bool _isPermissionDenied = false;
  bool _isPermanentlyDenied = false;
  bool _isConsentDisabled = false;

  List<NearHostModel> _hosts = [];
  String? _callerCity;
  String? _callerCountry;

  @override
  void initState() {
    super.initState();
    _checkAndLoadNearby();
  }

  /// Initial entry check: verifies permission and consent, then loads nearby hosts
  Future<void> _checkAndLoadNearby() async {
    final locationService = LocationConsentService.instance;
    await locationService.initialize();

    if (!locationService.isConsentEnabled) {
      if (mounted) {
        setState(() {
          _isConsentDisabled = true;
          _isLoading = false;
        });
      }
      return;
    }

    final permStatus = await locationService.checkPermissionStatus();
    if (permStatus != NearLocationPermissionStatus.granted) {
      if (mounted) {
        setState(() {
          _isPermissionDenied = true;
          _isPermanentlyDenied =
              permStatus == NearLocationPermissionStatus.permanentlyDenied;
          _isLoading = false;
        });
      }
      return;
    }

    await _loadNearbyHosts();
  }

  /// Requests permission through the pre-prompt rationale dialog
  Future<void> _requestPermission() async {
    final locationService = LocationConsentService.instance;
    final granted = await locationService.requestLocationPermission(context);

    if (granted) {
      await locationService.setLocationConsent(true);
      if (mounted) {
        setState(() {
          _isPermissionDenied = false;
          _isPermanentlyDenied = false;
          _isConsentDisabled = false;
        });
        await _loadNearbyHosts();
      }
    } else {
      final permStatus = await locationService.checkPermissionStatus();
      if (mounted) {
        setState(() {
          _isPermissionDenied = true;
          _isPermanentlyDenied =
              permStatus == NearLocationPermissionStatus.permanentlyDenied;
        });
      }
    }
  }

  /// Loads actual nearby live hosts from GET /api/discovery/near
  Future<void> _loadNearbyHosts({bool isRefresh = false}) async {
    if (!mounted) return;
    setState(() {
      _isLoading = !isRefresh;
      _errorMessage = null;
      _isPermissionDenied = false;
      _isConsentDisabled = false;
    });

    try {
      final response = await ApiClient.instance.get('/api/discovery/near');

      if (!mounted) return;

      if (response.isSuccess && response.data != null) {
        final data = response.data is Map ? response.data as Map : {};
        final hostsList = data['hosts'] as List? ?? [];
        final callerLoc = data['caller_location'] as Map? ?? {};

        setState(() {
          _hosts = hostsList
              .map((h) =>
                  NearHostModel.fromJson(Map<String, dynamic>.from(h as Map)))
              .toList();
          _callerCity = callerLoc['city'] as String?;
          _callerCountry = callerLoc['country_code'] as String?;
          _isLoading = false;
        });
      } else {
        if (response.errorCode == 'LOCATION_CONSENT_REQUIRED' ||
            response.statusCode == 403) {
          setState(() {
            _isConsentDisabled = true;
            _isLoading = false;
          });
        } else if (response.errorCode == 'LOCATION_UNAVAILABLE') {
          setState(() {
            _isPermissionDenied = true;
            _isLoading = false;
          });
        } else {
          setState(() {
            _errorMessage =
                response.errorMessage ?? 'Failed to load nearby live hosts';
            _isLoading = false;
          });
        }
      }
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _errorMessage = e.toString();
        _isLoading = false;
      });
    }
  }

  void _openLiveRoom(NearHostModel host) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ViewerRoomScreen(
          roomId: host.roomId,
          initialTitle: host.roomTitle,
          initialHostNickname: host.nickname,
          initialCoverUrl: host.coverUrl,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: PopoTheme.background,
      appBar: AppBar(
        backgroundColor: PopoTheme.surface,
        elevation: 0,
        centerTitle: false,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new_rounded,
              color: Colors.white, size: 20),
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: Row(
          children: [
            const Text(
              'Near',
              style: TextStyle(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(width: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
              decoration: BoxDecoration(
                color: PopoTheme.primary.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(12),
                border:
                    Border.all(color: PopoTheme.primary.withValues(alpha: 0.3)),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 6,
                    height: 6,
                    decoration: const BoxDecoration(
                      color: PopoTheme.primary,
                      shape: BoxShape.circle,
                    ),
                  ),
                  const SizedBox(width: 4),
                  Text(
                    _callerCity != null
                        ? '$_callerCity${_callerCountry != null ? ", $_callerCountry" : ""}'
                        : 'Nearby',
                    style: const TextStyle(
                      color: PopoTheme.primary,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          // View Mode Toggle: List vs Radar
          IconButton(
            icon: Icon(
              _viewMode == NearViewMode.list
                  ? Icons.radar_rounded
                  : Icons.grid_view_rounded,
              color: PopoTheme.cyan,
            ),
            tooltip:
                _viewMode == NearViewMode.list ? 'Radar Map View' : 'List View',
            onPressed: () {
              setState(() {
                _viewMode = _viewMode == NearViewMode.list
                    ? NearViewMode.radar
                    : NearViewMode.list;
              });
            },
          ),
          IconButton(
            icon: const Icon(Icons.refresh_rounded, color: Colors.white70),
            tooltip: 'Refresh',
            onPressed: () => _loadNearbyHosts(isRefresh: true),
          ),
          const SizedBox(width: 4),
        ],
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const Center(
        child: CircularProgressIndicator(color: PopoTheme.primary),
      );
    }

    // 1. Consent Disabled State
    if (_isConsentDisabled) {
      return _buildConsentRequiredState();
    }

    // 2. Permission Denied State
    if (_isPermissionDenied) {
      return _buildPermissionDeniedState();
    }

    // 3. API Error State
    if (_errorMessage != null) {
      return PopoErrorState(
        title: 'Unable to Load Nearby Streams',
        message: _errorMessage!,
        retryText: 'Retry',
        onRetry: () => _loadNearbyHosts(),
      );
    }

    // 4. Empty Results State
    if (_hosts.isEmpty) {
      return PopoEmptyState(
        icon: Icons.location_off_rounded,
        title: 'No Live Streamers Nearby',
        message:
            'There are currently no active broadcasts in your immediate vicinity. Explore other live streamers or check back shortly.',
        actionText: 'Explore All Streams',
        onActionTap: () => Navigator.of(context).pop(),
      );
    }

    // 5. Success Content (List or Radar View)
    return RefreshIndicator(
      onRefresh: () => _loadNearbyHosts(isRefresh: true),
      color: PopoTheme.primary,
      backgroundColor: PopoTheme.surface,
      child:
          _viewMode == NearViewMode.list ? _buildListView() : _buildRadarView(),
    );
  }

  /// Grid List of Nearby Live Broadcasters
  Widget _buildListView() {
    return GridView.builder(
      padding: const EdgeInsets.all(12),
      physics:
          const AlwaysScrollableScrollPhysics(parent: BouncingScrollPhysics()),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        childAspectRatio: 0.72,
        crossAxisSpacing: 10,
        mainAxisSpacing: 10,
      ),
      itemCount: _hosts.length,
      itemBuilder: (context, index) {
        final host = _hosts[index];
        return _buildHostCard(host);
      },
    );
  }

  Widget _buildHostCard(NearHostModel host) {
    return GestureDetector(
      onTap: () => _openLiveRoom(host),
      child: Container(
        decoration: BoxDecoration(
          color: PopoTheme.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: PopoTheme.borderSubtle, width: 0.8),
        ),
        clipBehavior: Clip.antiAlias,
        child: Stack(
          fit: StackFit.expand,
          children: [
            // Cover Image
            Image.asset(
              'assets/images/default_cover.png',
              fit: BoxFit.cover,
              errorBuilder: (_, __, ___) => Container(
                color: const Color(0xFF1E1E2E),
                child: const Icon(Icons.live_tv_rounded,
                    color: Colors.white24, size: 48),
              ),
            ),

            // Subtle dark overlay
            Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Colors.black26,
                    Colors.transparent,
                    Colors.black87,
                  ],
                  stops: [0.0, 0.5, 1.0],
                ),
              ),
            ),

            // Top Badges: LIVE Tag + Proximity Chip
            Positioned(
              top: 8,
              left: 8,
              right: 8,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  // LIVE Indicator (Red liveBadge)
                  Container(
                    key: const Key('near_host_live_badge'),
                    padding:
                        const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                    decoration: BoxDecoration(
                      color: PopoTheme.liveBadge,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.fiber_manual_record,
                            color: Colors.white, size: 6),
                        SizedBox(width: 4),
                        Text(
                          'LIVE',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 9,
                            fontWeight: FontWeight.w900,
                            letterSpacing: 0.5,
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Viewers & Proximity
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 5, vertical: 2),
                        decoration: BoxDecoration(
                          color: Colors.black.withOpacity(0.55),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.remove_red_eye_rounded,
                                color: Colors.white70, size: 10),
                            const SizedBox(width: 3),
                            Text(
                              '${host.viewerCount}',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 9,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 4),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 5, vertical: 2),
                        decoration: BoxDecoration(
                          color: Colors.black.withOpacity(0.55),
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(color: Colors.white24, width: 0.5),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.location_on_rounded,
                                color: PopoTheme.cyan, size: 10),
                            const SizedBox(width: 2),
                            Text(
                              host.proximityLabel,
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 9,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),

            // Bottom Information
            Positioned(
              bottom: 8,
              left: 8,
              right: 8,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    host.roomTitle,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      // Avatar
                      const CircleAvatar(
                        radius: 9,
                        backgroundColor: PopoTheme.primary,
                        backgroundImage:
                            AssetImage('assets/images/default_avatar.png'),
                      ),
                      const SizedBox(width: 5),
                      Expanded(
                        child: Text(
                          host.nickname,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: Color(0xFFD1D1D6),
                            fontSize: 11,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                      if (host.city != null) ...[
                        const SizedBox(width: 4),
                        Text(
                          host.city!,
                          style: const TextStyle(
                            color: PopoTheme.textSecondary,
                            fontSize: 10,
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  /// Privacy-Safe Radar Proximity View
  Widget _buildRadarView() {
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(vertical: 20),
        child: Column(
          children: [
            // Radar Proximity Canvas
            SizedBox(
              width: 320,
              height: 320,
              child: Stack(
                alignment: Alignment.center,
                children: [
                  // Concentric Distance Rings
                  Container(
                    width: 300,
                    height: 300,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white10, width: 1),
                    ),
                  ),
                  Container(
                    width: 200,
                    height: 200,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white12, width: 1),
                    ),
                  ),
                  Container(
                    width: 100,
                    height: 100,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(
                          color: PopoTheme.primary.withValues(alpha: 0.2),
                          width: 1.5),
                    ),
                  ),

                  // Center "You" Pin
                  Container(
                    width: 36,
                    height: 36,
                    decoration: BoxDecoration(
                      color: PopoTheme.primary,
                      shape: BoxShape.circle,
                      boxShadow: [
                        BoxShadow(
                          color: PopoTheme.primary.withValues(alpha: 0.4),
                          blurRadius: 12,
                          spreadRadius: 2,
                        ),
                      ],
                    ),
                    child: const Icon(Icons.person_pin_circle_rounded,
                        color: Colors.white, size: 22),
                  ),

                  // Nearby Streamer Avatars positioned around radar
                  ..._hosts.take(8).toList().asMap().entries.map((entry) {
                    final idx = entry.key;
                    final host = entry.value;

                    // Compute radial placement based on distance
                    final angle =
                        (idx * (2 * math.pi / math.min(_hosts.length, 8))) -
                            (math.pi / 2);
                    final radiusRatio =
                        (host.distanceKm / 50.0).clamp(0.25, 0.95);
                    final radialDist = radiusRatio * 140;

                    final dx = radialDist * math.cos(angle);
                    final dy = radialDist * math.sin(angle);

                    return Transform.translate(
                      offset: Offset(dx, dy),
                      child: GestureDetector(
                        onTap: () => _openLiveRoom(host),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Container(
                              padding: const EdgeInsets.all(2),
                              decoration: BoxDecoration(
                                color: PopoTheme.primary,
                                shape: BoxShape.circle,
                                border:
                                    Border.all(color: Colors.white, width: 1.5),
                              ),
                              child: const CircleAvatar(
                                radius: 14,
                                backgroundColor: PopoTheme.surface,
                                backgroundImage: AssetImage(
                                    'assets/images/default_avatar.png'),
                              ),
                            ),
                            const SizedBox(height: 2),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 4, vertical: 1),
                              decoration: BoxDecoration(
                                color: Colors.black87,
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Text(
                                host.proximityLabel,
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontSize: 8,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  }),
                ],
              ),
            ),
            const SizedBox(height: 20),
            Text(
              'Showing ${_hosts.length} creators near you',
              style: const TextStyle(
                color: Colors.white70,
                fontSize: 13,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 6),
            const Text(
              'Distances are approximated to safeguard host privacy',
              style: TextStyle(color: Color(0xFF71717A), fontSize: 11),
            ),
          ],
        ),
      ),
    );
  }

  /// Official Permission Denied View
  Widget _buildPermissionDeniedState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: const Color(0xFF161622),
                shape: BoxShape.circle,
                border: Border.all(color: const Color(0xFF2A2A3C), width: 1),
              ),
              child: const Icon(
                Icons.location_off_rounded,
                color: PopoTheme.primary,
                size: 38,
              ),
            ),
            const SizedBox(height: 20),
            const Text(
              'Location Access Required',
              style: TextStyle(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 10),
            const Text(
              'Near discovery requires approximate location permission to find live creators and events near you. Exact GPS coordinates are never broadcast or shared.',
              textAlign: TextAlign.center,
              style: TextStyle(
                  color: Color(0xFF9E9EA7), fontSize: 13, height: 1.4),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: PopoTheme.primary,
                padding:
                    const EdgeInsets.symmetric(horizontal: 28, vertical: 12),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(10)),
              ),
              onPressed: _isPermanentlyDenied
                  ? () => LocationConsentService.instance
                      .requestLocationPermission(context)
                  : _requestPermission,
              child: Text(
                _isPermanentlyDenied
                    ? 'Open Device Settings'
                    : 'Allow Location Access',
                style: const TextStyle(
                    color: Colors.white, fontWeight: FontWeight.bold),
              ),
            ),
          ],
        ),
      ),
    );
  }

  /// Official Consent Required View
  Widget _buildConsentRequiredState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: const Color(0xFF161622),
                shape: BoxShape.circle,
                border: Border.all(color: const Color(0xFF2A2A3C), width: 1),
              ),
              child: const Icon(
                Icons.my_location_rounded,
                color: PopoTheme.cyan,
                size: 38,
              ),
            ),
            const SizedBox(height: 20),
            const Text(
              'Enable Near Discovery',
              style: TextStyle(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 10),
            const Text(
              'Turn on location consent to discover live streamers and friends in your region. You can revoke consent at any time.',
              textAlign: TextAlign.center,
              style: TextStyle(
                  color: Color(0xFF9E9EA7), fontSize: 13, height: 1.4),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: PopoTheme.primary,
                padding:
                    const EdgeInsets.symmetric(horizontal: 28, vertical: 12),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(10)),
              ),
              onPressed: _requestPermission,
              child: const Text(
                'Turn On Near Discovery',
                style:
                    TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
