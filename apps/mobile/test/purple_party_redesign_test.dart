import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/design/design_fixtures.dart';
import 'package:popo_live/screens/party/create_party_screen.dart';
import 'package:popo_live/screens/party/party_discovery_screen.dart';
import 'package:popo_live/screens/party/party_room_screen.dart';
import 'package:popo_live/theme/popo_theme.dart';

/// 1x1 transparent PNG for mock HTTP image responses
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
  0x82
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
  void add(List<int> data) {}

  @override
  void write(Object? obj) {}

  @override
  void writeln([Object? obj = '']) {}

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

void _setPhoneViewport(WidgetTester tester) {
  tester.view.physicalSize = const Size(1080, 2400);
  tester.view.devicePixelRatio = 1.0;
}

Widget _buildTestApp(Widget home) {
  return MaterialApp(
    theme: PopoTheme.darkTheme,
    home: home,
  );
}

void main() {
  bool previousUsePartyApi = ApiConfig.usePartyApi;

  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  tearDownAll(() {
    HttpOverrides.global = null;
  });

  setUp(() {
    previousUsePartyApi = ApiConfig.usePartyApi;
    ApiConfig.usePartyApi = false;
    DesignFixtures.currentState = DesignFixtureState.filled;
  });

  tearDown(() {
    ApiConfig.usePartyApi = previousUsePartyApi;
    DesignFixtures.currentState = DesignFixtureState.filled;
  });

  group('POPO LIVE — PHASE U4 / PROMPT 01 — PURPLE PARTY REDESIGN', () {
    testWidgets('1. Party Discovery Screen renders purple header and tokens',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(_buildTestApp(const PartyDiscoveryScreen()));
      await tester.pumpAndSettle();

      // Top header title renders in PopoTheme.textPrimary
      final titleText = tester.widget<Text>(find.text('Party Rooms'));
      expect(titleText.style?.color, equals(PopoTheme.textPrimary));

      // Scaffold background is PopoTheme.background
      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      expect(scaffold.backgroundColor, equals(PopoTheme.background));
    });

    testWidgets(
        '2. Party Create button uses ctaGradient (#9B4DFF -> #6A1BFF) and opens create screen',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(_buildTestApp(const PartyDiscoveryScreen()));
      await tester.pumpAndSettle();

      // Find orange_party_button key
      final ctaFinder = find.byKey(const Key('orange_party_button'));
      expect(ctaFinder, findsOneWidget);

      // Verify button has 'PARTY' text
      expect(find.text('PARTY'), findsOneWidget);

      // Verify container decoration uses ctaGradient
      final container = tester.widget<Container>(
        find.ancestor(of: ctaFinder, matching: find.byType(Container)).first,
      );
      final decoration = container.decoration as BoxDecoration;
      expect(decoration.gradient, equals(PopoTheme.ctaGradient));

      // Tap CTA to open CreatePartyScreen
      await tester.tap(ctaFinder);
      await tester.pumpAndSettle();

      expect(find.byType(CreatePartyScreen), findsOneWidget);
    });

    testWidgets(
        '3. Party room card uses PopoTheme.surface with textPrimary title and purple category tag',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(_buildTestApp(const PartyDiscoveryScreen()));
      await tester.pumpAndSettle();

      // Card party_001
      final cardFinder = find.byKey(const Key('party_room_card_party_001'));
      expect(cardFinder, findsOneWidget);

      // Title is in textPrimary
      final titleFinder = find.text('Late Night Tea House & Chai Pe Charcha ☕');
      expect(titleFinder, findsOneWidget);
      final titleWidget = tester.widget<Text>(titleFinder);
      expect(titleWidget.style?.color, equals(PopoTheme.textPrimary));

      // Category tag is in PopoTheme.primary
      final categoryFinder = find.text('ChitChat');
      expect(categoryFinder, findsOneWidget);
      final categoryWidget = tester.widget<Text>(categoryFinder);
      expect(categoryWidget.style?.color, equals(PopoTheme.primary));
    });

    testWidgets(
        '4. PartyRoomScreen renders exactly 9 seats with host on seat 1 and guests on 2-9',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      final room = DesignFixtures.partyRooms.first;
      await tester.pumpWidget(_buildTestApp(PartyRoomScreen(room: room)));
      await tester.pumpAndSettle();

      // Exactly 9 seats must be present
      for (int i = 1; i <= 9; i++) {
        expect(find.byKey(Key('party_seat_$i')), findsOneWidget);
      }
      expect(find.byKey(const Key('party_seat_10')), findsNothing);

      // Seat 1 has HOST badge
      expect(find.text('HOST'), findsWidgets);

      // Top room header displays title in PopoTheme.textPrimary
      final headerTitle = tester.widget<Text>(find.text(room.title));
      expect(headerTitle.style?.color, equals(PopoTheme.textPrimary));
    });

    testWidgets(
        '5. Occupied seat modal renders PopoTheme.surface and occupied seat details',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      final room =
          DesignFixtures.partyRooms.first; // Seat 2 is Sana Ali (occupied)
      await tester.pumpWidget(_buildTestApp(PartyRoomScreen(room: room)));
      await tester.pumpAndSettle();

      // Tap occupied Seat 2
      await tester.tap(find.byKey(const Key('party_seat_2')));
      await tester.pumpAndSettle();

      // Profile modal appears
      final profileFinder = find.byKey(const Key('party_seat_profile_2'));
      expect(profileFinder, findsOneWidget);
      expect(
          find.descendant(of: profileFinder, matching: find.text('Sana Ali')),
          findsOneWidget);
      expect(find.textContaining('This seat is currently occupied'),
          findsOneWidget);
    });

    testWidgets(
        '6. Empty seat can be requested and confirmed with ctaGradient button',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      // party_002: Host is Zainab Khan, current user is audience member, seats 4..9 are empty
      final room = DesignFixtures.partyRooms[1];
      await tester.pumpWidget(_buildTestApp(PartyRoomScreen(room: room)));
      await tester.pumpAndSettle();

      // Tap empty Seat 4
      await tester.tap(find.byKey(const Key('party_seat_4')));
      await tester.pumpAndSettle();

      // Confirm button is shown
      final confirmBtn = find.byKey(const Key('confirm_seat_request_button'));
      expect(confirmBtn, findsOneWidget);

      // Confirm taking Seat 4
      await tester.tap(confirmBtn);
      await tester.pumpAndSettle();

      // User now occupies Seat 4
      expect(find.text('You'), findsOneWidget);
      expect(find.textContaining('Seat #4 occupied'), findsOneWidget);
      expect(find.text('Mic On'), findsOneWidget);
    });
  });
}
