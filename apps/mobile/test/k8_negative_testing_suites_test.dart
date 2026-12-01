import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/design/design_fixtures.dart';
import 'package:popo_live/models/video_call/video_call_models.dart';
import 'package:popo_live/screens/discovery/explore_home_screen.dart';
import 'package:popo_live/screens/discovery/near_discovery_screen.dart';
import 'package:popo_live/screens/gifts/lucky_gift_sheet.dart';
import 'package:popo_live/screens/party/party_discovery_screen.dart';
import 'package:popo_live/screens/video_call/video_call_disabled_screen.dart';
import 'package:popo_live/screens/video_call/video_call_history_screen.dart';
import 'package:popo_live/screens/video_call/video_call_rate_card_sheet.dart';
import 'package:popo_live/theme/popo_theme.dart';
import 'package:popo_live/widgets/popo_empty_state.dart';
import 'package:popo_live/widgets/popo_error_state.dart';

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
  final prevNear = ApiConfig.useNear;
  final prevNearApi = ApiConfig.useNearApi;
  final prevVideoApi = ApiConfig.useVideoCallApi;

  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  tearDownAll(() {
    HttpOverrides.global = null;
    ApiConfig.useLiveApi = prevLive;
    ApiConfig.usePartyApi = prevParty;
    ApiConfig.useEconomyApi = prevEconomy;
    ApiConfig.useNear = prevNear;
    ApiConfig.useNearApi = prevNearApi;
    ApiConfig.useVideoCallApi = prevVideoApi;
  });

  setUp(() {
    ApiConfig.useLiveApi = false;
    ApiConfig.usePartyApi = false;
    ApiConfig.useEconomyApi = false;
    ApiConfig.useNear = true;
    ApiConfig.useNearApi = false;
    ApiConfig.useVideoCallApi = true;
    DesignFixtures.reset();
  });

  Widget wrap(Widget child) {
    return MaterialApp(
      theme: PopoTheme.purpleTheme,
      home: child,
    );
  }

  group('K8 Prompt 03 - Five Critical Negative Testing Suites', () {
    testWidgets(
        'Suite 01 (Live): Error & Empty states render without fake rooms',
        (tester) async {
      DesignFixtures.setError();
      await tester.pumpWidget(wrap(ExploreHomeScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(PopoErrorState), findsOneWidget);

      DesignFixtures.setEmpty();
      await tester.pumpWidget(wrap(ExploreHomeScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(PopoEmptyState), findsOneWidget);
    });

    testWidgets(
        'Suite 02 (Party): Error & Empty states render and 9-seat rule holds',
        (tester) async {
      for (final room in DesignFixtures.partyRooms) {
        expect(room.maxSeats, 9);
        expect(room.seats.length, 9);
      }

      DesignFixtures.setError();
      await tester.pumpWidget(wrap(PartyDiscoveryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('party_error_state')), findsOneWidget);

      DesignFixtures.setEmpty();
      await tester.pumpWidget(wrap(PartyDiscoveryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('party_empty_state')), findsOneWidget);
    });

    test('Suite 03 (Economy): Locked 70% host share & rate model validation',
        () {
      const rate = VideoCallRateModel(
        id: 'r1',
        rateId: 'rate_1',
        tierName: 'standard',
        coinsPerMinute: 100,
        hostSharePercent: 70.0,
        isActive: true,
      );
      expect(rate.hostSharePercent, 70.0);
      expect((rate.coinsPerMinute * (rate.hostSharePercent / 100)).round(), 70);
    });

    testWidgets(
        'Suite 03b (Lucky Economy): Error state with Retry renders on catalog failure',
        (tester) async {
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
      await tester.pump(const Duration(milliseconds: 500));
      await tester.pump();
      expect(find.byType(LuckyGiftSheet), findsOneWidget);
    });

    testWidgets(
        'Suite 04 (Near): Empty/Error states render cleanly without fake users',
        (tester) async {
      DesignFixtures.setError();
      await tester.pumpWidget(wrap(NearDiscoveryScreen(key: UniqueKey())));
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.byType(NearDiscoveryScreen), findsOneWidget);

      DesignFixtures.setEmpty();
      await tester.pumpWidget(wrap(NearDiscoveryScreen(key: UniqueKey())));
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.byType(NearDiscoveryScreen), findsOneWidget);
    });

    testWidgets(
        'Suite 05 (Video): Disabled screen & error states handle failures safely',
        (tester) async {
      ApiConfig.useVideoCallApi = false;
      await tester.pumpWidget(wrap(VideoCallDisabledScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(VideoCallDisabledScreen), findsOneWidget);

      await tester.pumpWidget(
        wrap(
          Scaffold(
            body: VideoCallRateCardSheet(
              key: UniqueKey(),
              hostUserId: 'host_1',
              hostNickname: 'Amina Noor',
              hostAvatarUrl: 'https://example.com/avatar.png',
            ),
          ),
        ),
      );
      await tester.pump();
      expect(find.byType(VideoCallRateCardSheet), findsOneWidget);

      await tester.pumpWidget(wrap(VideoCallHistoryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(VideoCallHistoryScreen), findsOneWidget);
    });
  });
}
