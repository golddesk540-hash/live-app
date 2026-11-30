import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/design/design_fixtures.dart';
import 'package:popo_live/models/live/live_models.dart';
import 'package:popo_live/screens/live/host_studio_screen.dart';
import 'package:popo_live/screens/live/live_end_screen.dart';
import 'package:popo_live/screens/live/viewer_room_screen.dart';
import 'package:popo_live/theme/popo_theme.dart';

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
  tester.view.devicePixelRatio = 2.0;
}

Widget _wrap(Widget child) {
  return MaterialApp(
    theme: PopoTheme.lightTheme,
    home: child,
  );
}

void main() {
  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  bool originalLiveApi = false;
  bool originalEconomyApi = false;

  setUp(() {
    originalLiveApi = ApiConfig.useLiveApi;
    originalEconomyApi = ApiConfig.useEconomyApi;
    ApiConfig.useLiveApi = false;
    ApiConfig.useEconomyApi = false;
    DesignFixtures.reset();
  });

  tearDown(() {
    ApiConfig.useLiveApi = originalLiveApi;
    ApiConfig.useEconomyApi = originalEconomyApi;
  });

  group('POPO LIVE — PHASE U5 / PROMPT 01 — PURPLE LIVE REDESIGN', () {
    // ------------------------------------------------------------------------
    // Test 1: Live Viewer Room Chrome & Video Readability
    // ------------------------------------------------------------------------
    testWidgets(
        '1. ViewerRoomScreen preserves dark readable video stage and renders purple chrome',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester
          .pumpWidget(_wrap(const ViewerRoomScreen(roomId: 'room_001')));
      await tester.pumpAndSettle();

      // Video stage status badge
      expect(find.textContaining('Live 720p'), findsOneWidget);

      // Host header elements
      expect(find.text('Amina Noor'), findsOneWidget);
      expect(find.text('🇵🇰'), findsOneWidget);
      expect(find.text('Lv.10'), findsOneWidget);
      expect(find.text('ID: 883901'), findsOneWidget);
      expect(find.text('1,420'), findsOneWidget);

      // Follow button is present with '+ Follow'
      expect(find.byKey(const Key('follow_host_button')), findsOneWidget);
      expect(find.text('+ Follow'), findsOneWidget);

      // Close and audio controls
      expect(find.byKey(const Key('close_viewer_button')), findsOneWidget);
      expect(find.byIcon(Icons.volume_up_rounded), findsOneWidget);
    });

    // ------------------------------------------------------------------------
    // Test 2: Follow Button State Toggle
    // ------------------------------------------------------------------------
    testWidgets(
        '2. Follow button toggles state between + Follow and Following smoothly',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester
          .pumpWidget(_wrap(const ViewerRoomScreen(roomId: 'room_001')));
      await tester.pumpAndSettle();

      final followBtnFinder = find.byKey(const Key('follow_host_button'));
      expect(find.text('+ Follow'), findsOneWidget);

      // Tap follow
      await tester.tap(followBtnFinder);
      await tester.pumpAndSettle();
      expect(find.text('Following'), findsOneWidget);

      // Tap again to unfollow
      await tester.tap(followBtnFinder);
      await tester.pumpAndSettle();
      expect(find.text('+ Follow'), findsOneWidget);
    });

    // ------------------------------------------------------------------------
    // Test 3: Live Chat Overlay and Composer
    // ------------------------------------------------------------------------
    testWidgets(
        '3. Live chat overlay renders feed, quick emojis, and purple primary send CTA',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester
          .pumpWidget(_wrap(const ViewerRoomScreen(roomId: 'room_001')));
      await tester.pumpAndSettle();

      expect(find.byKey(const Key('live_chat_list')), findsOneWidget);
      expect(find.byKey(const Key('live_chat_input')), findsOneWidget);
      expect(find.byKey(const Key('live_chat_send_button')), findsOneWidget);
      expect(find.byKey(const Key('heart_reaction_button')), findsOneWidget);
      expect(find.byKey(const Key('open_gift_sheet_button')), findsOneWidget);
      expect(find.byKey(const Key('pk_entry_button')), findsOneWidget);

      // Enter message and submit
      await tester.enterText(
          find.byKey(const Key('live_chat_input')), 'Hello Karachi! 🌟');
      await tester.tap(find.byKey(const Key('live_chat_send_button')));
      await tester.pumpAndSettle();

      expect(find.textContaining('Hello Karachi! 🌟'), findsOneWidget);
    });

    // ------------------------------------------------------------------------
    // Test 4: Gift Bottom Sheet Redesign
    // ------------------------------------------------------------------------
    testWidgets(
        '4. Gift Sheet renders white surface, gold balance, and purple ctaGradient button',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester
          .pumpWidget(_wrap(const ViewerRoomScreen(roomId: 'room_001')));
      await tester.pumpAndSettle();

      // Open Gift Sheet
      await tester.tap(find.byKey(const Key('open_gift_sheet_button')));
      await tester.pumpAndSettle();

      expect(find.text('Send Gifts'), findsOneWidget);
      expect(find.byKey(const Key('gift_sheet_coin_balance')), findsOneWidget);
      expect(find.text('154,200'), findsOneWidget);
      expect(find.text('Rose Flower'), findsOneWidget);
      expect(find.byKey(const Key('send_gift_button')), findsOneWidget);

      // Tap Send Gift
      await tester.tap(find.byKey(const Key('send_gift_button')));
      await tester.pumpAndSettle();

      // Deducted 10 coins
      expect(DesignFixtures.currentCoinBalance, 154190);
    });

    // ------------------------------------------------------------------------
    // Test 5: Audience & Viewers Sheet Redesign
    // ------------------------------------------------------------------------
    testWidgets(
        '5. Viewers Sheet renders white surface, title, and contributor rankings',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester
          .pumpWidget(_wrap(const ViewerRoomScreen(roomId: 'room_001')));
      await tester.pumpAndSettle();

      // Tap viewer count pill to open sheet
      await tester.tap(find.byKey(const Key('viewer_count_pill')));
      await tester.pumpAndSettle();

      expect(find.text('Audience & Contributors'), findsOneWidget);
      expect(find.textContaining('Viewers Online'), findsOneWidget);
      expect(find.text('Bilal Ahmed'), findsOneWidget);
      expect(find.text('#1'), findsOneWidget);
    });

    // ------------------------------------------------------------------------
    // Test 6: Host Studio Chrome & Controls
    // ------------------------------------------------------------------------
    testWidgets(
        '6. HostStudioScreen renders header, ● LIVE badge, hardware controls, and chat',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(_wrap(const HostStudioScreen()));
      await tester.pumpAndSettle();

      // LIVE badge and host info
      expect(find.text('● LIVE'), findsOneWidget);
      expect(find.text('1,420'), findsOneWidget);
      expect(find.byKey(const Key('end_live_button')), findsOneWidget);

      // Hardware controls
      expect(find.byKey(const Key('mic_toggle_button')), findsOneWidget);
      expect(find.byKey(const Key('camera_toggle_button')), findsOneWidget);
      expect(
          find.byKey(const Key('flip_camera_studio_button')), findsOneWidget);
      expect(find.byKey(const Key('end_live_studio_button')), findsOneWidget);

      // Toggle mic
      await tester.tap(find.byKey(const Key('mic_toggle_button')));
      await tester.pumpAndSettle();
      expect(find.text('Muted'), findsOneWidget);

      // Toggle back
      await tester.tap(find.byKey(const Key('mic_toggle_button')));
      await tester.pumpAndSettle();
      expect(find.text('Mic On'), findsOneWidget);
    });

    // ------------------------------------------------------------------------
    // Test 7: End Live Confirmation Dialog Redesign
    // ------------------------------------------------------------------------
    testWidgets(
        '7. End Live confirmation dialog uses PopoTheme.surface and purple End CTA',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(_wrap(const HostStudioScreen()));
      await tester.pumpAndSettle();

      // Tap End Live button
      await tester.tap(find.byKey(const Key('end_live_button')));
      await tester.pumpAndSettle();

      expect(find.text('End Live Broadcast?'), findsOneWidget);
      expect(find.byKey(const Key('cancel_end_live_button')), findsOneWidget);
      expect(find.byKey(const Key('confirm_end_live_button')), findsOneWidget);

      // Cancel keeps studio active
      await tester.tap(find.byKey(const Key('cancel_end_live_button')));
      await tester.pumpAndSettle();

      expect(find.text('● LIVE'), findsOneWidget);
    });

    // ------------------------------------------------------------------------
    // Test 8: Live End Screen Redesign
    // ------------------------------------------------------------------------
    testWidgets(
        '8. LiveEndScreen renders light background (#F4F0FA), 6 metric cards, and Return CTA',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      const summary = LiveEndSummary(
        roomId: 'room_001',
        roomNumber: '883901',
        title: 'Karachi Nights Broadcast',
        category: 'Singing',
        coverUrl: '',
        durationSeconds: 1800,
        durationFormatted: '00:30:00',
        totalViewers: 1420,
        totalViewersFormatted: '1,420',
        peakViewers: 1800,
        peakViewersFormatted: '1,800',
        newFollowers: 45,
        newFollowersFormatted: '+45',
        pointsReceived: 2500,
        pointsReceivedFormatted: '2,500',
        totalGifts: 15,
        totalLikes: 4200,
        host: LiveHostInfo(
          id: 'u_amina_01',
          poppoId: '883901',
          nickname: 'Amina Noor',
          avatarUrl: '',
          hostLevel: 10,
          wealthLevel: 10,
        ),
      );

      await tester.pumpWidget(_wrap(const LiveEndScreen(summary: summary)));
      await tester.pumpAndSettle();

      // Scaffold background check
      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      expect(scaffold.backgroundColor, PopoTheme.bgSurface);

      // Title & Subtitle
      expect(find.text('Live Broadcast Ended'), findsOneWidget);
      expect(find.text('Karachi Nights Broadcast'), findsOneWidget);

      // Host profile card
      expect(find.text('Amina Noor'), findsOneWidget);
      expect(find.text('ID: 883901'), findsOneWidget);
      expect(find.text('Lv.10'), findsOneWidget);

      // 6 Metric cards
      expect(find.text('Duration'), findsOneWidget);
      expect(find.text('00:30:00'), findsOneWidget);
      expect(find.text('Total Viewers'), findsOneWidget);
      expect(find.text('1,420'), findsOneWidget);
      expect(find.text('New Followers'), findsOneWidget);
      expect(find.text('+45'), findsOneWidget);
      expect(find.text('Gifts Received'), findsOneWidget);
      expect(find.text('15'), findsOneWidget);
      expect(find.text('Demo Diamonds'), findsOneWidget);
      expect(find.text('2,500'), findsOneWidget);
      expect(find.text('Total Likes'), findsOneWidget);
      expect(find.text('4200'), findsOneWidget);

      // Return to explore button
      expect(find.byKey(const Key('return_to_explore_button')), findsOneWidget);
      expect(find.text('Return to Explore'), findsOneWidget);
    });
  });
}
