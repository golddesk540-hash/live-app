import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/design/design_fixtures.dart';
import 'package:popo_live/models/pk/pk_models.dart';
import 'package:popo_live/screens/gifts/lucky_gift_sheet.dart';
import 'package:popo_live/screens/gifts/widgets/universal_gift_panel.dart';
import 'package:popo_live/screens/live/viewer_room_screen.dart';
import 'package:popo_live/screens/party/party_room_screen.dart';
import 'package:popo_live/screens/pk/pk_4host_battle_screen.dart';
import 'package:popo_live/screens/pk/pk_battle_screen.dart';
import 'package:popo_live/services/pk/pk_4host_service.dart';
import 'package:popo_live/theme/popo_theme.dart';

final Uint8List _kTransparentImageBytes = Uint8List.fromList(<int>[
  0x89,
  0x50,
  0x4E,
  0x47,
  0x0D,
  0x0A,
  0x1A,
  0x0A,
  0x00,
  0x00,
  0x00,
  0x0D,
  0x49,
  0x48,
  0x44,
  0x52,
  0x00,
  0x00,
  0x00,
  0x01,
  0x00,
  0x00,
  0x00,
  0x01,
  0x08,
  0x06,
  0x00,
  0x00,
  0x00,
  0x1F,
  0x15,
  0xC4,
  0x89,
  0x00,
  0x00,
  0x00,
  0x0A,
  0x49,
  0x44,
  0x41,
  0x54,
  0x78,
  0x9C,
  0x63,
  0x00,
  0x01,
  0x00,
  0x00,
  0x05,
  0x00,
  0x01,
  0x0D,
  0x0A,
  0x2D,
  0xB4,
  0x00,
  0x00,
  0x00,
  0x00,
  0x49,
  0x45,
  0x4E,
  0x44,
  0xAE,
  0x42,
  0x60,
  0x82,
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

  @override
  Future<HttpClientRequest> openUrl(String method, Uri url) async =>
      _MockHttpClientRequest();

  @override
  void close({bool force = false}) {}
}

class _MockHttpClientRequest extends Fake implements HttpClientRequest {
  @override
  final HttpHeaders headers = _MockHttpHeaders();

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
    return Stream<List<int>>.fromIterable([_kTransparentImageBytes]).listen(
      onData,
      onError: onError,
      onDone: onDone,
      cancelOnError: cancelOnError,
    );
  }
}

void main() {
  final prevLive = ApiConfig.useLiveApi;
  final prevParty = ApiConfig.usePartyApi;
  final prevEconomy = ApiConfig.useEconomyApi;
  final prevWs = ApiConfig.useRealWebsocket;

  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  tearDownAll(() {
    HttpOverrides.global = null;
    ApiConfig.useLiveApi = prevLive;
    ApiConfig.usePartyApi = prevParty;
    ApiConfig.useEconomyApi = prevEconomy;
    ApiConfig.useRealWebsocket = prevWs;
  });

  setUp(() {
    ApiConfig.useLiveApi = false;
    ApiConfig.usePartyApi = false;
    ApiConfig.useEconomyApi = false;
    ApiConfig.useRealWebsocket = false;
    DesignFixtures.reset();
  });

  Widget wrap(Widget child) {
    return MaterialApp(
      theme: PopoTheme.purpleTheme,
      home: child,
    );
  }

  group('K3 Prompt 02 - Live, Party, PK, Gifts & Lucky UX Verification', () {
    testWidgets('1. ViewerRoomScreen renders live room cleanly',
        (tester) async {
      final room = DesignFixtures.liveRooms.first;
      await tester.pumpWidget(
        wrap(ViewerRoomScreen(key: UniqueKey(), roomId: room.id)),
      );
      await tester.pump();
      expect(find.byType(ViewerRoomScreen), findsOneWidget);
    });

    testWidgets('2. PartyRoomScreen preserves 9-seat arrangement',
        (tester) async {
      final partyRoom = DesignFixtures.partyRooms.first;
      expect(partyRoom.maxSeats, 9);
      expect(partyRoom.seats.length, 9);

      await tester.pumpWidget(
        wrap(PartyRoomScreen(key: UniqueKey(), room: partyRoom)),
      );
      await tester.pump();
      expect(find.byType(PartyRoomScreen), findsOneWidget);
    });

    testWidgets(
        '3. PkBattleScreen (1v1) and Pk4HostBattleScreen (4-host) render cleanly',
        (tester) async {
      final battle = PkBattle(
        id: 'pk_test_1',
        battleType: '1v1',
        matchMethod: 'invite',
        status: 'active',
        hostA: const PkParticipant(
          id: 'h1',
          roomNumber: '10001',
          nickname: 'Host A',
          avatar: '',
          score: 1200,
        ),
        hostB: const PkParticipant(
          id: 'h2',
          roomNumber: '10002',
          nickname: 'Host B',
          avatar: '',
          score: 900,
        ),
      );

      await tester.pumpWidget(
        wrap(
          PkBattleScreen(
            key: UniqueKey(),
            battle: battle,
            currentHostId: 'h1',
          ),
        ),
      );
      await tester.pump();
      expect(find.byType(PkBattleScreen), findsOneWidget);

      final fourHostState = FourHostBattleState(
        id: 'pk4_test_1',
        battleType: '4_host',
        status: 'active',
        maxSlots: 4,
        createdByHostId: 'h1',
        durationSeconds: 300,
        remainingSeconds: 240,
        timerStatus: 'running',
        participants: [
          FourHostParticipant(
            id: 'p1',
            battleId: 'pk4_test_1',
            slotNumber: 1,
            hostId: 'h1',
            roomNumber: '10001',
            hostNickname: 'Amina',
            status: 'joined',
            score: 400,
            isWinner: false,
          ),
          FourHostParticipant(
            id: 'p2',
            battleId: 'pk4_test_1',
            slotNumber: 2,
            hostId: 'h2',
            roomNumber: '10002',
            hostNickname: 'Sana',
            status: 'joined',
            score: 350,
            isWinner: false,
          ),
          FourHostParticipant(
            id: 'p3',
            battleId: 'pk4_test_1',
            slotNumber: 3,
            hostId: 'h3',
            roomNumber: '10003',
            hostNickname: 'Hira',
            status: 'joined',
            score: 200,
            isWinner: false,
          ),
          FourHostParticipant(
            id: 'p4',
            battleId: 'pk4_test_1',
            slotNumber: 4,
            hostId: 'h4',
            roomNumber: '10004',
            hostNickname: 'Zara',
            status: 'joined',
            score: 150,
            isWinner: false,
          ),
        ],
      );

      tester.view.physicalSize = const Size(1080, 2400);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);

      await tester.pumpWidget(
        wrap(
          Pk4HostBattleScreen(
            key: UniqueKey(),
            battleId: 'pk4_test_1',
            initialState: fourHostState,
          ),
        ),
      );
      await tester.pump();
      expect(find.text('4-Host PK Arena'), findsOneWidget);
      expect(find.text('Amina'), findsOneWidget);
      expect(find.text('Zara'), findsOneWidget);
    });

    testWidgets(
        '4. UniversalGiftPanel and LuckyGiftSheet render instruction & loading states',
        (tester) async {
      await tester.pumpWidget(
        wrap(
          Scaffold(
            body: UniversalGiftPanel(
              key: UniqueKey(),
              recipientHostId: 'host_1',
              recipientNickname: 'Amina Noor',
            ),
          ),
        ),
      );
      await tester.pump();
      expect(find.byType(UniversalGiftPanel), findsOneWidget);

      await tester.pumpWidget(
        wrap(
          Scaffold(
            body: LuckyGiftSheet(
              key: UniqueKey(),
              recipientHostId: 'host_1',
            ),
          ),
        ),
      );
      await tester.pump();
      expect(
        find.text(
          'Select a lucky gift & tap Try Luck for server-authoritative odds up to 500x.',
        ),
        findsOneWidget,
      );
      expect(find.byKey(const Key('lucky_loading_state')), findsOneWidget);
    });
  });
}
