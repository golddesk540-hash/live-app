import 'package:flutter/foundation.dart';
import '../../api/api_client.dart';
import '../../api/api_response.dart';
import '../../models/gifts/lucky_gift_models.dart';

class LuckyGiftService {
  final ApiClient _client;

  LuckyGiftService({ApiClient? client}) : _client = client ?? ApiClient.instance;

  static final LuckyGiftService instance = LuckyGiftService();

  /// Retrieves the public Lucky Gift catalog from backend
  Future<List<LuckyGiftItemModel>> fetchCatalog() async {
    try {
      final res = await _client.get('/api/gifts/lucky');
      if (res.isSuccess && res.data is Map) {
        final list = (res.data['gifts'] as List<dynamic>?) ?? [];
        return list.map((g) => LuckyGiftItemModel.fromJson(g as Map<String, dynamic>)).toList();
      }
    } catch (e) {
      debugPrint('[LuckyGiftService] fetchCatalog error: $e');
    }
    return [];
  }

  /// Sends a lucky gift and receives server-authoritative random roll result
  Future<ApiResponse<dynamic>> sendLuckyGift({
    required String giftId,
    required String recipientId,
    String? liveRoomId,
    String? idempotencyKey,
  }) async {
    return _client.post(
      '/api/gifts/lucky/send',
      body: {
        'giftId': giftId,
        'recipientId': recipientId,
        if (liveRoomId != null) 'liveRoomId': liveRoomId,
        if (idempotencyKey != null) 'idempotencyKey': idempotencyKey,
      },
    );
  }
}
