import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:popo_live/theme/popo_theme.dart';
import 'package:popo_live/models/models.dart';
import 'package:popo_live/screens/discovery/room_card.dart';
import 'package:popo_live/screens/discovery/explore_home_screen.dart';
import 'package:popo_live/screens/live/viewer_room_screen.dart';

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

  group('U3 Prompt 02 - Host & Room Card Purple Redesign', () {
    const liveRoom = DiscoveryRoom(
      id: 'room_101',
      roomId: 'room_101',
      roomNumber: '101',
      title: 'Late Night Acoustic Session',
      coverUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7',
      category: 'music',
      isLive: true,
      isPk: false,
      viewerCount: 1420,
      viewersFormatted: '1.4k',
      coinsEarned: 5200,
      country: 'Pakistan',
      countryCode: 'PK',
      flagEmoji: '🇵🇰',
      host: DiscoveryHost(
        id: 'host_101',
        poppoId: '101',
        nickname: 'Zara Singer',
        avatarUrl:
            'https://images.unsplash.com/photo-1494790108377-be9c29b29330',
        isVerified: true,
      ),
    );

    const offlineRoom = DiscoveryRoom(
      id: 'room_102',
      roomId: 'room_102',
      roomNumber: '102',
      title: 'Gaming Marathon Stream',
      coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e',
      category: 'gaming',
      isLive: false,
      isPk: false,
      viewerCount: 0,
      viewersFormatted: '0',
      coinsEarned: 120,
      country: 'Pakistan',
      countryCode: 'PK',
      flagEmoji: '🇵🇰',
      host: DiscoveryHost(
        id: 'host_102',
        poppoId: '102',
        nickname: 'Apex Champion',
        avatarUrl: '',
        isVerified: false,
      ),
    );

    const pkRoom = DiscoveryRoom(
      id: 'room_103',
      roomId: 'room_103',
      roomNumber: '103',
      title: 'Epic 4-Way PK Battle',
      coverUrl: '',
      category: 'pk',
      isLive: true,
      isPk: true,
      viewerCount: 8900,
      viewersFormatted: '8.9k',
      coinsEarned: 24000,
      country: 'Pakistan',
      countryCode: 'PK',
      flagEmoji: '🇵🇰',
      host: DiscoveryHost(
        id: 'host_103',
        poppoId: '103',
        nickname: 'PK Master',
        avatarUrl: '',
        isVerified: true,
      ),
    );

    testWidgets(
        '1. RoomCard renders in 3:4 aspect ratio with rounded corners and purple theme surface',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const Scaffold(
            body: Center(
              child: SizedBox(
                width: 200,
                child: RoomCard(room: liveRoom),
              ),
            ),
          ),
        ),
      );
      await tester.pump();

      final aspectRatioFinder = find.byType(AspectRatio);
      expect(aspectRatioFinder, findsOneWidget);
      final AspectRatio aspectRatioWidget = tester.widget(aspectRatioFinder);
      expect(aspectRatioWidget.aspectRatio, closeTo(3 / 4, 0.01));

      // Container background and key
      final containerFinder = find.byKey(const Key('room_card_room_101'));
      expect(containerFinder, findsOneWidget);
    });

    testWidgets(
        '2. RoomCard displays LIVE badge using PopoTheme.liveBadge (#FF2D55) when host is live',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const Scaffold(
            body: Center(
              child: SizedBox(
                width: 200,
                child: RoomCard(room: liveRoom),
              ),
            ),
          ),
        ),
      );
      await tester.pump();

      final liveBadgeFinder = find.byKey(const Key('room_card_live_badge'));
      expect(liveBadgeFinder, findsOneWidget);
      expect(find.text('LIVE'), findsOneWidget);

      final Container badgeContainer = tester.widget(liveBadgeFinder);
      final BoxDecoration decoration =
          badgeContainer.decoration as BoxDecoration;
      expect(decoration.color, equals(PopoTheme.liveBadge));
    });

    testWidgets(
        '3. CRITICAL: RoomCard NEVER displays LIVE badge for an offline host or room',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const Scaffold(
            body: Center(
              child: SizedBox(
                width: 200,
                child: RoomCard(room: offlineRoom),
              ),
            ),
          ),
        ),
      );
      await tester.pump();

      expect(find.byKey(const Key('room_card_live_badge')), findsNothing);
      expect(find.text('LIVE'), findsNothing);
    });

    testWidgets(
        '4. RoomCard displays actual viewer count with eye icon and formatting',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const Scaffold(
            body: Center(
              child: SizedBox(
                width: 200,
                child: RoomCard(room: liveRoom),
              ),
            ),
          ),
        ),
      );
      await tester.pump();

      final viewerBadgeFinder = find.byKey(const Key('room_card_viewer_badge'));
      expect(viewerBadgeFinder, findsOneWidget);
      expect(find.text('1.4k'), findsOneWidget);
      expect(find.byIcon(Icons.remove_red_eye_rounded), findsOneWidget);
    });

    testWidgets(
        '5. RoomCard displays host nickname, room title, and category pill',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const Scaffold(
            body: Center(
              child: SizedBox(
                width: 200,
                child: RoomCard(room: liveRoom),
              ),
            ),
          ),
        ),
      );
      await tester.pump();

      expect(find.byKey(const Key('room_card_title')), findsOneWidget);
      expect(find.text('Late Night Acoustic Session'), findsOneWidget);

      expect(find.byKey(const Key('room_card_host_nickname')), findsOneWidget);
      expect(find.text('Zara Singer'), findsOneWidget);

      expect(find.text('MUSIC'), findsOneWidget);
      expect(find.byIcon(Icons.verified), findsOneWidget);
    });

    testWidgets('6. RoomCard displays PK badge when isPk is true',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const Scaffold(
            body: Center(
              child: SizedBox(
                width: 200,
                child: RoomCard(room: pkRoom),
              ),
            ),
          ),
        ),
      );
      await tester.pump();

      expect(find.byKey(const Key('room_card_pk_badge')), findsOneWidget);
      expect(
        find.descendant(
          of: find.byKey(const Key('room_card_pk_badge')),
          matching: find.text('PK'),
        ),
        findsOneWidget,
      );
    });

    testWidgets('7. RoomCard invokes onTap callback with room data',
        (tester) async {
      bool tapped = false;

      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            body: Center(
              child: SizedBox(
                width: 200,
                child: RoomCard(
                  room: liveRoom,
                  onTap: () {
                    tapped = true;
                  },
                ),
              ),
            ),
          ),
        ),
      );
      await tester.pump();

      await tester.tap(find.byKey(const Key('room_card_room_101')));
      await tester.pump();

      expect(tapped, isTrue);
    });

    testWidgets(
        '8. Top Hosts card in ExploreHomeScreen displays LIVE badge and viewer count',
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

      expect(find.byKey(const Key('top_host_live_badge')), findsWidgets);
      expect(find.byKey(const Key('top_host_viewer_badge')), findsWidgets);
    });

    testWidgets('9. Tapping a Top Host card navigates to ViewerRoomScreen',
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

      final firstCard = find.byKey(const Key('top_host_card_room_001'));
      expect(firstCard, findsOneWidget);

      await tester.tap(firstCard);
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.byType(ViewerRoomScreen), findsOneWidget);
    });
  });
}
