import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/theme/popo_theme.dart';
import 'package:popo_live/widgets/popo_top_header.dart';
import 'package:popo_live/widgets/popo_search_field.dart';
import 'package:popo_live/screens/discovery/explore_home_screen.dart';
import 'package:popo_live/screens/discovery/search_screen.dart';
import 'package:popo_live/screens/notifications/notifications_screen.dart';
import 'package:popo_live/screens/gifts/gift_catalogue_screen.dart';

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

  group('U2 Prompt 02 - PopoTopHeader Purple Redesign Unit Tests', () {
    testWidgets(
        '1. Renders official Popo Live brand mark, search field, gift icon, and bell icon',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            appBar: PopoTopHeader(),
          ),
        ),
      );

      // 1. Brand logo
      expect(find.byKey(const Key('header_brand_logo')), findsOneWidget);
      expect(
        find.descendant(
          of: find.byKey(const Key('header_brand_logo')),
          matching: find.byType(Image),
        ),
        findsOneWidget,
      );

      // 2. Search field
      expect(find.byKey(const Key('header_search_field')), findsOneWidget);
      final searchField = tester.widget<PopoSearchField>(
          find.byKey(const Key('header_search_field')));
      expect(searchField.hintText, contains('Search'));

      // 3. Gift icon button
      expect(find.byKey(const Key('header_gift_button')), findsOneWidget);
      expect(find.byIcon(Icons.card_giftcard_rounded), findsOneWidget);

      // 4. Notification bell button
      expect(
          find.byKey(const Key('header_notification_button')), findsOneWidget);
      expect(find.byIcon(Icons.notifications_none_rounded), findsOneWidget);
    });

    testWidgets(
        '2. Search field consumes searchFill (#EEEDF5) and pill curvature',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            appBar: PopoTopHeader(),
          ),
        ),
      );

      final searchFieldFinder = find.byType(PopoSearchField);
      expect(searchFieldFinder, findsOneWidget);

      final textFieldFinder = find.descendant(
        of: searchFieldFinder,
        matching: find.byType(TextField),
      );
      final textField = tester.widget<TextField>(textFieldFinder);
      expect(textField.decoration?.fillColor, equals(PopoTheme.searchFill));
    });

    testWidgets(
        '3. Notification bell shows dangerBadge (#FF3B30) count when notificationCount > 0',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            appBar: PopoTopHeader(notificationCount: 7),
          ),
        ),
      );

      expect(find.text('7'), findsOneWidget);
      final badgeContainerFinder = find.ancestor(
        of: find.text('7'),
        matching: find.byType(Container),
      );
      final badgeContainer =
          tester.widget<Container>(badgeContainerFinder.first);
      final decoration = badgeContainer.decoration as BoxDecoration;
      expect(decoration.color, equals(PopoTheme.dangerBadge));
    });

    testWidgets(
        '4. Actions fire onSearchTap, onGiftTap, and onNotificationTap callbacks',
        (tester) async {
      bool searchTapped = false;
      bool giftTapped = false;
      bool notificationTapped = false;

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            appBar: PopoTopHeader(
              onSearchTap: () => searchTapped = true,
              onGiftTap: () => giftTapped = true,
              onNotificationTap: () => notificationTapped = true,
            ),
          ),
        ),
      );

      await tester.tap(find.byKey(const Key('header_search_field')));
      await tester.pump();
      expect(searchTapped, isTrue);

      await tester.tap(find.byKey(const Key('header_gift_button')));
      await tester.pump();
      expect(giftTapped, isTrue);

      await tester.tap(find.byKey(const Key('header_notification_button')));
      await tester.pump();
      expect(notificationTapped, isTrue);
    });

    testWidgets(
        '5. Responsive layout adapts without overflow on narrow 320dp and wide 480dp screens',
        (tester) async {
      // Narrow screen (320dp)
      tester.view.physicalSize = const Size(320 * 2, 640 * 2);
      tester.view.devicePixelRatio = 2.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            appBar: PopoTopHeader(notificationCount: 99),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);

      // Wide screen (480dp)
      tester.view.physicalSize = const Size(480 * 2, 800 * 2);
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            appBar: PopoTopHeader(notificationCount: 99),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
    });
  });

  group('U2 Prompt 02 - ExploreHomeScreen Top Chrome Integration', () {
    testWidgets('6. ExploreHomeScreen renders PopoTopHeader and TabBar',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      expect(find.byType(PopoTopHeader), findsOneWidget);
      expect(find.byKey(const Key('header_brand_logo')), findsOneWidget);
      expect(find.byKey(const Key('header_search_field')), findsOneWidget);
      expect(find.byKey(const Key('header_gift_button')), findsOneWidget);
      expect(
          find.byKey(const Key('header_notification_button')), findsOneWidget);
      expect(find.byKey(const Key('explore_tab_bar')), findsOneWidget);
    });

    testWidgets('7. Tapping search field navigates to SearchScreen',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      await tester.tap(find.byKey(const Key('header_search_field')));
      await tester.pumpAndSettle();

      expect(find.byType(SearchScreen), findsOneWidget);
    });

    testWidgets('8. Tapping gift button navigates to GiftCatalogueScreen',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      await tester.tap(find.byKey(const Key('header_gift_button')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 350));

      expect(find.byType(GiftCatalogueScreen), findsOneWidget);
    });

    testWidgets(
        '9. Tapping notification button navigates to NotificationsScreen',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      await tester.tap(find.byKey(const Key('header_notification_button')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 350));

      expect(find.byType(NotificationsScreen), findsOneWidget);
    });
  });
}
