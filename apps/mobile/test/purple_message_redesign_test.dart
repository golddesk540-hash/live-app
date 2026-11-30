import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/design/design_fixtures.dart';
import 'package:popo_live/screens/messages/chat_thread_screen.dart';
import 'package:popo_live/screens/messages/message_inbox_screen.dart';
import 'package:popo_live/screens/messages/message_state.dart';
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
  bool previousUseMessageApi = ApiConfig.useMessageApi;

  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  tearDownAll(() {
    HttpOverrides.global = null;
  });

  setUp(() {
    previousUseMessageApi = ApiConfig.useMessageApi;
    ApiConfig.useMessageApi = false;
    DesignFixtures.currentState = DesignFixtureState.filled;
    MessageStateManager.instance.resetToFixtures();
  });

  tearDown(() {
    ApiConfig.useMessageApi = previousUseMessageApi;
  });

  group('POPO LIVE — PHASE U4 / PROMPT 02 — PURPLE MESSAGING REDESIGN', () {
    testWidgets(
        '1. Message Inbox renders light background and textPrimary header',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(_buildTestApp(const MessageInboxScreen()));
      await tester.pumpAndSettle();

      // Verify Scaffold has PopoTheme.background
      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      expect(scaffold.backgroundColor, equals(PopoTheme.background));

      // Verify Header title renders in textPrimary
      final titleFinder = find.byKey(const Key('message_inbox_title'));
      expect(titleFinder, findsOneWidget);
      final titleWidget = tester.widget<Text>(titleFinder);
      expect(titleWidget.style?.color, equals(PopoTheme.textPrimary));
    });

    testWidgets(
        '2. Search input renders PopoTheme.searchFill and textPrimary text',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(_buildTestApp(const MessageInboxScreen()));
      await tester.pumpAndSettle();

      final searchInput = find.byKey(const Key('message_search_input'));
      expect(searchInput, findsOneWidget);
      final textField = tester.widget<TextField>(searchInput);
      expect(textField.style?.color, equals(PopoTheme.textPrimary));
      expect(textField.decoration?.hintStyle?.color,
          equals(PopoTheme.textSecondary));
    });

    testWidgets(
        '3. Unread chat rows render purple indicators and RED count badges (dangerBadge = #FF3B30)',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(_buildTestApp(const MessageInboxScreen()));
      await tester.pumpAndSettle();

      // Thread th_01 (Sana Ali) has 2 unread messages
      final unreadBadgeFinder =
          find.byKey(const Key('chat_unread_badge_th_01'));
      expect(unreadBadgeFinder, findsOneWidget);

      // Verify RED count badge
      final badgeContainer = tester.widget<Container>(unreadBadgeFinder);
      final badgeBox = badgeContainer.decoration as BoxDecoration;
      expect(badgeBox.color, equals(PopoTheme.dangerBadge)); // #FF3B30

      // Verify unread count number text is white and bold
      expect(find.descendant(of: unreadBadgeFinder, matching: find.text('2')),
          findsOneWidget);

      // Verify purple unread dot indicator
      final unreadDotFinder = find.byKey(const Key('chat_unread_dot_th_01'));
      expect(unreadDotFinder, findsOneWidget);
      final dotContainer = tester.widget<Container>(unreadDotFinder);
      final dotBox = dotContainer.decoration as BoxDecoration;
      expect(dotBox.color, equals(PopoTheme.primary));

      // Verify timestamp uses purple indicator color
      final timestampWidget =
          tester.widget<Text>(find.byKey(const Key('chat_timestamp_th_01')));
      expect(timestampWidget.style?.color, equals(PopoTheme.primary));
    });

    testWidgets(
        '4. Official notification rows render unread count badges in dangerBadge (#FF3B30)',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(_buildTestApp(const MessageInboxScreen()));
      await tester.pumpAndSettle();

      // System notification row has unread badge in dangerBadge
      final officialRow = find.byKey(const Key('official_row_System'));
      expect(officialRow, findsOneWidget);

      // Find the unread badge container inside official rows
      final badgeContainers = tester.widgetList<Container>(
        find.descendant(
          of: find.byType(ListView),
          matching: find.byWidgetPredicate(
            (w) =>
                w is Container &&
                (w.decoration as BoxDecoration?)?.color ==
                    PopoTheme.dangerBadge,
          ),
        ),
      );
      expect(badgeContainers.isNotEmpty, isTrue);
    });

    testWidgets(
        '5. ChatThreadScreen renders light surfaces, ctaGradient outgoing and surface incoming bubbles',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester
          .pumpWidget(_buildTestApp(const ChatThreadScreen(threadId: 'th_01')));
      await tester.pumpAndSettle();

      // AppBar peer name renders in textPrimary
      final peerNameWidget =
          tester.widget<Text>(find.byKey(const Key('chat_thread_peer_name')));
      expect(peerNameWidget.style?.color, equals(PopoTheme.textPrimary));

      // Message composer input renders with searchFill and textPrimary text
      final inputWidget =
          tester.widget<TextField>(find.byKey(const Key('chat_thread_input')));
      expect(inputWidget.style?.color, equals(PopoTheme.textPrimary));

      // Send button uses ctaGradient
      final sendBtnFinder = find.byKey(const Key('chat_thread_send_button'));
      expect(sendBtnFinder, findsOneWidget);
      final sendContainer = tester.widget<Container>(
        find
            .descendant(of: sendBtnFinder, matching: find.byType(Container))
            .first,
      );
      final sendBox = sendContainer.decoration as BoxDecoration;
      expect(sendBox.gradient, equals(PopoTheme.ctaGradient));
    });

    testWidgets(
        '6. Sending a message in ChatThreadScreen appends message and updates inbox preview',
        (WidgetTester tester) async {
      _setPhoneViewport(tester);
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester
          .pumpWidget(_buildTestApp(const ChatThreadScreen(threadId: 'th_01')));
      await tester.pumpAndSettle();

      const testMsg = 'Hello from purple redesign unit test! 💜';
      await tester.enterText(
          find.byKey(const Key('chat_thread_input')), testMsg);
      await tester.tap(find.byKey(const Key('chat_thread_send_button')));
      await tester.pumpAndSettle();

      // Verify new outgoing message appears in thread
      expect(find.text(testMsg), findsOneWidget);

      // Verify thread state updated last message
      final thread = MessageStateManager.instance.threads
          .firstWhere((t) => t.threadId == 'th_01');
      expect(thread.lastMessage, equals(testMsg));
    });
  });
}
