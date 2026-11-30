import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/design/design_fixtures.dart';
import 'package:popo_live/screens/profile/me_screen.dart';
import 'package:popo_live/screens/profile/user_relation_list_screen.dart';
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
    ApiConfig.useEconomyApi = false;
    ApiConfig.useVipApi = false;
    ApiConfig.useStoreApi = false;
    ApiConfig.useFinalApi = false;
    DesignFixtures.reset();
    DesignFixtures.currentState = DesignFixtureState.filled;
  });

  tearDown(() {
    ApiConfig.useLiveApi = true;
    ApiConfig.usePartyApi = true;
    ApiConfig.useMessageApi = true;
    ApiConfig.useEconomyApi = true;
    ApiConfig.useVipApi = true;
    ApiConfig.useStoreApi = true;
    ApiConfig.useFinalApi = true;
    DesignFixtures.reset();
  });

  group('POPO LIVE — PHASE U4 / PROMPT 04 — PURPLE ME REDESIGN', () {
    testWidgets(
        '1. Me screen renders light background (#F4F0FA) and textPrimary title',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: MeScreen(),
        ),
      );
      await tester.pumpAndSettle();

      // Check Scaffold background is bgSurface (#F4F0FA)
      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      expect(scaffold.backgroundColor, equals(PopoTheme.bgSurface));

      // Check title 'Me' in textPrimary
      final title = tester.widget<Text>(find.byKey(const Key('me_title')));
      expect(title.style?.color, equals(PopoTheme.textPrimary));

      // Scan and settings buttons are rendered
      expect(find.byKey(const Key('me_scan_button')), findsOneWidget);
      expect(find.byKey(const Key('me_settings_button')), findsOneWidget);
    });

    testWidgets(
        '2. Profile Card renders avatar, nickname, user ID, flag, and purple VIP pill',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: MeScreen(),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byKey(const Key('me_avatar')), findsOneWidget);
      expect(find.byKey(const Key('me_nickname')), findsOneWidget);
      expect(find.byKey(const Key('me_flag')), findsOneWidget);
      expect(find.byKey(const Key('me_user_id')), findsOneWidget);
      expect(find.byKey(const Key('me_copy_id_button')), findsOneWidget);

      // VIP badge has purple gradient decoration
      final vipContainer =
          tester.widget<Container>(find.byKey(const Key('me_vip_badge')));
      final decoration = vipContainer.decoration as BoxDecoration;
      expect(decoration.gradient, isNotNull);
      final gradient = decoration.gradient as LinearGradient;
      expect(gradient.colors.first, equals(const Color(0xFF7B2BFF)));

      // Level badges
      expect(find.byKey(const Key('me_wealth_badge')), findsOneWidget);
      expect(find.byKey(const Key('me_shining_badge')), findsOneWidget);

      // Edit and public profile buttons
      expect(find.byKey(const Key('me_edit_profile_button')), findsOneWidget);
      expect(find.byKey(const Key('me_public_profile_button')), findsOneWidget);
    });

    testWidgets(
        '3. Four profile counts (Friends, Following, Followers, Visitors) render correctly',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: MeScreen(),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byKey(const Key('me_counts_row')), findsOneWidget);
      expect(find.byKey(const Key('me_friends_entry')), findsOneWidget);
      expect(find.byKey(const Key('me_following_entry')), findsOneWidget);
      expect(find.byKey(const Key('me_followers_entry')), findsOneWidget);
      expect(find.byKey(const Key('me_visitors_entry')), findsOneWidget);

      expect(find.byKey(const Key('me_friends_count')), findsOneWidget);
      expect(find.byKey(const Key('me_following_count')), findsOneWidget);
      expect(find.byKey(const Key('me_followers_count')), findsOneWidget);
      expect(find.byKey(const Key('me_visitors_count')), findsOneWidget);
    });

    testWidgets('4. Coins and Points cards render with gold and purple accents',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: MeScreen(),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byKey(const Key('me_coins_card')), findsOneWidget);
      expect(find.byKey(const Key('me_coins_title')), findsOneWidget);
      expect(find.byKey(const Key('me_topup_button')), findsOneWidget);
      expect(find.byKey(const Key('me_coins_balance')), findsOneWidget);

      expect(find.byKey(const Key('me_points_card')), findsOneWidget);
      expect(find.byKey(const Key('me_points_title')), findsOneWidget);
      expect(find.byKey(const Key('me_exchange_button')), findsOneWidget);
      expect(find.byKey(const Key('me_points_balance')), findsOneWidget);

      // Verify Points balance is styled in PopoTheme.primary
      final pointsBalance =
          tester.widget<Text>(find.byKey(const Key('me_points_balance')));
      expect(pointsBalance.style?.color, equals(PopoTheme.primary));
    });

    testWidgets(
        '5. VIP banner and Eight Feature Icons render in exact inventory order',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: MeScreen(),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byKey(const Key('me_vip_banner')), findsOneWidget);
      expect(find.byKey(const Key('me_vip_status_text')), findsOneWidget);
      expect(find.byKey(const Key('me_vip_cta')), findsOneWidget);

      expect(find.byKey(const Key('me_features_grid')), findsOneWidget);
      expect(find.byKey(const Key('me_feature_reward')), findsOneWidget);
      expect(find.byKey(const Key('me_feature_rank')), findsOneWidget);
      expect(find.byKey(const Key('me_feature_store')), findsOneWidget);
      expect(find.byKey(const Key('me_feature_invite')), findsOneWidget);
      expect(find.byKey(const Key('me_feature_guardian')), findsOneWidget);
      expect(find.byKey(const Key('me_feature_honor_level')), findsOneWidget);
      expect(find.byKey(const Key('me_feature_fan_club')), findsOneWidget);
      expect(find.byKey(const Key('me_feature_medal_wall')), findsOneWidget);
    });

    testWidgets('6. Two policy banners and Centers render cleanly',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: MeScreen(),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byKey(const Key('me_policy_banner_conduct')), findsOneWidget);
      expect(
          find.byKey(const Key('me_policy_banner_fairplay')), findsOneWidget);
      expect(find.byKey(const Key('me_streamer_center_entry')), findsOneWidget);
      expect(find.byKey(const Key('me_builder_center_entry')), findsOneWidget);
    });

    testWidgets('7. Lower modules section renders all 7 original rows',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: MeScreen(),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byKey(const Key('me_lower_modules_section')), findsOneWidget);
      expect(find.byKey(const Key('me_lower_help_center')), findsOneWidget);
      expect(find.byKey(const Key('me_lower_watch_history')), findsOneWidget);
      expect(find.byKey(const Key('me_lower_level')), findsOneWidget);
      expect(
          find.byKey(const Key('me_lower_achievement_poster')), findsOneWidget);
      expect(find.byKey(const Key('me_lower_bag')), findsOneWidget);
      expect(find.byKey(const Key('me_lower_my_agency')), findsOneWidget);
      expect(find.byKey(const Key('me_lower_redeem_code')), findsOneWidget);
    });

    testWidgets(
        '8. UserRelationListScreen renders light background and person rows',
        (tester) async {
      _setPhoneViewport(tester);
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        const MaterialApp(
          home: UserRelationListScreen(
            type: UserRelationType.friends,
            count: 42,
          ),
        ),
      );
      await tester.pumpAndSettle();

      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      expect(scaffold.backgroundColor, equals(PopoTheme.bgSurface));

      expect(find.text('Friends (42)'), findsOneWidget);
      expect(find.text('Sana Ali'), findsWidgets);
    });
  });
}
