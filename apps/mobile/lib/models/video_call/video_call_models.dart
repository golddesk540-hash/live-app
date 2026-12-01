// POPO LIVE — VIDEO CALL DATA MODELS
// Full Parity Phase F2: Paid 1-to-1 Video Calls

class VideoCallRateModel {
  final String id;
  final String rateId;
  final String tierName;
  final String? hostUserId;
  final int coinsPerMinute;
  final double hostSharePercent;
  final bool isActive;
  final String? description;
  final List<int> supportedIntervals;

  const VideoCallRateModel({
    required this.id,
    required this.rateId,
    required this.tierName,
    this.hostUserId,
    required this.coinsPerMinute,
    required this.hostSharePercent,
    required this.isActive,
    this.description,
    this.supportedIntervals = const [60],
  });

  factory VideoCallRateModel.fromJson(Map<String, dynamic> json) {
    return VideoCallRateModel(
      id: json['id']?.toString() ?? '',
      rateId: json['rateId']?.toString() ?? json['rate_id']?.toString() ?? '',
      tierName: json['tierName']?.toString() ?? json['tier_name']?.toString() ?? 'standard',
      hostUserId: json['hostUserId']?.toString() ?? json['host_user_id']?.toString(),
      coinsPerMinute: (json['coinsPerMinute'] ?? json['coins_per_minute'] ?? 60) as int,
      hostSharePercent: (json['hostSharePercent'] ?? json['host_share_percent'] ?? 70.0).toDouble(),
      isActive: json['isActive'] ?? json['is_active'] ?? true,
      description: json['description']?.toString(),
      supportedIntervals: (json['supportedIntervals'] as List<dynamic>?)
              ?.map((e) => (e as num).toInt())
              .toList() ??
          const [60],
    );
  }
}

class VideoCallSessionModel {
  final String id;
  final String sessionId;
  final String callerId;
  final String receiverId;
  final int coinsPerMinute;
  final double hostSharePercent;
  final String status;
  final String mediaState;
  final String channelName;
  final String? callerToken;
  final String? receiverToken;
  final int? callerUid;
  final int? receiverUid;
  final int durationSeconds;
  final int billedMinutes;
  final int totalCoinsCharged;
  final int totalHostPointsEarned;
  final String? endReason;
  final DateTime startedAt;
  final DateTime? connectedAt;
  final DateTime? endedAt;

  const VideoCallSessionModel({
    required this.id,
    required this.sessionId,
    required this.callerId,
    required this.receiverId,
    required this.coinsPerMinute,
    required this.hostSharePercent,
    required this.status,
    required this.mediaState,
    required this.channelName,
    this.callerToken,
    this.receiverToken,
    this.callerUid,
    this.receiverUid,
    required this.durationSeconds,
    required this.billedMinutes,
    required this.totalCoinsCharged,
    required this.totalHostPointsEarned,
    this.endReason,
    required this.startedAt,
    this.connectedAt,
    this.endedAt,
  });

  factory VideoCallSessionModel.fromJson(Map<String, dynamic> json) {
    return VideoCallSessionModel(
      id: json['id']?.toString() ?? '',
      sessionId: json['sessionId']?.toString() ?? json['session_id']?.toString() ?? '',
      callerId: json['callerId']?.toString() ?? json['caller_id']?.toString() ?? '',
      receiverId: json['receiverId']?.toString() ?? json['receiver_id']?.toString() ?? '',
      coinsPerMinute: (json['coinsPerMinute'] ?? json['coins_per_minute'] ?? 60) as int,
      hostSharePercent: (json['hostSharePercent'] ?? json['host_share_percent'] ?? 70.0).toDouble(),
      status: json['status']?.toString() ?? 'initiated',
      mediaState: json['mediaState']?.toString() ?? json['media_state']?.toString() ?? 'disconnected',
      channelName: json['channelName']?.toString() ?? json['channel_name']?.toString() ?? '',
      callerToken: json['callerToken']?.toString() ?? json['caller_token']?.toString(),
      receiverToken: json['receiverToken']?.toString() ?? json['receiver_token']?.toString(),
      callerUid: json['callerUid'] as int? ?? json['caller_uid'] as int?,
      receiverUid: json['receiverUid'] as int? ?? json['receiver_uid'] as int?,
      durationSeconds: (json['durationSeconds'] ?? json['duration_seconds'] ?? 0) as int,
      billedMinutes: (json['billedMinutes'] ?? json['billed_minutes'] ?? 0) as int,
      totalCoinsCharged: (json['totalCoinsCharged'] ?? json['total_coins_charged'] ?? 0) as int,
      totalHostPointsEarned: (json['totalHostPointsEarned'] ?? json['total_host_points_earned'] ?? 0) as int,
      endReason: json['endReason']?.toString() ?? json['end_reason']?.toString(),
      startedAt: json['startedAt'] != null
          ? DateTime.tryParse(json['startedAt'].toString()) ?? DateTime.now()
          : (json['started_at'] != null ? DateTime.tryParse(json['started_at'].toString()) ?? DateTime.now() : DateTime.now()),
      connectedAt: json['connectedAt'] != null
          ? DateTime.tryParse(json['connectedAt'].toString())
          : (json['connected_at'] != null ? DateTime.tryParse(json['connected_at'].toString()) : null),
      endedAt: json['endedAt'] != null
          ? DateTime.tryParse(json['endedAt'].toString())
          : (json['ended_at'] != null ? DateTime.tryParse(json['ended_at'].toString()) : null),
    );
  }
}

class VideoCallHistoryItemModel {
  final String sessionId;
  final String callerId;
  final String receiverId;
  final bool isCaller;
  final String peerId;
  final String peerNickname;
  final String peerAvatarUrl;
  final String? peerPoppoId;
  final String status;
  final DateTime startedAt;
  final DateTime? connectedAt;
  final DateTime? endedAt;
  final int durationSeconds;
  final int billedMinutes;
  final int coinsCharged;
  final int hostPointsEarned;
  final int coinsPerMinute;
  final String? endReason;

  const VideoCallHistoryItemModel({
    required this.sessionId,
    required this.callerId,
    required this.receiverId,
    required this.isCaller,
    required this.peerId,
    required this.peerNickname,
    required this.peerAvatarUrl,
    this.peerPoppoId,
    required this.status,
    required this.startedAt,
    this.connectedAt,
    this.endedAt,
    required this.durationSeconds,
    required this.billedMinutes,
    required this.coinsCharged,
    required this.hostPointsEarned,
    required this.coinsPerMinute,
    this.endReason,
  });

  factory VideoCallHistoryItemModel.fromJson(Map<String, dynamic> json) {
    return VideoCallHistoryItemModel(
      sessionId: json['sessionId']?.toString() ?? json['session_id']?.toString() ?? '',
      callerId: json['callerId']?.toString() ?? json['caller_id']?.toString() ?? '',
      receiverId: json['receiverId']?.toString() ?? json['receiver_id']?.toString() ?? '',
      isCaller: json['isCaller'] ?? json['is_caller'] ?? true,
      peerId: json['peerId']?.toString() ?? json['peer_id']?.toString() ?? '',
      peerNickname: json['peerNickname']?.toString() ?? json['peer_nickname']?.toString() ?? 'Kigio User',
      peerAvatarUrl: json['peerAvatarUrl']?.toString() ?? json['peer_avatar_url']?.toString() ?? '/avatars/default.png',
      peerPoppoId: json['peerPoppoId']?.toString() ?? json['peer_poppo_id']?.toString(),
      status: json['status']?.toString() ?? 'ended',
      startedAt: json['startedAt'] != null
          ? DateTime.tryParse(json['startedAt'].toString()) ?? DateTime.now()
          : (json['started_at'] != null ? DateTime.tryParse(json['started_at'].toString()) ?? DateTime.now() : DateTime.now()),
      connectedAt: json['connectedAt'] != null
          ? DateTime.tryParse(json['connectedAt'].toString())
          : (json['connected_at'] != null ? DateTime.tryParse(json['connected_at'].toString()) : null),
      endedAt: json['endedAt'] != null
          ? DateTime.tryParse(json['endedAt'].toString())
          : (json['ended_at'] != null ? DateTime.tryParse(json['ended_at'].toString()) : null),
      durationSeconds: (json['durationSeconds'] ?? json['duration_seconds'] ?? 0) as int,
      billedMinutes: (json['billedMinutes'] ?? json['billed_minutes'] ?? 0) as int,
      coinsCharged: (json['coinsCharged'] ?? json['coins_charged'] ?? 0) as int,
      hostPointsEarned: (json['hostPointsEarned'] ?? json['host_points_earned'] ?? 0) as int,
      coinsPerMinute: (json['coinsPerMinute'] ?? json['coins_per_minute'] ?? 60) as int,
      endReason: json['endReason']?.toString() ?? json['end_reason']?.toString(),
    );
  }
}
