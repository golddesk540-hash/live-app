import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/models/video_call/video_call_models.dart';
import 'package:popo_live/screens/video_call/video_call_disabled_screen.dart';
import 'package:popo_live/screens/video_call/video_call_history_screen.dart';

void main() {
  group('S5 Prompt 2: Paid 1-to-1 Video Call Verification', () {
    test('1. Feature flags: USE_VIDEO_CALL, VIDEO_CALL and USE_VIDEO_CALL_API are active', () {
      expect(ApiConfig.videoCallFeatureEnabled, isTrue);
      expect(ApiConfig.useVideoCallApi, isTrue);
      expect(ApiConfig.useVideoCall, isTrue);
      expect(ApiConfig.videoCall, isTrue);
    });

    test('2. VideoCallRateModel: rate card serialization, 60 coins/min standard and 70% share', () {
      final json = {
        'id': 'rate_standard_60',
        'rate_id': 'rate_standard_60',
        'tier_name': 'standard',
        'coins_per_minute': 60,
        'host_share_percent': 70.0,
        'is_active': true,
        'description': 'Standard rate card',
      };

      final rate = VideoCallRateModel.fromJson(json);
      expect(rate.rateId, equals('rate_standard_60'));
      expect(rate.tierName, equals('standard'));
      expect(rate.coinsPerMinute, equals(60));
      expect(rate.hostSharePercent, equals(70.0));
      expect(rate.isActive, isTrue);

      final hostPointsPerMinute = (rate.coinsPerMinute * (rate.hostSharePercent / 100.0)).round();
      expect(hostPointsPerMinute, equals(42));
    });

    test('3. VideoCallSessionModel: session lifecycle model parsing', () {
      final json = {
        'session_id': 'vcs_test_123456',
        'caller_id': 'f334ad5c-113c-44b6-8a56-77862743d864',
        'receiver_id': 'bd2e685b-dc72-4619-a131-ab2a54935d30',
        'rate_id': 'rate_standard_60',
        'coins_per_minute': 60,
        'host_share_percent': 70.0,
        'status': 'connected',
        'channel_name': 'call_vcs_test_123456',
        'caller_token': 'rtc_token_caller_preview',
        'receiver_token': 'rtc_token_receiver_preview',
        'caller_uid': 12345,
        'receiver_uid': 67890,
        'media_state': 'connected',
        'duration_seconds': 60,
        'billed_minutes': 1,
        'total_coins_charged': 60,
        'total_host_points_earned': 42,
        'started_at': DateTime.now().toIso8601String(),
        'connected_at': DateTime.now().toIso8601String(),
      };

      final session = VideoCallSessionModel.fromJson(json);
      expect(session.sessionId, equals('vcs_test_123456'));
      expect(session.callerId, equals('f334ad5c-113c-44b6-8a56-77862743d864'));
      expect(session.receiverId, equals('bd2e685b-dc72-4619-a131-ab2a54935d30'));
      expect(session.coinsPerMinute, equals(60));
      expect(session.hostSharePercent, equals(70.0));
      expect(session.status, equals('connected'));
      expect(session.mediaState, equals('connected'));
      expect(session.billedMinutes, equals(1));
      expect(session.totalCoinsCharged, equals(60));
      expect(session.totalHostPointsEarned, equals(42));
    });

    test('4. VideoCallHistoryItemModel: caller and host history parsing', () {
      final callerJson = {
        'session_id': 'vcs_test_caller_history',
        'is_caller': true,
        'caller_id': 'f334ad5c-113c-44b6-8a56-77862743d864',
        'receiver_id': 'bd2e685b-dc72-4619-a131-ab2a54935d30',
        'peer_user_id': 'bd2e685b-dc72-4619-a131-ab2a54935d30',
        'peer_nickname': 'RivalStar_1464',
        'peer_avatar_url': '/avatars/default.png',
        'peer_poppo_id': '6453488',
        'status': 'ended',
        'duration_seconds': 75,
        'billed_minutes': 2,
        'coins_charged': 120,
        'host_points_earned': 84,
        'coins_per_minute': 60,
        'end_reason': 'caller_hangup',
        'started_at': DateTime.now().toIso8601String(),
      };

      final callerHistory = VideoCallHistoryItemModel.fromJson(callerJson);
      expect(callerHistory.sessionId, equals('vcs_test_caller_history'));
      expect(callerHistory.isCaller, isTrue);
      expect(callerHistory.peerNickname, equals('RivalStar_1464'));
      expect(callerHistory.billedMinutes, equals(2));
      expect(callerHistory.coinsCharged, equals(120));
      expect(callerHistory.status, equals('ended'));

      final hostJson = {
        'session_id': 'vcs_test_host_history',
        'is_caller': false,
        'caller_id': 'f334ad5c-113c-44b6-8a56-77862743d864',
        'receiver_id': 'bd2e685b-dc72-4619-a131-ab2a54935d30',
        'peer_user_id': 'f334ad5c-113c-44b6-8a56-77862743d864',
        'peer_nickname': 'Auditor_8028',
        'peer_avatar_url': '/avatars/default.png',
        'peer_poppo_id': '8028001',
        'status': 'ended',
        'duration_seconds': 75,
        'billed_minutes': 2,
        'coins_charged': 120,
        'host_points_earned': 84,
        'coins_per_minute': 60,
        'end_reason': 'caller_hangup',
        'started_at': DateTime.now().toIso8601String(),
      };

      final hostHistory = VideoCallHistoryItemModel.fromJson(hostJson);
      expect(hostHistory.sessionId, equals('vcs_test_host_history'));
      expect(hostHistory.isCaller, isFalse);
      expect(hostHistory.peerNickname, equals('Auditor_8028'));
      expect(hostHistory.hostPointsEarned, equals(84));
    });

    testWidgets('5. Disabled screen redirects to active history when USE_VIDEO_CALL=true', (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: VideoCallDisabledScreen(),
        ),
      );
      await tester.pump();

      // Should render VideoCallHistoryScreen instead of "Video calls are turned off"
      expect(find.byType(VideoCallHistoryScreen), findsOneWidget);
      expect(find.text('Video calls are turned off'), findsNothing);
    });
  });
}
