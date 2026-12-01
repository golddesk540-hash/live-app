import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/design/design_fixtures.dart';
import 'package:popo_live/models/video_call/video_call_models.dart';
import 'package:popo_live/screens/auth/age_gate_screen.dart';
import 'package:popo_live/screens/auth/login_screen.dart';
import 'package:popo_live/screens/auth/phone_otp_screen.dart';
import 'package:popo_live/screens/auth/splash_screen.dart';
import 'package:popo_live/screens/discovery/explore_home_screen.dart';
import 'package:popo_live/screens/live/viewer_room_screen.dart';
import 'package:popo_live/screens/party/party_discovery_screen.dart';
import 'package:popo_live/screens/party/party_room_screen.dart';
import 'package:popo_live/screens/profile/me_screen.dart';
import 'package:popo_live/screens/profile/user_relation_list_screen.dart';
import 'package:popo_live/screens/video_call/active_video_call_screen.dart';
import 'package:popo_live/screens/video_call/call_request_screen.dart';
import 'package:popo_live/screens/video_call/incoming_call_screen.dart';
import 'package:popo_live/screens/video_call/video_call_history_screen.dart';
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
  final prevLive = ApiConfig.useLiveApi;
  final prevParty = ApiConfig.usePartyApi;
  final prevMessage = ApiConfig.useMessageApi;
  final prevEconomy = ApiConfig.useEconomyApi;
  final prevFinal = ApiConfig.useFinalApi;
  final prevWs = ApiConfig.useRealWebsocket;

  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  tearDownAll(() {
    HttpOverrides.global = null;
    ApiConfig.useLiveApi = prevLive;
    ApiConfig.usePartyApi = prevParty;
    ApiConfig.useMessageApi = prevMessage;
    ApiConfig.useEconomyApi = prevEconomy;
    ApiConfig.useFinalApi = prevFinal;
    ApiConfig.useRealWebsocket = prevWs;
  });

  setUp(() {
    ApiConfig.useLiveApi = false;
    ApiConfig.usePartyApi = false;
    ApiConfig.useMessageApi = false;
    ApiConfig.useEconomyApi = false;
    ApiConfig.useFinalApi = false;
    ApiConfig.useRealWebsocket = false;
    DesignFixtures.reset();
  });

  Widget wrap(Widget child) {
    return MaterialApp(
      theme: PopoTheme.purpleTheme,
      home: child,
    );
  }

  group('K3 Prompt 03 - Video Call, Auth & Complete User Journeys', () {
    testWidgets(
        'Journey A: Auth screens (Splash, AgeGate 18+, Login, PhoneOTP) render cleanly',
        (tester) async {
      await tester.pumpWidget(wrap(SplashScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(SplashScreen), findsOneWidget);

      await tester.pumpWidget(wrap(AgeGateScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(AgeGateScreen), findsOneWidget);

      await tester.pumpWidget(wrap(LoginScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(LoginScreen), findsOneWidget);

      await tester.pumpWidget(wrap(PhoneOtpScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(PhoneOtpScreen), findsOneWidget);

      await tester.pump(const Duration(seconds: 3));
    });

    testWidgets(
        'Journey B & C: Live (Explore -> ViewerRoom) and Party (Discovery -> 9-Seat Room)',
        (tester) async {
      await tester.pumpWidget(wrap(ExploreHomeScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(ExploreHomeScreen), findsOneWidget);

      final liveRoom = DesignFixtures.liveRooms.first;
      await tester.pumpWidget(
        wrap(ViewerRoomScreen(key: UniqueKey(), roomId: liveRoom.id)),
      );
      await tester.pump();
      expect(find.byType(ViewerRoomScreen), findsOneWidget);

      await tester.pumpWidget(wrap(PartyDiscoveryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(PartyDiscoveryScreen), findsOneWidget);

      final partyRoom = DesignFixtures.partyRooms.first;
      expect(partyRoom.maxSeats, 9);
      await tester.pumpWidget(
        wrap(PartyRoomScreen(key: UniqueKey(), room: partyRoom)),
      );
      await tester.pump();
      expect(find.byType(PartyRoomScreen), findsOneWidget);
    });

    testWidgets(
        'Journey D: Video Call states (Outgoing, Incoming, Active, History) render cleanly',
        (tester) async {
      const rate = VideoCallRateModel(
        id: 'r1',
        rateId: 'rate_1',
        tierName: 'standard',
        coinsPerMinute: 120,
        hostSharePercent: 70.0,
        isActive: true,
      );

      final session = VideoCallSessionModel(
        id: 'vc_test_1',
        sessionId: 'vc_test_1',
        callerId: 'u_caller',
        receiverId: 'u_host',
        coinsPerMinute: 120,
        hostSharePercent: 70.0,
        status: 'connecting',
        mediaState: 'connecting',
        channelName: 'vc_channel_test_1',
        durationSeconds: 0,
        billedMinutes: 1,
        totalCoinsCharged: 0,
        totalHostPointsEarned: 0,
        startedAt: DateTime(2026, 12, 1),
      );

      await tester.pumpWidget(
        wrap(
          CallRequestScreen(
            key: UniqueKey(),
            receiverId: 'u_host',
            receiverNickname: 'Amina Noor',
            receiverAvatarUrl: 'https://example.com/avatar.png',
            rate: rate,
          ),
        ),
      );
      await tester.pump();
      expect(find.byType(CallRequestScreen), findsOneWidget);

      await tester.pumpWidget(
        wrap(
          IncomingCallScreen(
            key: UniqueKey(),
            sessionId: 'vc_test_1',
            callerId: 'u_caller',
            callerNickname: 'Viewer',
            callerAvatarUrl: 'https://example.com/avatar.png',
            coinsPerMinute: 120,
            channelName: 'vc_channel_test_1',
            receiverUid: 202,
          ),
        ),
      );
      await tester.pump();
      expect(find.byType(IncomingCallScreen), findsOneWidget);

      await tester.pumpWidget(
        wrap(
          ActiveVideoCallScreen(
            key: UniqueKey(),
            session: session,
            callerToken: 'test_token',
            channelName: 'vc_channel_test_1',
            localUid: 101,
            peerNickname: 'Amina Noor',
            peerAvatarUrl: 'https://example.com/avatar.png',
            isCaller: true,
          ),
        ),
      );
      await tester.pump();
      expect(find.byType(ActiveVideoCallScreen), findsOneWidget);

      await tester.pumpWidget(wrap(VideoCallHistoryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(VideoCallHistoryScreen), findsOneWidget);
    });

    testWidgets(
        'Journey E: Profile (Me -> UserRelationListScreen) renders cleanly',
        (tester) async {
      await tester.pumpWidget(wrap(MeScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(MeScreen), findsOneWidget);

      await tester.pumpWidget(
        wrap(
          UserRelationListScreen(
            key: UniqueKey(),
            type: UserRelationType.following,
            count: 5,
          ),
        ),
      );
      await tester.pump();
      expect(find.byType(UserRelationListScreen), findsOneWidget);
    });
  });
}
