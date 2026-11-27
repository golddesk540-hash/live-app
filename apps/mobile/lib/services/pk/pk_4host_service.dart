import '../../api/api_client.dart';
import '../../api/api_config.dart';
import '../../api/api_response.dart';

class FourHostParticipant {
  final String id;
  final String battleId;
  final int slotNumber;
  final String hostId;
  final String? liveRoomId;
  final String roomNumber;
  final String hostNickname;
  final String? hostAvatar;
  final String status;
  final int score;
  final bool isWinner;
  final int? rank;

  FourHostParticipant({
    required this.id,
    required this.battleId,
    required this.slotNumber,
    required this.hostId,
    this.liveRoomId,
    required this.roomNumber,
    required this.hostNickname,
    this.hostAvatar,
    required this.status,
    required this.score,
    required this.isWinner,
    this.rank,
  });

  factory FourHostParticipant.fromJson(Map<String, dynamic> json) {
    return FourHostParticipant(
      id: json['id']?.toString() ?? '',
      battleId: json['battleId']?.toString() ?? '',
      slotNumber: int.tryParse(json['slotNumber']?.toString() ?? '1') ?? 1,
      hostId: json['hostId']?.toString() ?? '',
      liveRoomId: json['liveRoomId']?.toString(),
      roomNumber: json['roomNumber']?.toString() ?? '',
      hostNickname: json['hostNickname']?.toString() ?? 'Host',
      hostAvatar: json['hostAvatar']?.toString(),
      status: json['status']?.toString() ?? 'invited',
      score: int.tryParse(json['score']?.toString() ?? '0') ?? 0,
      isWinner: json['isWinner'] == true,
      rank: json['rank'] != null ? int.tryParse(json['rank'].toString()) : null,
    );
  }
}

class FourHostBattleState {
  final String id;
  final String battleType;
  final String status;
  final int maxSlots;
  final String createdByHostId;
  final int durationSeconds;
  final int remainingSeconds;
  final String timerStatus;
  final String? leadingHostId;
  final String? winnerHostId;
  final String? winnerBoostId;
  final List<FourHostParticipant> participants;

  FourHostBattleState({
    required this.id,
    required this.battleType,
    required this.status,
    required this.maxSlots,
    required this.createdByHostId,
    required this.durationSeconds,
    required this.remainingSeconds,
    required this.timerStatus,
    this.leadingHostId,
    this.winnerHostId,
    this.winnerBoostId,
    required this.participants,
  });

  factory FourHostBattleState.fromJson(Map<String, dynamic> json) {
    final rawParts = json['participants'] as List? ?? [];
    return FourHostBattleState(
      id: json['id']?.toString() ?? '',
      battleType: json['battleType']?.toString() ?? '4_host',
      status: json['status']?.toString() ?? 'created',
      maxSlots: int.tryParse(json['maxSlots']?.toString() ?? '4') ?? 4,
      createdByHostId: json['createdByHostId']?.toString() ?? '',
      durationSeconds: int.tryParse(json['durationSeconds']?.toString() ?? '300') ?? 300,
      remainingSeconds: int.tryParse(json['remainingSeconds']?.toString() ?? '300') ?? 300,
      timerStatus: json['timerStatus']?.toString() ?? 'paused',
      leadingHostId: json['leadingHostId']?.toString(),
      winnerHostId: json['winnerHostId']?.toString(),
      winnerBoostId: json['winnerBoostId']?.toString(),
      participants: rawParts
          .whereType<Map<String, dynamic>>()
          .map(FourHostParticipant.fromJson)
          .toList(),
    );
  }
}

class Pk4HostService {
  final ApiClient _api = ApiClient.instance;

  Future<ApiResponse<FourHostBattleState>> createBattle({
    String? roomNumber,
    int durationSeconds = 300,
  }) async {
    if (!ApiConfig.pk4HostFeatureEnabled) {
      return ApiResponse.failure('4-Host PK feature is currently disabled.');
    }
    final res = await _api.post(
      '/api/pk/4host/create',
      body: {
        if (roomNumber != null) 'roomNumber': roomNumber,
        'durationSeconds': durationSeconds,
      },
    );
    if (res.isSuccess && res.data is Map && res.data['battle'] is Map<String, dynamic>) {
      return ApiResponse.success(
        FourHostBattleState.fromJson(res.data['battle'] as Map<String, dynamic>),
      );
    }
    return ApiResponse.failure(res.error ?? 'Failed to create 4-host PK battle.');
  }

  Future<ApiResponse<FourHostBattleState>> getBattle(String battleId) async {
    final res = await _api.get('/api/pk/4host/$battleId');
    if (res.isSuccess && res.data is Map && res.data['battle'] is Map<String, dynamic>) {
      return ApiResponse.success(
        FourHostBattleState.fromJson(res.data['battle'] as Map<String, dynamic>),
      );
    }
    return ApiResponse.failure(res.error ?? 'Failed to load 4-host PK battle.');
  }

  Future<ApiResponse<Map<String, dynamic>>> inviteHost({
    required String battleId,
    required String targetHostId,
    required int slotNumber,
  }) async {
    final res = await _api.post(
      '/api/pk/4host/$battleId/invite',
      body: {
        'targetHostId': targetHostId,
        'slotNumber': slotNumber,
      },
    );
    if (res.isSuccess && res.data is Map<String, dynamic>) {
      return ApiResponse.success(res.data as Map<String, dynamic>);
    }
    return ApiResponse.failure(res.error ?? 'Failed to invite host.');
  }

  Future<ApiResponse<Map<String, dynamic>>> respondInvitation({
    required String battleId,
    required String action,
  }) async {
    final res = await _api.post(
      '/api/pk/4host/$battleId/respond',
      body: {'action': action},
    );
    if (res.isSuccess && res.data is Map<String, dynamic>) {
      return ApiResponse.success(res.data as Map<String, dynamic>);
    }
    return ApiResponse.failure(res.error ?? 'Failed to respond to invitation.');
  }

  Future<ApiResponse<FourHostBattleState>> startBattle(String battleId) async {
    final res = await _api.post(
      '/api/pk/4host/$battleId/start',
      body: {},
    );
    if (res.isSuccess && res.data is Map && res.data['battle'] is Map<String, dynamic>) {
      return ApiResponse.success(
        FourHostBattleState.fromJson(res.data['battle'] as Map<String, dynamic>),
      );
    }
    return ApiResponse.failure(res.error ?? 'Failed to start 4-host PK battle.');
  }

  Future<ApiResponse<Map<String, dynamic>>> cancelBattle(String battleId) async {
    final res = await _api.post(
      '/api/pk/4host/$battleId/cancel',
      body: {},
    );
    if (res.isSuccess && res.data is Map<String, dynamic>) {
      return ApiResponse.success(res.data as Map<String, dynamic>);
    }
    return ApiResponse.failure(res.error ?? 'Failed to cancel battle.');
  }

  Future<ApiResponse<Map<String, dynamic>>> scoreSlot({
    required String battleId,
    required int slotNumber,
    required String giftId,
    int quantity = 1,
    String? idempotencyKey,
  }) async {
    final res = await _api.post(
      '/api/pk/4host/$battleId/score',
      body: {
        'slotNumber': slotNumber,
        'giftId': giftId,
        'quantity': quantity,
        if (idempotencyKey != null) 'idempotencyKey': idempotencyKey,
      },
    );
    if (res.isSuccess && res.data is Map<String, dynamic>) {
      return ApiResponse.success(res.data as Map<String, dynamic>);
    }
    return ApiResponse.failure(res.error ?? 'Failed to send gift.');
  }

  Future<ApiResponse<Map<String, dynamic>>> completeBattle(String battleId) async {
    final res = await _api.post(
      '/api/pk/4host/$battleId/complete',
      body: {'reason': 'timer_expired'},
    );
    if (res.isSuccess && res.data is Map<String, dynamic>) {
      return ApiResponse.success(res.data as Map<String, dynamic>);
    }
    return ApiResponse.failure(res.error ?? 'Failed to complete battle.');
  }

  Future<ApiResponse<Map<String, dynamic>>> getResult(String battleId) async {
    final res = await _api.get('/api/pk/4host/$battleId/result');
    if (res.isSuccess && res.data is Map<String, dynamic>) {
      return ApiResponse.success(res.data as Map<String, dynamic>);
    }
    return ApiResponse.failure(res.error ?? 'Failed to fetch battle result.');
  }
}
