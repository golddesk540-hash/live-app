import 'package:flutter/material.dart';

import '../../api/api_config.dart';
import '../../theme/popo_theme.dart';
import '../../models/models.dart';
import '../../design/design_fixtures.dart';

/// Reusable 3:4 aspect-ratio Live Stream Room Card for Discovery feeds
class RoomCard extends StatelessWidget {
  final DiscoveryRoom room;
  final VoidCallback? onTap;

  const RoomCard({super.key, required this.room, this.onTap});

  factory RoomCard.fromFixture({
    Key? key,
    required FixtureLiveRoom fixture,
    VoidCallback? onTap,
  }) {
    return RoomCard(
      key: key,
      room: DiscoveryRoom.fromFixture(fixture),
      onTap: onTap,
    );
  }

  factory RoomCard.fromMap({
    Key? key,
    required Map<String, dynamic> roomMap,
    VoidCallback? onTap,
  }) {
    return RoomCard(
      key: key,
      room: DiscoveryRoom.fromJson(roomMap),
      onTap: onTap,
    );
  }

  @override
  Widget build(BuildContext context) {
    final effectiveCardKey = Key(
      'room_card_${room.roomId.isNotEmpty ? room.roomId : (room.id.isNotEmpty ? room.id : 'room')}',
    );

    return AspectRatio(
      aspectRatio: 3 / 4,
      child: GestureDetector(
        key: effectiveCardKey,
        onTap: onTap,
        child: Container(
          decoration: BoxDecoration(
            color: PopoTheme.surface,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: PopoTheme.borderSubtle, width: 1.0),
            boxShadow: [
              BoxShadow(
                color: PopoTheme.primary.withOpacity(0.08),
                blurRadius: 10,
                offset: const Offset(0, 4),
              ),
            ],
          ),
          clipBehavior: Clip.antiAlias,
          child: Stack(
            fit: StackFit.expand,
            children: [
              // 1. Cover Image with Fallback
              _buildCoverImage(room.coverUrl),

              // 2. Gradient Overlay for Text Readability
              Container(
                decoration: const BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [
                      Colors.black38,
                      Colors.transparent,
                      Colors.transparent,
                      Colors.black87,
                    ],
                    stops: [0.0, 0.25, 0.6, 1.0],
                  ),
                ),
              ),

              // 3. Top Badges (LIVE + PK Badge + Viewers)
              Positioned(
                top: 10,
                left: 10,
                right: 10,
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    // LIVE / PK Badge
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        if (room.isLive)
                          Container(
                            key: const Key('room_card_live_badge'),
                            padding: const EdgeInsets.symmetric(
                              horizontal: 7,
                              vertical: 3,
                            ),
                            decoration: BoxDecoration(
                              color: PopoTheme.liveBadge,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Container(
                                  width: 6,
                                  height: 6,
                                  decoration: const BoxDecoration(
                                    color: Colors.white,
                                    shape: BoxShape.circle,
                                  ),
                                ),
                                const SizedBox(width: 4),
                                const Text(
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
                        if (room.isPk) ...[
                          const SizedBox(width: 4),
                          Container(
                            key: const Key('room_card_pk_badge'),
                            padding: const EdgeInsets.symmetric(
                              horizontal: 6,
                              vertical: 3,
                            ),
                            decoration: BoxDecoration(
                              gradient: PopoTheme.primaryGradient,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Text(
                              'PK',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 9,
                                fontWeight: FontWeight.w900,
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),

                    // Viewer Count Badge
                    Container(
                      key: const Key('room_card_viewer_badge'),
                      padding: const EdgeInsets.symmetric(
                        horizontal: 7,
                        vertical: 3,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.black.withOpacity(0.55),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.remove_red_eye_rounded,
                            size: 11,
                            color: Colors.white70,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            room.viewersFormatted,
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),

              // 4. Bottom Host Info & Room Title
              Positioned(
                bottom: 10,
                left: 10,
                right: 10,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    // Category pill
                    if (room.category.isNotEmpty &&
                        room.category.toLowerCase() != 'live') ...[
                      Container(
                        margin: const EdgeInsets.only(bottom: 4),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 6,
                          vertical: 2,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.black.withOpacity(0.6),
                          borderRadius: BorderRadius.circular(4),
                          border: Border.all(
                            color: PopoTheme.primary.withOpacity(0.4),
                            width: 0.5,
                          ),
                        ),
                        child: Text(
                          room.category.toUpperCase(),
                          style: const TextStyle(
                            color: PopoTheme.cyan,
                            fontSize: 9,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.5,
                          ),
                        ),
                      ),
                    ],
                    // Title
                    Text(
                      room.title,
                      key: const Key('room_card_title'),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        shadows: [
                          Shadow(
                            color: Colors.black87,
                            blurRadius: 4,
                            offset: Offset(0, 1),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 6),

                    // Host Row (Avatar, Nickname, Flag)
                    Row(
                      children: [
                        // Host Avatar
                        _buildHostAvatar(
                          room.host.avatarUrl,
                          room.host.nickname,
                        ),
                        const SizedBox(width: 6),

                        // Host Nickname
                        Expanded(
                          child: Row(
                            children: [
                              Flexible(
                                child: Text(
                                  room.host.nickname,
                                  key: const Key('room_card_host_nickname'),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    color: Colors.white70,
                                    fontSize: 11,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ),
                              if (room.host.isVerified) ...[
                                const SizedBox(width: 3),
                                const Icon(
                                  Icons.verified,
                                  color: PopoTheme.cyan,
                                  size: 12,
                                ),
                              ],
                            ],
                          ),
                        ),

                        // Country Flag
                        if (room.flagEmoji.isNotEmpty)
                          Text(
                            room.flagEmoji,
                            style: const TextStyle(fontSize: 12),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildCoverImage(String? coverUrl) {
    if (coverUrl != null &&
        coverUrl.isNotEmpty &&
        (coverUrl.startsWith('http') || coverUrl.startsWith('/'))) {
      final effectiveUrl = coverUrl.startsWith('http')
          ? coverUrl
          : '${ApiConfig.baseUrl}$coverUrl';
      return Image.network(
        effectiveUrl,
        fit: BoxFit.cover,
        errorBuilder: (_, __, ___) => _buildFallbackBackground(),
        loadingBuilder: (context, child, loadingProgress) {
          if (loadingProgress == null) return child;
          return _buildFallbackBackground();
        },
      );
    }
    return _buildFallbackBackground();
  }

  Widget _buildFallbackBackground() {
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF2A1435), Color(0xFF161622)],
        ),
      ),
      child: Center(
        child: Icon(
          Icons.live_tv_rounded,
          size: 40,
          color: PopoTheme.primary.withOpacity(0.3),
        ),
      ),
    );
  }

  Widget _buildHostAvatar(String? avatarUrl, String nickname) {
    final initials = nickname.isNotEmpty ? nickname[0].toUpperCase() : 'P';
    if (avatarUrl != null &&
        avatarUrl.isNotEmpty &&
        !avatarUrl.contains('default.png') &&
        avatarUrl.startsWith('http')) {
      return CircleAvatar(
        radius: 11,
        backgroundImage: NetworkImage(avatarUrl),
        backgroundColor: PopoTheme.surface,
      );
    }
    return CircleAvatar(
      radius: 11,
      backgroundColor: PopoTheme.primary.withOpacity(0.18),
      child: Text(
        initials,
        style: const TextStyle(
          color: PopoTheme.primary,
          fontSize: 10,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }
}
