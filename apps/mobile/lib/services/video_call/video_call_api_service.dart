import 'package:flutter/foundation.dart';
import '../../api/api_client.dart';
import '../../models/video_call/video_call_models.dart';

class VideoCallApiService {
  static final VideoCallApiService instance = VideoCallApiService._();
  VideoCallApiService._();

  /// Fetches active video call rates
  Future<List<VideoCallRateModel>> fetchRates({String? hostUserId, String? tier}) async {
    try {
      final queryParams = <String, dynamic>{};
      if (hostUserId != null) queryParams['hostUserId'] = hostUserId;
      if (tier != null) queryParams['tier'] = tier;

      final res = await ApiClient.instance.get('/api/video-call/rates', queryParameters: queryParams);
      if (res.isSuccess && res.data is Map) {
        final ratesList = (res.data['rates'] as List<dynamic>?) ?? [];
        return ratesList.map((r) => VideoCallRateModel.fromJson(r as Map<String, dynamic>)).toList();
      }
    } catch (e) {
      debugPrint('[VideoCallApiService] fetchRates error: $e');
    }
    return [
      const VideoCallRateModel(
        id: 'standard',
        rateId: 'rate_standard_60',
        tierName: 'standard',
        coinsPerMinute: 60,
        hostSharePercent: 70.0,
        isActive: true,
      ),
    ];
  }

  /// Retrieves user's current wallet coin balance
  Future<int> fetchWalletCoinBalance() async {
    try {
      final res = await ApiClient.instance.get('/api/wallet/balance');
      if (res.isSuccess && res.data is Map) {
        final coins = res.data['coins'];
        if (coins is num) return coins.toInt();
      }
    } catch (e) {
      debugPrint('[VideoCallApiService] fetchWalletCoinBalance error: $e');
    }
    return 0;
  }

  /// Starts a 1-to-1 video call session
  Future<Map<String, dynamic>> startCall({
    required String receiverId,
    String? tierName,
    String? idempotencyKey,
  }) async {
    try {
      final res = await ApiClient.instance.post(
        '/api/video-call/start',
        body: {
          'receiverId': receiverId,
          if (tierName != null) 'tierName': tierName,
          if (idempotencyKey != null) 'idempotencyKey': idempotencyKey,
        },
      );

      if (res.isSuccess && res.data is Map) {
        final sessionJson = res.data['session'] as Map<String, dynamic>?;
        if (sessionJson != null) {
          return {
            'success': true,
            'session': VideoCallSessionModel.fromJson(sessionJson),
            'callerToken': res.data['callerToken'] as String?,
            'receiverToken': res.data['receiverToken'] as String?,
          };
        }
      }

      return {
        'success': false,
        'code': res.data is Map ? res.data['code'] ?? 'START_FAILED' : 'START_FAILED',
        'error': res.errorMessage ?? (res.data is Map ? res.data['error'] : 'Failed to start video call.'),
        'requiredCoins': res.data is Map ? res.data['requiredCoins'] : null,
        'availableCoins': res.data is Map ? res.data['availableCoins'] : null,
      };
    } catch (e) {
      return {'success': false, 'code': 'NETWORK_ERROR', 'error': e.toString()};
    }
  }

  /// Signals that receiver device is ringing
  Future<bool> ringCall(String sessionId) async {
    try {
      final res = await ApiClient.instance.post('/api/video-call/ring', body: {'sessionId': sessionId});
      return res.isSuccess;
    } catch (_) {
      return false;
    }
  }

  /// Receiver accepts call
  Future<VideoCallSessionModel?> acceptCall(String sessionId) async {
    try {
      final res = await ApiClient.instance.post('/api/video-call/accept', body: {'sessionId': sessionId});
      if (res.isSuccess && res.data is Map) {
        final sJson = res.data['session'] as Map<String, dynamic>?;
        if (sJson != null) return VideoCallSessionModel.fromJson(sJson);
      }
    } catch (e) {
      debugPrint('[VideoCallApiService] acceptCall error: $e');
    }
    return null;
  }

  /// Receiver rejects call
  Future<bool> rejectCall(String sessionId, {String? reason}) async {
    try {
      final res = await ApiClient.instance.post(
        '/api/video-call/reject',
        body: {'sessionId': sessionId, if (reason != null) 'reason': reason},
      );
      return res.isSuccess;
    } catch (_) {
      return false;
    }
  }

  /// Caller cancels call before answer
  Future<bool> cancelCall(String sessionId, {String? reason}) async {
    try {
      final res = await ApiClient.instance.post(
        '/api/video-call/cancel',
        body: {'sessionId': sessionId, if (reason != null) 'reason': reason},
      );
      return res.isSuccess;
    } catch (_) {
      return false;
    }
  }

  /// Confirms WebRTC connection established and triggers Minute 1 billing
  Future<VideoCallSessionModel?> mediaConnected(String sessionId) async {
    try {
      final res = await ApiClient.instance.post('/api/video-call/media-connected', body: {'sessionId': sessionId});
      if (res.isSuccess && res.data is Map) {
        final sJson = res.data['session'] as Map<String, dynamic>?;
        if (sJson != null) return VideoCallSessionModel.fromJson(sJson);
      }
    } catch (e) {
      debugPrint('[VideoCallApiService] mediaConnected error: $e');
    }
    return null;
  }

  /// Signals media drop or transient disconnect
  Future<bool> mediaDisconnected(String sessionId, {String? reason}) async {
    try {
      final res = await ApiClient.instance.post(
        '/api/video-call/media-disconnected',
        body: {'sessionId': sessionId, if (reason != null) 'reason': reason},
      );
      return res.isSuccess;
    } catch (_) {
      return false;
    }
  }

  /// Restores connection without duplicate billing
  Future<VideoCallSessionModel?> reconnect(String sessionId) async {
    try {
      final res = await ApiClient.instance.post('/api/video-call/reconnect', body: {'sessionId': sessionId});
      if (res.isSuccess && res.data is Map) {
        final sJson = res.data['session'] as Map<String, dynamic>?;
        if (sJson != null) return VideoCallSessionModel.fromJson(sJson);
      }
    } catch (e) {
      debugPrint('[VideoCallApiService] reconnect error: $e');
    }
    return null;
  }

  /// Heartbeat during active call
  Future<Map<String, dynamic>> sendHeartbeat(String sessionId, {int? clientDurationSeconds}) async {
    try {
      final res = await ApiClient.instance.post(
        '/api/video-call/heartbeat',
        body: {
          'sessionId': sessionId,
          if (clientDurationSeconds != null) 'clientDurationSeconds': clientDurationSeconds,
        },
      );
      if (res.isSuccess && res.data is Map) {
        return {
          'success': true,
          'durationSeconds': res.data['durationSeconds'] ?? 0,
          'billedMinutes': res.data['billedMinutes'] ?? 0,
          'totalCoinsCharged': res.data['totalCoinsCharged'] ?? 0,
          'callEnded': res.data['callEnded'] ?? false,
          'reason': res.data['reason'],
        };
      }
    } catch (e) {
      debugPrint('[VideoCallApiService] sendHeartbeat error: $e');
    }
    return {'success': false};
  }

  /// Ends call and receives server-confirmed summary
  Future<Map<String, dynamic>> endCall(String sessionId, {String? reason, int? clientDurationSeconds}) async {
    try {
      final res = await ApiClient.instance.post(
        '/api/video-call/end',
        body: {
          'sessionId': sessionId,
          if (reason != null) 'reason': reason,
          if (clientDurationSeconds != null) 'clientDurationSeconds': clientDurationSeconds,
        },
      );

      if (res.isSuccess && res.data is Map) {
        return {
          'success': true,
          'summary': res.data['summary'],
          'session': res.data['session'] != null
              ? VideoCallSessionModel.fromJson(res.data['session'] as Map<String, dynamic>)
              : null,
        };
      }
    } catch (e) {
      debugPrint('[VideoCallApiService] endCall error: $e');
    }
    return {'success': false};
  }

  /// Fetches paginated call history
  Future<Map<String, dynamic>> fetchCallHistory({int page = 1, int limit = 20}) async {
    try {
      final res = await ApiClient.instance.get(
        '/api/video-call/history',
        queryParameters: {'page': page, 'limit': limit},
      );

      if (res.isSuccess && res.data is Map) {
        final list = (res.data['history'] as List<dynamic>?) ?? [];
        final history = list.map((i) => VideoCallHistoryItemModel.fromJson(i as Map<String, dynamic>)).toList();
        return {
          'success': true,
          'history': history,
          'pagination': res.data['pagination'] ?? {},
        };
      }
    } catch (e) {
      debugPrint('[VideoCallApiService] fetchCallHistory error: $e');
    }
    return {'success': false, 'history': <VideoCallHistoryItemModel>[], 'pagination': {}};
  }

  /// Fetches/refreshes Agora 1-to-1 token
  Future<Map<String, dynamic>?> fetchAgoraToken(String sessionId) async {
    try {
      final res = await ApiClient.instance.get(
        '/api/video-call/token',
        queryParameters: {'sessionId': sessionId},
      );
      if (res.isSuccess && res.data is Map) {
        return res.data['tokenResult'] as Map<String, dynamic>?;
      }
    } catch (e) {
      debugPrint('[VideoCallApiService] fetchAgoraToken error: $e');
    }
    return null;
  }
}
