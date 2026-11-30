import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/design/design_fixtures.dart';
import 'package:popo_live/screens/square/create_post_screen.dart';
import 'package:popo_live/screens/square/square_comments_screen.dart';
import 'package:popo_live/screens/square/square_discovery_screen.dart';
import 'package:popo_live/screens/square/square_state.dart';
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

void main() {
  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  tearDownAll(() {
    HttpOverrides.global = null;
  });

  setUp(() {
    ApiConfig.useLiveApi = false;
    ApiConfig.usePartyApi = false;
    ApiConfig.useMessageApi = false;
    DesignFixtures.currentState = DesignFixtureState.filled;
    SquareStateManager.instance.resetToFixtures();
  });

  tearDown(() {
    ApiConfig.useLiveApi = true;
    ApiConfig.usePartyApi = true;
    ApiConfig.useMessageApi = true;
  });

  group('POPO LIVE — PHASE U4 / PROMPT 03 — PURPLE SQUARE REDESIGN', () {
    testWidgets(
        '1. Square feed screen renders light page background and surface header',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: SquareDiscoveryScreen(),
        ),
      );
      await tester.pumpAndSettle();

      // Check Scaffold background is bgSurface (#F4F0FA)
      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      expect(scaffold.backgroundColor, equals(PopoTheme.bgSurface));

      // Check AppBar has surface background
      final appBar = tester.widget<AppBar>(find.byType(AppBar));
      expect(appBar.backgroundColor, equals(PopoTheme.surface));

      // Check Square title uses textPrimary
      final titleText =
          tester.widget<Text>(find.byKey(const Key('square_feed_title')));
      expect(titleText.style?.color, equals(PopoTheme.textPrimary));

      // Check FAB uses primary purple
      final fab = tester.widget<FloatingActionButton>(
          find.byKey(const Key('create_post_fab')));
      expect(fab.backgroundColor, equals(PopoTheme.primary));
    });

    testWidgets(
        '2. Feed cards render with surface white background, textPrimary and subtle borders',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: SquareDiscoveryScreen(),
        ),
      );
      await tester.pumpAndSettle();

      // Author name in textPrimary
      final authorName = tester
          .widget<Text>(find.byKey(const Key('post_author_name_post_01')));
      expect(authorName.style?.color, equals(PopoTheme.textPrimary));

      // Post text in textPrimary
      final postContent =
          tester.widget<Text>(find.byKey(const Key('post_content_post_01')));
      expect(postContent.style?.color, equals(PopoTheme.textPrimary));

      // Timestamp in textSecondary
      final timestamp =
          tester.widget<Text>(find.byKey(const Key('post_timestamp_post_01')));
      expect(timestamp.style?.color, equals(PopoTheme.textSecondary));
    });

    testWidgets(
        '3. Like button uses textSecondary for unliked and PopoTheme.primary for liked state',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: SquareDiscoveryScreen(),
        ),
      );
      await tester.pumpAndSettle();

      const likeBtnKey = Key('post_like_button_post_01');
      const likeCountKey = Key('post_like_count_post_01');

      // Post 1 is initially unliked
      final unlikedIcon = tester.widget<Icon>(
        find.descendant(
            of: find.byKey(likeBtnKey), matching: find.byType(Icon)),
      );
      expect(unlikedIcon.icon, equals(Icons.favorite_border_rounded));
      expect(unlikedIcon.color, equals(PopoTheme.textSecondary));

      final unlikedCount = tester.widget<Text>(find.byKey(likeCountKey));
      expect(unlikedCount.style?.color, equals(PopoTheme.textSecondary));

      // Tap to like
      await tester.tap(find.byKey(likeBtnKey));
      await tester.pumpAndSettle();

      // Liked state should render PopoTheme.primary (#7B2BFF)
      final likedIcon = tester.widget<Icon>(
        find.descendant(
            of: find.byKey(likeBtnKey), matching: find.byType(Icon)),
      );
      expect(likedIcon.icon, equals(Icons.favorite_rounded));
      expect(likedIcon.color, equals(PopoTheme.primary));

      final likedCount = tester.widget<Text>(find.byKey(likeCountKey));
      expect(likedCount.style?.color, equals(PopoTheme.primary));
    });

    testWidgets(
        '4. CreatePostScreen renders light purple theme, textPrimary, and primary publish button',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: CreatePostScreen(),
        ),
      );
      await tester.pumpAndSettle();

      // Check Scaffold background
      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      expect(scaffold.backgroundColor, equals(PopoTheme.bgSurface));

      // Check AppBar title
      expect(find.text('Create Post'), findsOneWidget);

      // Check TextField styling
      final textField = tester
          .widget<TextField>(find.byKey(const Key('create_post_text_input')));
      expect(textField.style?.color, equals(PopoTheme.textPrimary));

      // Check publish button styling
      final publishBtn = tester.widget<ElevatedButton>(
          find.byKey(const Key('create_post_publish_button')));
      expect(publishBtn.style?.backgroundColor?.resolve({}),
          equals(PopoTheme.primary));
    });

    testWidgets(
        '5. SquareCommentsScreen renders light surfaces, searchFill composer, and ctaGradient send button',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: SquareCommentsScreen(postId: 'post_01'),
        ),
      );
      await tester.pumpAndSettle();

      // Check Scaffold background
      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      expect(scaffold.backgroundColor, equals(PopoTheme.bgSurface));

      // Check AppBar
      final appBar = tester.widget<AppBar>(find.byType(AppBar));
      expect(appBar.backgroundColor, equals(PopoTheme.surface));

      // Check comment input field
      final commentInput = tester
          .widget<TextField>(find.byKey(const Key('comment_input_field')));
      expect(commentInput.style?.color, equals(PopoTheme.textPrimary));

      // Check send button container has ctaGradient
      final sendBtnFinder = find.byKey(const Key('comment_send_button'));
      expect(sendBtnFinder, findsOneWidget);

      final container = tester.widget<Container>(
        find.descendant(of: sendBtnFinder, matching: find.byType(Container)),
      );
      final decoration = container.decoration as BoxDecoration;
      expect(decoration.gradient, equals(PopoTheme.ctaGradient));
    });

    testWidgets(
        '6. Adding a comment updates comment count immediately with light theme presentation',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: SquareCommentsScreen(postId: 'post_01'),
        ),
      );
      await tester.pumpAndSettle();

      // Initial comment count should be 2 for post_01
      expect(find.text('Comments (2)'), findsOneWidget);

      // Enter new comment and send
      await tester.enterText(find.byKey(const Key('comment_input_field')),
          'Love the purple theme! 💜');
      await tester.tap(find.byKey(const Key('comment_send_button')));
      await tester.pumpAndSettle();

      // Comment count should now be 3
      expect(find.text('Comments (3)'), findsOneWidget);
      expect(find.text('Love the purple theme! 💜'), findsOneWidget);
    });
  });
}
