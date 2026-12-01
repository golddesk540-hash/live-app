import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/design/design_fixtures.dart';
import 'package:popo_live/screens/discovery/explore_home_screen.dart';
import 'package:popo_live/screens/messages/chat_thread_screen.dart';
import 'package:popo_live/screens/messages/message_inbox_screen.dart';
import 'package:popo_live/screens/messages/message_state.dart';
import 'package:popo_live/screens/party/party_discovery_screen.dart';
import 'package:popo_live/screens/profile/me_screen.dart';
import 'package:popo_live/screens/square/square_comments_screen.dart';
import 'package:popo_live/screens/square/square_discovery_screen.dart';
import 'package:popo_live/screens/square/square_state.dart';
import 'package:popo_live/theme/popo_theme.dart';
import 'package:popo_live/widgets/popo_empty_state.dart';
import 'package:popo_live/widgets/popo_error_state.dart';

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
  final prevVip = ApiConfig.useVipApi;
  final prevStore = ApiConfig.useStoreApi;
  final prevFinal = ApiConfig.useFinalApi;

  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  tearDownAll(() {
    HttpOverrides.global = null;
    ApiConfig.useLiveApi = prevLive;
    ApiConfig.usePartyApi = prevParty;
    ApiConfig.useMessageApi = prevMessage;
    ApiConfig.useEconomyApi = prevEconomy;
    ApiConfig.useVipApi = prevVip;
    ApiConfig.useStoreApi = prevStore;
    ApiConfig.useFinalApi = prevFinal;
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
  });

  Widget wrap(Widget child) {
    return MaterialApp(
      theme: PopoTheme.purpleTheme,
      home: child,
    );
  }

  tearDown(() {
    DesignFixtures.reset();
  });

  group('K3 Prompt 01 - Explore to Me Mobile UX Verification', () {
    testWidgets(
        '1. ExploreHomeScreen renders Top Hosts, Shortcuts, and Empty/Error states',
        (tester) async {
      DesignFixtures.setFilled();
      await tester.pumpWidget(wrap(ExploreHomeScreen(key: UniqueKey())));
      await tester.pump();

      expect(find.byKey(const Key('top_hosts_section_title')), findsOneWidget);

      DesignFixtures.setEmpty();
      await tester.pumpWidget(wrap(ExploreHomeScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(PopoEmptyState), findsOneWidget);

      DesignFixtures.setError();
      await tester.pumpWidget(wrap(ExploreHomeScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(PopoErrorState), findsOneWidget);
    });

    testWidgets(
        '2. PartyDiscoveryScreen preserves 9-seat rooms and renders distinct Empty/Error states',
        (tester) async {
      DesignFixtures.setFilled();
      for (final room in DesignFixtures.partyRooms) {
        expect(room.maxSeats, 9);
        expect(room.seats.length, 9);
      }

      await tester.pumpWidget(wrap(PartyDiscoveryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byType(PartyDiscoveryScreen), findsOneWidget);

      DesignFixtures.setEmpty();
      await tester.pumpWidget(wrap(PartyDiscoveryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('party_empty_state')), findsOneWidget);

      DesignFixtures.setError();
      await tester.pumpWidget(wrap(PartyDiscoveryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('party_error_state')), findsOneWidget);
    });

    testWidgets(
        '3. MessageInboxScreen and ChatThreadScreen render distinct Empty/Error states',
        (tester) async {
      DesignFixtures.setFilled();
      MessageStateManager.instance.resetToFixtures();

      await tester.pumpWidget(wrap(MessageInboxScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('recent_chats_list')), findsOneWidget);

      final firstThread = MessageStateManager.instance.threads.first;
      await tester.pumpWidget(
        wrap(
            ChatThreadScreen(key: UniqueKey(), threadId: firstThread.threadId)),
      );
      await tester.pump();
      expect(find.byKey(const Key('chat_thread_message_list')), findsOneWidget);

      DesignFixtures.setEmpty();
      MessageStateManager.instance.resetToFixtures();
      await tester.pumpWidget(wrap(MessageInboxScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('message_empty_state')), findsOneWidget);

      DesignFixtures.setError();
      MessageStateManager.instance.resetToFixtures();
      await tester.pumpWidget(wrap(MessageInboxScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('message_error_state')), findsOneWidget);
    });

    testWidgets(
        '4. SquareDiscoveryScreen supports tab switching, Empty/Error states, and comment replies',
        (tester) async {
      DesignFixtures.setFilled();
      SquareStateManager.instance.resetToFixtures();

      await tester.pumpWidget(wrap(SquareDiscoveryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('square_feed_list')), findsOneWidget);

      await tester.tap(find.text('Trending'));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('square_feed_list')), findsOneWidget);

      final postWithComments = SquareStateManager.instance.posts
          .firstWhere((p) => p.comments.isNotEmpty);
      await tester.pumpWidget(
        wrap(SquareCommentsScreen(
            key: UniqueKey(), postId: postWithComments.id)),
      );
      await tester.pump();

      final firstComment = postWithComments.comments.first;
      await tester.tap(find.byKey(Key('comment_reply_${firstComment.id}')));
      await tester.pump();
      expect(
        find.text('Replying to @${firstComment.authorName}'),
        findsOneWidget,
      );

      await tester.enterText(
        find.byKey(const Key('comment_input_field')),
        'Love this!',
      );
      await tester.tap(find.byKey(const Key('comment_send_button')));
      await tester.pump();
      expect(
        find.text('@${firstComment.authorName} Love this!'),
        findsOneWidget,
      );

      DesignFixtures.setEmpty();
      await tester.pumpWidget(wrap(SquareDiscoveryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('square_empty_state')), findsOneWidget);

      DesignFixtures.setError();
      await tester.pumpWidget(wrap(SquareDiscoveryScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('square_error_state')), findsOneWidget);
    });

    testWidgets('5. MeScreen renders Empty and Error states cleanly',
        (tester) async {
      DesignFixtures.setEmpty();
      await tester.pumpWidget(wrap(MeScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('me_empty_state')), findsOneWidget);

      DesignFixtures.setError();
      await tester.pumpWidget(wrap(MeScreen(key: UniqueKey())));
      await tester.pump();
      expect(find.byKey(const Key('me_error_state')), findsOneWidget);
    });
  });
}
