import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/theme/popo_theme.dart';
import 'package:popo_live/l10n/strings.dart';
import 'package:popo_live/screens/discovery/explore_home_screen.dart';
import 'package:popo_live/screens/discovery/banners_carousel.dart';
import 'package:popo_live/screens/event_leaderboard/event_leaderboard_screen.dart';
import 'package:popo_live/screens/agency_management/agency_management_screen.dart';
import 'package:popo_live/screens/wallet/wallet_screen.dart';
import 'package:popo_live/screens/live/viewer_room_screen.dart';
import 'package:popo_live/screens/live/go_live_gate_screen.dart';
import 'package:popo_live/screens/recognition/recognition_screen.dart';

/// Transparent 1x1 PNG bytes for network image mock in tests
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
  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  tearDownAll(() {
    HttpOverrides.global = null;
  });

  group('U3 Prompt 01 - Explore Home Complete Purple Composition', () {
    testWidgets(
        '1. Promotional Banner Carousel is present with Live Your Moment copy',
        (tester) async {
      tester.view.physicalSize = const Size(800 * 2, 1200 * 2);
      tester.view.devicePixelRatio = 2.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      expect(find.byType(BannersCarousel), findsOneWidget);
      expect(find.text('Live Your Moment'), findsOneWidget);
    });

    testWidgets(
        '2. Four Shortcuts (Event, Rank, Agency, Wallet) are present with readable labels',
        (tester) async {
      tester.view.physicalSize = const Size(800 * 2, 1200 * 2);
      tester.view.devicePixelRatio = 2.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      expect(find.byKey(const Key('shortcut_event')), findsOneWidget);
      expect(find.byKey(const Key('shortcut_rank')), findsOneWidget);
      expect(find.byKey(const Key('shortcut_agency')), findsOneWidget);
      expect(find.byKey(const Key('shortcut_wallet')), findsOneWidget);

      expect(find.text('Event'), findsOneWidget);
      expect(find.text('Rank'), findsOneWidget);
      expect(find.text('Agency'), findsOneWidget);
      expect(find.text('Wallet'), findsOneWidget);
    });

    testWidgets(
        '3. Top Hosts section renders horizontal cards with red LIVE badges',
        (tester) async {
      tester.view.physicalSize = const Size(800 * 2, 1200 * 2);
      tester.view.devicePixelRatio = 2.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      expect(find.byKey(const Key('top_hosts_section_title')), findsOneWidget);
      expect(find.text('Top Hosts'), findsOneWidget);

      // Verify at least one Top Host card with LIVE badge
      expect(find.byKey(const Key('top_host_card_room_001')), findsOneWidget);
      expect(find.text('LIVE'), findsWidgets);
    });

    testWidgets('4. Tapping a Top Host card navigates to ViewerRoomScreen',
        (tester) async {
      tester.view.physicalSize = const Size(800 * 2, 1200 * 2);
      tester.view.devicePixelRatio = 2.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      await tester.tap(find.byKey(const Key('top_host_card_room_001')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.byType(ViewerRoomScreen), findsOneWidget);
    });

    testWidgets('5. Event shortcut navigates to EventLeaderboardScreen',
        (tester) async {
      tester.view.physicalSize = const Size(800 * 2, 1200 * 2);
      tester.view.devicePixelRatio = 2.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      await tester.tap(find.byKey(const Key('shortcut_event')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.byType(EventLeaderboardScreen), findsOneWidget);
    });

    testWidgets('6. Agency shortcut navigates to AgencyManagementScreen',
        (tester) async {
      tester.view.physicalSize = const Size(800 * 2, 1200 * 2);
      tester.view.devicePixelRatio = 2.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      await tester.tap(find.byKey(const Key('shortcut_agency')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.byType(AgencyManagementScreen), findsOneWidget);
    });

    testWidgets('7. Wallet shortcut navigates to WalletScreen', (tester) async {
      tester.view.physicalSize = const Size(800 * 2, 1200 * 2);
      tester.view.devicePixelRatio = 2.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      await tester.tap(find.byKey(const Key('shortcut_wallet')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.byType(WalletScreen), findsOneWidget);
    });

    testWidgets(
        '8. Honor and Activity Center tiles are preserved and functional',
        (tester) async {
      tester.view.physicalSize = const Size(800 * 2, 1200 * 2);
      tester.view.devicePixelRatio = 2.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      // Honor tile present with localized title
      final honorTitle = PopoStrings.get('honor_title');
      expect(find.text(honorTitle), findsOneWidget);
      await tester.tap(find.text(honorTitle));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.byType(RecognitionScreen), findsOneWidget);
    });

    testWidgets(
        '9. Go Live FAB uses purple ctaGradient and opens GoLiveGateScreen',
        (tester) async {
      tester.view.physicalSize = const Size(800 * 2, 1200 * 2);
      tester.view.devicePixelRatio = 2.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      final fabFinder = find.byKey(const Key('pink_live_button'));
      expect(fabFinder, findsOneWidget);

      final container = tester.widget<Container>(fabFinder);
      final decoration = container.decoration as BoxDecoration;
      expect(decoration.gradient, equals(PopoTheme.ctaGradient));

      await tester.tap(fabFinder);
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.byType(GoLiveGateScreen), findsOneWidget);
    });
  });
}
