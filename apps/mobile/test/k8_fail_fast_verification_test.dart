import 'dart:async';
import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/api/api_response.dart';
import 'package:popo_live/api/services/live_api_service.dart';
import 'package:popo_live/screens/live/viewer_room_screen.dart';
import 'package:popo_live/screens/party/party_room_screen.dart';
import 'package:popo_live/widgets/popo_error_state.dart';
import 'package:popo_live/design/design_fixtures.dart';

final Uint8List _kTransparentImageBytes = Uint8List.fromList(<int>[
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
  0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 0x89, 0x00, 0x00, 0x00,
  0x0A, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49,
  0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82,
]);

class _MockHttpOverrides extends HttpOverrides {
  @override
  HttpClient createHttpClient(SecurityContext? context) => _MockHttpClient();
}

class _MockHttpClient extends Fake implements HttpClient {
  @override
  bool autoUncompress = true;

  @override
  Future<HttpClientRequest> getUrl(Uri url) async => _MockHttpClientRequest();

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

class _FakeLiveApiService extends LiveApiService {
  int joinCalls = 0;
  int balanceCalls = 0;
  Future<ApiResponse<dynamic>> Function()? onJoin;
  Future<ApiResponse<dynamic>> Function()? onBalance;

  @override
  Future<ApiResponse<dynamic>> joinViewer({
    required String roomId,
    bool isDemo = false,
  }) async {
    joinCalls++;
    if (onJoin != null) return onJoin!();
    return ApiResponse.success(
      {'viewerCount': 42, 'viewerDisplay': '42'},
      statusCode: 200,
    );
  }

  @override
  Future<ApiResponse<dynamic>> getCoinBalance({String? userId}) async {
    balanceCalls++;
    if (onBalance != null) return onBalance!();
    return ApiResponse.success({'coins': 777}, statusCode: 200);
  }

  @override
  Future<ApiResponse<dynamic>> leaveViewer({
    required String roomId,
    bool isDemo = false,
  }) async {
    return ApiResponse.success({}, statusCode: 200);
  }
}

void main() {
  HttpOverrides? origHttp;
  late bool origLiveApi;
  late bool origPartyApi;
  late bool origEconomyApi;
  late bool origWs;

  setUpAll(() {
    origHttp = HttpOverrides.current;
    HttpOverrides.global = _MockHttpOverrides();
  });

  tearDownAll(() {
    HttpOverrides.global = origHttp;
  });

  setUp(() {
    origLiveApi = ApiConfig.useLiveApi;
    origPartyApi = ApiConfig.usePartyApi;
    origEconomyApi = ApiConfig.useEconomyApi;
    origWs = ApiConfig.useRealWebsocket;
    ApiConfig.useRealWebsocket = false;
  });

  tearDown(() {
    ApiConfig.useLiveApi = origLiveApi;
    ApiConfig.usePartyApi = origPartyApi;
    ApiConfig.useEconomyApi = origEconomyApi;
    ApiConfig.useRealWebsocket = origWs;
  });

  group('K8 Prompt 02 Fail-Fast Verification', () {
    testWidgets(
        'Live flag ON + provider failure shows PopoErrorState (no silent fallback)',
        (tester) async {
      ApiConfig.useLiveApi = true;
      ApiConfig.useEconomyApi = false;

      final fake = _FakeLiveApiService()
        ..onJoin = () async => ApiResponse.failure(
              'Unable to load Live room. Service temporarily unavailable.',
              statusCode: 503,
            );

      await tester.pumpWidget(
        MaterialApp(
          home: ViewerRoomScreen(roomId: 'room_1', liveApiService: fake),
        ),
      );
      await tester.pump();

      expect(fake.joinCalls, 1);
      expect(find.byType(PopoErrorState), findsOneWidget);
      expect(
        find.text('Unable to load Live room. Service temporarily unavailable.'),
        findsOneWidget,
      );
    });

    testWidgets('Live flag ON + timeout shows PopoErrorState and Retry recovers',
        (tester) async {
      ApiConfig.useLiveApi = true;
      ApiConfig.useEconomyApi = true;

      int attempt = 0;
      final fake = _FakeLiveApiService()
        ..onJoin = () async {
          attempt++;
          if (attempt == 1) {
            throw TimeoutException('Timed out');
          }
          return ApiResponse.success(
            {'viewerCount': 99, 'viewerDisplay': '99'},
            statusCode: 200,
          );
        }
        ..onBalance = () async => ApiResponse.failure(
              'Wallet information unavailable.',
              statusCode: 503,
            );

      await tester.pumpWidget(
        MaterialApp(
          home: ViewerRoomScreen(roomId: 'room_1', liveApiService: fake),
        ),
      );
      await tester.pump();

      expect(find.byType(PopoErrorState), findsOneWidget);
      expect(
        find.text(
          'Unable to join Live room. Please check your connection and retry.',
        ),
        findsOneWidget,
      );

      // Tap Retry button
      await tester.tap(find.text(DesignFixtures.liveRoomsError.actionLabel));
      await tester.pump();

      expect(fake.joinCalls, 2);
      expect(find.byType(PopoErrorState), findsNothing);
    });

    testWidgets(
        'Live flag OFF preserves fixture room without calling real provider',
        (tester) async {
      ApiConfig.useLiveApi = false;
      ApiConfig.useEconomyApi = false;

      final fake = _FakeLiveApiService();

      await tester.pumpWidget(
        MaterialApp(
          home: ViewerRoomScreen(roomId: 'room_1', liveApiService: fake),
        ),
      );
      await tester.pump();

      expect(fake.joinCalls, 0);
      expect(find.byType(PopoErrorState), findsNothing);
    });

    testWidgets(
        'Party flag ON does not seed DesignFixtures.liveViewer chat messages',
        (tester) async {
      ApiConfig.usePartyApi = true;
      final fixtureFirstMsg =
          DesignFixtures.liveViewer.recentChatMessages.first.content;

      await tester.pumpWidget(
        const MaterialApp(
          home: PartyRoomScreen(roomId: 'party_1'),
        ),
      );
      await tester.pump();

      expect(find.textContaining(fixtureFirstMsg), findsNothing);
    });
  });
}
