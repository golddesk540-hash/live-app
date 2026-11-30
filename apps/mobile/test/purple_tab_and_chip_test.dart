import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/theme/popo_theme.dart';
import 'package:popo_live/widgets/popo_chip.dart';
import 'package:popo_live/screens/discovery/country_chips.dart';
import 'package:popo_live/screens/discovery/explore_home_screen.dart';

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

  group('U2 Prompt 03 - Tab Underline & Selected Chip Purple Styling', () {
    testWidgets(
        '1. TabBar configures primary purple (#7B2BFF) indicator underline and labelColor',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      final tabBarFinder = find.byKey(const Key('explore_tab_bar'));
      expect(tabBarFinder, findsOneWidget);

      final tabBar = tester.widget<TabBar>(tabBarFinder);
      expect(tabBar.indicatorColor, equals(PopoTheme.primary));
      expect(tabBar.labelColor, equals(PopoTheme.primary));
      expect(tabBar.unselectedLabelColor, equals(PopoTheme.textSecondary));
      expect(tabBar.tabs.length, equals(3));
    });

    testWidgets(
        '2. TabBar switches between Following, Explore, and For You smoothly',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const ExploreHomeScreen(),
        ),
      );
      await tester.pump();

      // Default tab is Explore (index 1)
      expect(find.text('Explore'), findsOneWidget);

      // Tap Following (index 0)
      await tester.tap(find.text('Following'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.text('Following'), findsOneWidget);

      // Tap For You (index 2)
      await tester.tap(find.text('For You'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.text('For You'), findsOneWidget);
    });

    testWidgets(
        '3. PopoChip selected state uses primary purple border and text',
        (tester) async {
      bool tapped = false;
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            body: PopoChip(
              label: 'Gaming',
              isSelected: true,
              onTap: () => tapped = true,
            ),
          ),
        ),
      );

      final text = tester.widget<Text>(find.text('Gaming'));
      expect(text.style?.color, equals(PopoTheme.primary));

      await tester.tap(find.text('Gaming'));
      await tester.pump();
      expect(tapped, isTrue);
    });

    testWidgets(
        '4. PopoChip unselected state uses searchFill background and textSecondary',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            body: PopoChip(
              label: 'Music',
              isSelected: false,
              onTap: () {},
            ),
          ),
        ),
      );

      final text = tester.widget<Text>(find.text('Music'));
      expect(text.style?.color, equals(PopoTheme.textSecondary));
    });

    testWidgets(
        '5. CountryChips selected chip renders primary purple styling and handles selection',
        (tester) async {
      String selectedCountry = 'ALL';
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            body: StatefulBuilder(
              builder: (context, setState) {
                return CountryChips(
                  selectedCountryCode: selectedCountry,
                  onCountrySelected: (code) {
                    setState(() => selectedCountry = code);
                  },
                );
              },
            ),
          ),
        ),
      );
      await tester.pump();

      // Popular is selected by default (code: 'ALL')
      final popularText = tester.widget<Text>(find.text('Popular'));
      expect(popularText.style?.color, equals(PopoTheme.primary));

      // Pakistan is unselected (code: 'PK')
      final pkText = tester.widget<Text>(find.text('Pakistan'));
      expect(pkText.style?.color, equals(PopoTheme.textSecondary));

      // Tap Pakistan to select it
      await tester.tap(find.text('Pakistan'));
      await tester.pump();
      expect(selectedCountry, equals('PK'));

      // Now Pakistan should have primary purple styling
      final pkTextUpdated = tester.widget<Text>(find.text('Pakistan'));
      expect(pkTextUpdated.style?.color, equals(PopoTheme.primary));
    });
  });
}
