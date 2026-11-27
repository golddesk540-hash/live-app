/**
 * POPO LIVE — NEARBY LIVE HOST MODEL
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Phase F1 Prompt 3)
 */

class NearHostModel {
  final String hostId;
  final String hostPoppoId;
  final String nickname;
  final String avatarUrl;
  final String gender;
  final int hostLevel;
  final String roomId;
  final String roomNumber;
  final String roomTitle;
  final String coverUrl;
  final String category;
  final int viewerCount;
  final int coinsEarned;
  final String startedAt;
  final String? city;
  final String? countryCode;
  final double distanceKm;
  final String proximityLabel;

  const NearHostModel({
    required this.hostId,
    required this.hostPoppoId,
    required this.nickname,
    required this.avatarUrl,
    required this.gender,
    required this.hostLevel,
    required this.roomId,
    required this.roomNumber,
    required this.roomTitle,
    required this.coverUrl,
    required this.category,
    required this.viewerCount,
    required this.coinsEarned,
    required this.startedAt,
    this.city,
    this.countryCode,
    required this.distanceKm,
    required this.proximityLabel,
  });

  factory NearHostModel.fromJson(Map<String, dynamic> json) {
    return NearHostModel(
      hostId: json['host_id']?.toString() ?? '',
      hostPoppoId: json['host_poppo_id']?.toString() ?? '',
      nickname: json['nickname']?.toString() ?? 'Nearby Streamer',
      avatarUrl: json['avatar_url']?.toString() ?? '/avatars/default.png',
      gender: json['gender']?.toString() ?? 'unspecified',
      hostLevel: int.tryParse(json['host_level']?.toString() ?? '1') ?? 1,
      roomId: json['room_id']?.toString() ?? '',
      roomNumber: json['room_number']?.toString() ?? '',
      roomTitle: json['room_title']?.toString() ?? 'Live Stream',
      coverUrl: json['cover_url']?.toString() ?? '/covers/default.jpg',
      category: json['category']?.toString() ?? 'live',
      viewerCount: int.tryParse(json['viewer_count']?.toString() ?? '0') ?? 0,
      coinsEarned: int.tryParse(json['coins_earned']?.toString() ?? '0') ?? 0,
      startedAt: json['started_at']?.toString() ?? '',
      city: json['city']?.toString(),
      countryCode: json['country_code']?.toString(),
      distanceKm: double.tryParse(json['distance_km']?.toString() ?? '0.0') ?? 0.0,
      proximityLabel: json['proximity_label']?.toString() ?? '< 1 km',
    );
  }
}
