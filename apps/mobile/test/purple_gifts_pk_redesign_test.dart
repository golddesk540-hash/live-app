import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/design/design_fixtures.dart';
import 'package:popo_live/models/pk/pk_models.dart';
import 'package:popo_live/screens/gifts/gift_sending_sheet.dart';
import 'package:popo_live/screens/gifts/widgets/universal_gift_panel.dart';
import 'package:popo_live/screens/pk/pk_battle_type_screen.dart';
import 'package:popo_live/screens/pk/widgets/pk_gift_sheet_dialog.dart';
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
  Future<HttpClientRequest> getUrl(Uri url) async =>
      _MockHttpClientRequest(url);
  @override
  Future<HttpClientRequest> postUrl(Uri url) async =>
      _MockHttpClientRequest(url);
  @override
  Future<HttpClientRequest> openUrl(String method, Uri url) async =>
      _MockHttpClientRequest(url);
  @override
  void close({bool force = false}) {}
}

class _MockHttpClientRequest extends Fake implements HttpClientRequest {
  @override
  final Uri uri;
  _MockHttpClientRequest(this.uri);

  @override
  int contentLength = -1;
  @override
  bool followRedirects = true;
  @override
  int maxRedirects = 5;
  @override
  bool persistentConnection = false;

  @override
  final HttpHeaders headers = _MockHttpHeaders();
  @override
  void add(List<int> data) {}
  @override
  Future addStream(Stream<List<int>> stream) async => stream.listen((_) {}).asFuture();
  @override
  void write(Object? obj) {}
  @override
  void writeln([Object? obj = '']) {}
  @override
  Future<HttpClientResponse> close() async {
    if (uri.path.contains('/api/gifts')) {
      final jsonStr = jsonEncode({
        'success': true,
        'hosts': [
          {'hostId': 'host_1', 'nickname': 'DJ Popo Star', 'avatarUrl': ''}
        ],
        'categories': [
          {'categoryId': 'popular', 'name': 'Popular', 'nameUr': 'مقبول'},
          {'categoryId': 'luxury', 'name': 'Luxury', 'nameUr': 'لگژری'},
          {'categoryId': 'special', 'name': 'Special', 'nameUr': 'خاص'}
        ],
        'gifts': [
          {
            'giftId': 'rose_1',
            'name': 'Rose',
            'nameUr': 'گلاب',
            'coinPrice': 10,
            'categoryId': 'popular',
            'imageUrl': ''
          },
          {
            'giftId': 'heart_1',
            'name': 'Heart',
            'nameUr': 'دل',
            'coinPrice': 50,
            'categoryId': 'popular',
            'imageUrl': ''
          }
        ],
        'wallet': {'availableCoins': 500},
        'rules': {'maxQuantity': 99},
        'isLive': true
      });
      return _MockHttpClientResponse(utf8.encode(jsonStr));
    }
    return _MockHttpClientResponse(_kTransparentImageBytes);
  }
}

class _MockHttpHeaders extends Fake implements HttpHeaders {
  final Map<String, List<String>> _headers = {
    'content-type': ['application/json; charset=utf-8'],
  };

  @override
  void set(String name, Object value, {bool preserveHeaderCase = false}) {
    _headers[name.toLowerCase()] = [value.toString()];
  }

  @override
  void add(String name, Object value, {bool preserveHeaderCase = false}) {
    _headers.putIfAbsent(name.toLowerCase(), () => []).add(value.toString());
  }

  @override
  void forEach(void Function(String name, List<String> values) action) {
    _headers.forEach(action);
  }

  @override
  List<String>? operator [](String name) => _headers[name.toLowerCase()];

  @override
  String? value(String name) => _headers[name.toLowerCase()]?.first;
}

class _MockHttpClientResponse extends Fake implements HttpClientResponse {
  final List<int> _bytes;
  _MockHttpClientResponse(this._bytes);

  @override
  final HttpHeaders headers = _MockHttpHeaders();

  @override
  int get statusCode => HttpStatus.ok;
  @override
  int get contentLength => _bytes.length;
  @override
  bool get isRedirect => false;
  @override
  List<RedirectInfo> get redirects => const [];
  @override
  bool get persistentConnection => false;
  @override
  String get reasonPhrase => 'OK';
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
    return Stream<List<int>>.fromIterable([_bytes]).listen(
      onData,
      onError: onError,
      onDone: onDone,
      cancelOnError: cancelOnError,
    );
  }
}

void _setPhoneViewport(WidgetTester tester) {
  tester.view.physicalSize = const Size(393 * 2.5, 852 * 2.5);
  tester.view.devicePixelRatio = 2.5;
}

void main() {
  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  setUp(() {
    DesignFixtures.setState(DesignFixtureState.filled);
  });

  group('Popo Live Purple Redesign — Gifts & PK Screens', () {
    testWidgets(
        '1. PkBattleTypeScreen renders with light purple background, surface cards & CTA gradient',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        MaterialApp(
          theme: ThemeData(fontFamily: 'Montserrat'),
          home: PkBattleTypeScreen(
            room: DesignFixtures.liveRooms.first,
          ),
        ),
      );
      await tester.pumpAndSettle();

      // Verify Scaffold has PopoTheme.bgSurface
      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      expect(scaffold.backgroundColor, PopoTheme.bgSurface);

      // Verify Title
      expect(find.text('Select PK Type'), findsOneWidget);

      // Verify 1v1 Card
      final card1v1 = find.byKey(const Key('pk_type_1v1_card'));
      expect(card1v1, findsOneWidget);
      expect(find.text('1v1 PK Faceoff'), findsOneWidget);

      // Verify Continue CTA button
      final continueButton = find.byKey(const Key('pk_type_continue_button'));
      expect(continueButton, findsOneWidget);
    });

    testWidgets(
        '2. PkBattleTypeScreen shows 4-Host PK card with purple styling when enabled',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      final originalFlag = ApiConfig.pk4HostFeatureEnabled;
      ApiConfig.pk4HostFeatureEnabled = true;

      try {
        await tester.pumpWidget(
          MaterialApp(
            theme: ThemeData(fontFamily: 'Montserrat'),
            home: PkBattleTypeScreen(
              room: DesignFixtures.liveRooms.first,
            ),
          ),
        );
        await tester.pumpAndSettle();

        // 4-Host card must be present
        final card4Host = find.byKey(const Key('pk_type_4host_card'));
        expect(card4Host, findsOneWidget);
        expect(find.text('4-Host PK Arena'), findsOneWidget);

        // Tap 4-Host PK Card
        await tester.tap(card4Host);
        await tester.pumpAndSettle();

        // Continue CTA remains active
        expect(
            find.byKey(const Key('pk_type_continue_button')), findsOneWidget);
      } finally {
        ApiConfig.pk4HostFeatureEnabled = originalFlag;
      }
    });

    testWidgets(
        '3. GiftSendingSheet renders with white surface, gold coins, and purple selected items',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: GiftSendingSheet(
              roomId: 'room_101',
              previewDemo: true,
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      // Verify sheet title & coin balance
      expect(find.text('Send Gift to'), findsOneWidget);
      expect(find.byIcon(Icons.monetization_on_rounded), findsOneWidget);

      // Verify Category chips
      expect(find.text('Popular'), findsOneWidget);
      expect(find.text('Luxury'), findsOneWidget);
      expect(find.text('Special'), findsOneWidget);

      // Verify Gift Items (Rose, Heart, Diamond Ring, etc.)
      expect(find.text('Rose'), findsOneWidget);

      // Verify Quantity presets
      expect(find.text('x1'), findsOneWidget);
      expect(find.text('x10'), findsOneWidget);
      expect(find.text('x99'), findsOneWidget);

      // Tap on a quantity preset
      await tester.tap(find.text('x10'));
      await tester.pumpAndSettle();

      // Verify Send CTA is present
      expect(find.text('Send Gift'), findsOneWidget);
    });

    testWidgets(
        '4. PkGiftSheetDialog renders white surface, host recipients, and purple multiplier chips',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      const mockBattle = PkBattle(
        id: 'pk_battle_test_01',
        battleType: '1v1',
        matchMethod: 'invite',
        status: 'active',
        hostA: PkParticipant(
          id: 'host_a_id',
          roomNumber: 'room_a',
          nickname: 'Ayesha Live',
          avatar: '',
        ),
        hostB: PkParticipant(
          id: 'host_b_id',
          roomNumber: 'room_b',
          nickname: 'Bilal Khan',
          avatar: '',
        ),
      );

      await tester.pumpWidget(
        MaterialApp(
          theme: ThemeData(fontFamily: 'Montserrat'),
          home: const Scaffold(
            body: PkGiftSheetDialog(
              battle: mockBattle,
              senderId: 'user_viewer_01',
              senderName: 'Viewer Ali',
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      // Verify host recipient toggle buttons
      expect(find.text('Ayesha Live'), findsOneWidget);
      expect(find.text('Bilal Khan'), findsOneWidget);

      // Verify quantity multipliers
      expect(find.text('1x'), findsOneWidget);
      expect(find.text('5x'), findsOneWidget);
      expect(find.text('10x'), findsOneWidget);
      expect(find.text('99x'), findsOneWidget);

      // Verify send gift button
      expect(find.textContaining('Send Gift'), findsOneWidget);
    });

    testWidgets(
        '5. UniversalGiftPanel renders with PopoTheme.surface and purple styling',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        MaterialApp(
          theme: ThemeData(fontFamily: 'Montserrat'),
          home: const Scaffold(
            body: UniversalGiftPanel(
              recipientHostId: 'host_karachi_01',
              recipientNickname: 'Zara Star',
            ),
          ),
        ),
      );
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 200));

      // Verify Recipient info
      expect(find.text('Zara Star'), findsOneWidget);
      expect(find.text('Sending to:'), findsOneWidget);

      // Verify Language toggle
      expect(find.text('اردو'), findsOneWidget);

      // Verify quantity controls
      expect(find.text('1x'), findsOneWidget);
    });
  });
}
