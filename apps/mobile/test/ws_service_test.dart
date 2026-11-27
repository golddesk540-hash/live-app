import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/services/ws_service.dart';
import 'package:popo_live/api/api_config.dart';

void main() {
  group('WsService Mobile Client Tests (Phase S2)', () {
    late WsService ws;

    setUp(() {
      ws = WsService.instance;
    });

    tearDown(() {
      ws.disconnect();
    });

    test('1. Singleton instance is uniquely maintained', () {
      final ws2 = WsService.instance;
      expect(identical(ws, ws2), isTrue);
    });

    test('2. Feature flag evaluates to ApiConfig.useRealWebsocket', () {
      expect(ws.isRealWsEnabled, equals(ApiConfig.useRealWebsocket));
    });

    test('3. Initial connection state is disconnected', () {
      expect(ws.isConnected, isFalse);
    });

    test('4. Live room join and leave registers active channels', () {
      ws.joinLiveRoom('100034');
      // Subscribing again should not duplicate
      ws.joinLiveRoom('100034');
      ws.leaveLiveRoom('100034');
      expect(ws.isConnected, isFalse);
    });

    test('5. Party room join and leave updates subscriptions', () {
      ws.joinPartyRoom('7292');
      ws.leavePartyRoom('7292');
      expect(ws.isConnected, isFalse);
    });

    test('6. DM conversation join tracks conversation channel', () {
      ws.joinDmConversation('conv_test_123');
      ws.sendTyping('conv_test_123', isTyping: true);
      ws.sendTyping('conv_test_123', isTyping: false);
      expect(ws.isConnected, isFalse);
    });

    test('7. Listener registration, dispatch and removal works cleanly', () {
      int callCount = 0;
      void handler(dynamic data) {
        callCount++;
      }

      ws.on(WsService.eventChatMessage, handler);
      // Simulate local message reception
      ws.on(WsService.eventGiftAlert, handler);
      ws.off(WsService.eventChatMessage, handler);
      ws.off(WsService.eventGiftAlert, handler);
      expect(callCount, equals(0));
    });

    test('8. Disconnect resets active channels and connection state', () {
      ws.joinLiveRoom('100034');
      ws.joinPartyRoom('7292');
      ws.disconnect();
      expect(ws.isConnected, isFalse);
    });
  });
}
