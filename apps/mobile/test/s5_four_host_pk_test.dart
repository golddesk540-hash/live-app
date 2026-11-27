import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/models/pk/pk_models.dart';
import 'package:popo_live/services/pk/pk_4host_service.dart';
import 'package:popo_live/screens/pk/pk_battle_type_screen.dart';
import 'package:popo_live/screens/pk/pk_4host_lobby_screen.dart';

final Uint8List _kTransparentImageBytes = Uint8List.fromList(<int>[
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D, 0x49,
  0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06,
  0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44,
  0x41, 0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00, 0x05, 0x00, 0x01, 0x0D,
  0x0A, 0x2D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42,
  0x60, 0x82
]);

class _TestHttpOverrides extends HttpOverrides {
  @override
  HttpClient createHttpClient(SecurityContext? context) => _MockHttpClient();
}

class _MockHttpClient extends Fake implements HttpClient {
  @override
  bool autoUncompress = true;

  @override
  Future<HttpClientRequest> getUrl(Uri url) async => _MockHttpClientRequest();

  @override
  Future<HttpClientRequest> postUrl(Uri url) async => _MockHttpClientRequest();
}

class _MockHttpClientRequest extends Fake implements HttpClientRequest {
  @override
  final HttpHeaders headers = _MockHttpHeaders();

  @override
  void add(List<int> data) {}

  @override
  Future<HttpClientResponse> close() async => _MockHttpClientResponse();
}

class _MockHttpHeaders extends Fake implements HttpHeaders {
  @override
  void set(String name, Object value, {bool preserveHeaderCase = false}) {}
}

class _MockHttpClientResponse extends Fake implements HttpClientResponse {
  @override
  int get statusCode => 200;

  @override
  int get contentLength => _kTransparentImageBytes.length;

  @override
  HttpClientResponseCompressionState get compressionState =>
      HttpClientResponseCompressionState.notCompressed;

  @override
  StreamSubscription<List<int>> listen(
    void Function(List<int> event)? onData, {
    Function? onError,
    void Function()? onDone,
    bool? cancelOnError,
  }) {
    return Stream<List<int>>.fromIterable(<List<int>>[_kTransparentImageBytes])
        .listen(onData, onError: onError, onDone: onDone, cancelOnError: cancelOnError);
  }
}

void main() {
  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  group('POPO LIVE S5 PROMPT 4 — 4-Host PK Mobile & Model Verification', () {
    test('1. Feature Flag Verification (USE_PK_4HOST=true)', () {
      expect(ApiConfig.pk4HostFeatureEnabled, isTrue, reason: 'pk4HostFeatureEnabled must be true');
      expect(ApiConfig.usePk4HostApi, isTrue, reason: 'usePk4HostApi must be true');
      expect(ApiConfig.usePk4Host, isTrue, reason: 'usePk4Host getter must be true');
      expect(ApiConfig.pk4Host, isTrue, reason: 'pk4Host getter alias must be true');
    });

    testWidgets('2. PKBattleTypeScreen renders clearly labeled "4-Host PK" card and navigates', (WidgetTester tester) async {
      await tester.binding.setSurfaceSize(const Size(400, 800));

      await tester.pumpWidget(
        const MaterialApp(
          home: PkBattleTypeScreen(),
        ),
      );
      await tester.pumpAndSettle();

      // Check title
      expect(find.text('Select PK Type'), findsOneWidget);

      // Verify 1v1 Card is rendered
      expect(find.byKey(const Key('pk_type_1v1_card')), findsOneWidget);
      expect(find.text('1v1 PK Faceoff'), findsOneWidget);

      // Verify clearly labeled 4-Host PK Card is rendered
      final card4HostFinder = find.byKey(const Key('pk_type_4host_card'));
      expect(card4HostFinder, findsOneWidget, reason: '4-Host PK card must be reachable and rendered');
      expect(find.text('4-Host PK Arena'), findsOneWidget);
      expect(find.text('4-Host PK'), findsOneWidget);

      // Tap 4-Host PK Card
      await tester.tap(card4HostFinder);
      await tester.pumpAndSettle();

      // Tap Continue Button
      final continueBtnFinder = find.byKey(const Key('pk_type_continue_button'));
      expect(continueBtnFinder, findsOneWidget);
      await tester.tap(continueBtnFinder);
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      // Verify it routes to Pk4HostLobbyScreen
      expect(find.byType(Pk4HostLobbyScreen), findsOneWidget, reason: 'Navigates to 4-Host lobby');
    });

    test('3. 4-Host PK Data Models and Serialization Verification', () {
      final participantJson = {
        'id': 'part_001',
        'battleId': 'battle_001',
        'slotNumber': 2,
        'hostId': '00000000-0000-0000-0000-000000000f42',
        'roomNumber': '880002',
        'hostNickname': 'F4 Host Beta',
        'hostAvatar': '/avatars/beta.png',
        'status': 'active',
        'score': 400,
        'isWinner': true,
        'rank': 1,
        'joinedAt': DateTime.now().toIso8601String(),
        'readyAt': DateTime.now().toIso8601String(),
      };

      final participant = FourHostParticipant.fromJson(participantJson);
      expect(participant.id, 'part_001');
      expect(participant.slotNumber, 2);
      expect(participant.hostNickname, 'F4 Host Beta');
      expect(participant.score, 400);
      expect(participant.isWinner, isTrue);
      expect(participant.rank, 1);
      expect(participant.status, 'active');

      final battleJson = {
        'id': 'battle_001',
        'battleType': '4_host',
        'status': 'active',
        'maxSlots': 4,
        'createdByHostId': '00000000-0000-0000-0000-000000000f41',
        'durationSeconds': 300,
        'remainingSeconds': 285,
        'timerStatus': 'running',
        'participants': [participantJson],
      };

      final battle = FourHostBattleState.fromJson(battleJson);
      expect(battle.id, 'battle_001');
      expect(battle.battleType, '4_host');
      expect(battle.status, 'active');
      expect(battle.maxSlots, 4);
      expect(battle.participants.length, 1);
      expect(battle.participants[0].slotNumber, 2);
    });

    test('4. 1v1 PK Model Regression Walk', () {
      final battle1v1Json = {
        'id': 'battle_1v1_canonical',
        'battleType': '1v1',
        'status': 'active',
        'matchMethod': 'invite',
        'hostA': {
          'id': 'host_a',
          'roomNumber': '880001',
          'nickname': 'Host A',
          'avatar': '/avatars/a.png',
          'score': 120,
        },
        'hostB': {
          'id': 'host_b',
          'roomNumber': '880002',
          'nickname': 'Host B',
          'avatar': '/avatars/b.png',
          'score': 180,
        },
      };

      final battle1v1 = PkBattle.fromJson(battle1v1Json);
      expect(battle1v1.battleType, '1v1');
      expect(battle1v1.status, 'active');
      expect(battle1v1.hostA.nickname, 'Host A');
      expect(battle1v1.hostB.nickname, 'Host B');
      expect(battle1v1.hostA.score, 120);
      expect(battle1v1.hostB.score, 180);
    });
  });
}
