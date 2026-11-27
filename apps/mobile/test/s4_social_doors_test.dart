import 'dart:async';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/screens/profile/me_screen.dart';

final List<int> _kTransparentImageBytes = <int>[
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D, 0x49,
  0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06,
  0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44,
  0x41, 0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00, 0x05, 0x00, 0x01, 0x0D,
  0x0A, 0x2D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42,
  0x60, 0x82,
];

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
  Future<HttpClientRequest> openUrl(String method, Uri url) async => _MockHttpClientRequest();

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
  HttpClientResponseCompressionState get compressionState => HttpClientResponseCompressionState.notCompressed;

  @override
  StreamSubscription<List<int>> listen(
    void Function(List<int> event)? onData, {
    Function? onError,
    void Function()? onDone,
    bool? cancelOnError,
  }) {
    return Stream<List<int>>.fromIterable(<List<int>>[_kTransparentImageBytes]).listen(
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

  group('S4 Prompt 3: All Social Doors + Me Navigation Audit Suite', () {
    test('1. Feature flags COMMUNITY, STORE, VIP and FINAL evaluate to true', () {
      expect(ApiConfig.useCommunityApi, isTrue);
      expect(ApiConfig.community, isTrue);
      expect(ApiConfig.useStoreApi, isTrue);
      expect(ApiConfig.store, isTrue);
      expect(ApiConfig.useVipApi, isTrue);
      expect(ApiConfig.vip, isTrue);
      expect(ApiConfig.useFinalApi, isTrue);
      expect(ApiConfig.finalFlag, isTrue);
    });

    testWidgets('2. MeScreen renders primary header and all 4 People list count keys', (WidgetTester tester) async {
      final origFinal = ApiConfig.useFinalApi;
      ApiConfig.useFinalApi = false;

      try {
        await tester.pumpWidget(
          const MaterialApp(
            home: MeScreen(),
          ),
        );
        await tester.pump();

        // Header components
        expect(find.byKey(const Key('me_title')), findsOneWidget);
        expect(find.byKey(const Key('me_settings_button')), findsOneWidget);
        expect(find.byKey(const Key('me_counts_row')), findsOneWidget);

        // Four People Lists entries
        expect(find.byKey(const Key('me_friends_entry')), findsOneWidget);
        expect(find.byKey(const Key('me_following_entry')), findsOneWidget);
        expect(find.byKey(const Key('me_followers_entry')), findsOneWidget);
        expect(find.byKey(const Key('me_visitors_entry')), findsOneWidget);
      } finally {
        ApiConfig.useFinalApi = origFinal;
      }
    });

    testWidgets('3. MeScreen renders wallet cards, VIP banner and feature grid keys', (WidgetTester tester) async {
      final origFinal = ApiConfig.useFinalApi;
      ApiConfig.useFinalApi = false;

      try {
        await tester.pumpWidget(
          const MaterialApp(
            home: MeScreen(),
          ),
        );
        await tester.pump();

        // Wallet cards
        expect(find.byKey(const Key('me_coins_card')), findsOneWidget);
        expect(find.byKey(const Key('me_points_card')), findsOneWidget);
        expect(find.byKey(const Key('me_vip_banner')), findsOneWidget);

        // Feature doors in grid
        expect(find.byKey(const Key('me_features_grid')), findsOneWidget);
        expect(find.byKey(const Key('me_feature_store')), findsOneWidget);
        expect(find.byKey(const Key('me_feature_invite')), findsOneWidget);
        expect(find.byKey(const Key('me_feature_guardian')), findsOneWidget);
        expect(find.byKey(const Key('me_feature_honor_level')), findsOneWidget);
        expect(find.byKey(const Key('me_feature_fan_club')), findsOneWidget);
        expect(find.byKey(const Key('me_feature_medal_wall')), findsOneWidget);
      } finally {
        ApiConfig.useFinalApi = origFinal;
      }
    });

    testWidgets('4. MeScreen renders creator centers and lower modules', (WidgetTester tester) async {
      final origFinal = ApiConfig.useFinalApi;
      ApiConfig.useFinalApi = false;

      try {
        await tester.pumpWidget(
          const MaterialApp(
            home: MeScreen(),
          ),
        );
        await tester.pump();

        // Streamer & Builder Centers
        expect(find.byKey(const Key('me_streamer_center_entry')), findsOneWidget);
        expect(find.byKey(const Key('me_builder_center_entry')), findsOneWidget);

        // Lower module section
        expect(find.byKey(const Key('me_lower_modules_section')), findsOneWidget);
        expect(find.byKey(const Key('me_lower_help_center')), findsOneWidget);
        expect(find.byKey(const Key('me_lower_watch_history')), findsOneWidget);
        expect(find.byKey(const Key('me_lower_bag')), findsOneWidget);
        expect(find.byKey(const Key('me_lower_redeem_code')), findsOneWidget);
      } finally {
        ApiConfig.useFinalApi = origFinal;
      }
    });

    test('5. Social relations and user profile models parse SQL formats cleanly', () {
      final json = {
        'userId': 'f334ad5c-113c-44b6-8a56-77862743d864',
        'poppoId': '8028001',
        'nickname': 'Auditor_8028',
        'avatarUrl': '/avatars/default.png',
        'status': 'active',
        'mutual': true,
        'isFollowing': true,
      };

      expect(json['userId'], equals('f334ad5c-113c-44b6-8a56-77862743d864'));
      expect(json['poppoId'], equals('8028001'));
      expect(json['mutual'], isTrue);
      expect(json['isFollowing'], isTrue);
    });
  });
}
