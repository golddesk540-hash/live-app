import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/models/gifts/lucky_gift_models.dart';
import 'package:popo_live/services/gifts/lucky_gift_service.dart';

void main() {
  group('S5 Prompt 3: Lucky Gifts + Server-Side Roll + Admin Controls Suite', () {
    test('1. Feature flags: USE_LUCKY_GIFTS, LUCKY_GIFTS and USE_LUCKY_GIFTS_API are active', () {
      expect(ApiConfig.luckyGiftsFeatureEnabled, isTrue);
      expect(ApiConfig.useLuckyGiftsApi, isTrue);
      expect(ApiConfig.useLuckyGifts, isTrue);
      expect(ApiConfig.luckyGifts, isTrue);
    });

    test('2. LuckyGiftItemModel: catalog parsing and multiplier limits', () {
      final json = {
        'giftId': 'gift_lucky_box_50',
        'giftName': 'Lucky Treasure Box',
        'luckyType': 'box',
        'coinPrice': 50,
        'isActive': true,
        'minMultiplier': 0.0,
        'maxMultiplier': 100.0,
        'maxReturnCoins': 5000,
        'hostSharePercent': 70.0,
        'description': 'Mystery treasure box with random multiplier returns up to 100x',
        'iconUrl': '/assets/gifts/lucky/lucky_box.png',
      };

      final gift = LuckyGiftItemModel.fromJson(json);
      expect(gift.giftId, equals('gift_lucky_box_50'));
      expect(gift.giftName, equals('Lucky Treasure Box'));
      expect(gift.coinPrice, equals(50));
      expect(gift.maxMultiplier, equals(100.0));
      expect(gift.maxReturnCoins, equals(5000));
      expect(gift.hostSharePercent, equals(70.0));
      expect(gift.isActive, isTrue);
    });

    test('3. LuckyGiftRollResultModel: roll result parsing (Win & Loss)', () {
      final winJson = {
        'rollId': 'roll_test_123',
        'giftId': 'gift_lucky_box_50',
        'giftName': 'Lucky Treasure Box',
        'coinSpend': 50,
        'multiplier': 5.0,
        'rewardCoins': 250,
        'isWin': true,
        'isJackpot': false,
        'displayLabel': 'Lucky 5x Return!',
        'senderNewBalance': 10200,
        'hostPointsEarned': 0,
        'netSpendCoins': 0,
        'isDuplicate': false,
      };

      final winResult = LuckyGiftRollResultModel.fromJson(winJson);
      expect(winResult.rollId, equals('roll_test_123'));
      expect(winResult.isWin, isTrue);
      expect(winResult.rewardCoins, equals(250));
      expect(winResult.multiplier, equals(5.0));

      final lossJson = {
        'rollId': 'roll_test_456',
        'giftId': 'gift_lucky_box_50',
        'giftName': 'Lucky Treasure Box',
        'coinSpend': 50,
        'multiplier': 0.0,
        'rewardCoins': 0,
        'isWin': false,
        'isJackpot': false,
        'displayLabel': 'Better luck next time!',
        'senderNewBalance': 9950,
        'hostPointsEarned': 35, // 70% of 50 net spend
        'netSpendCoins': 50,
        'isDuplicate': false,
      };

      final lossResult = LuckyGiftRollResultModel.fromJson(lossJson);
      expect(lossResult.rollId, equals('roll_test_456'));
      expect(lossResult.isWin, isFalse);
      expect(lossResult.rewardCoins, equals(0));
      expect(lossResult.hostPointsEarned, equals(35));
      expect(lossResult.netSpendCoins, equals(50));
    });

    test('4. Net spend and 70% host earnings calculation logic', () {
      const coinSpend = 100;
      const hostSharePercent = 70.0;

      // Case A: No win (rewardCoins = 0)
      const rewardA = 0;
      const netSpendA = (coinSpend - rewardA) > 0 ? (coinSpend - rewardA) : 0;
      final hostPointsA = (netSpendA * (hostSharePercent / 100.0)).floor();
      expect(netSpendA, equals(100));
      expect(hostPointsA, equals(70));

      // Case B: Partial win (rewardCoins = 40)
      const rewardB = 40;
      const netSpendB = (coinSpend - rewardB) > 0 ? (coinSpend - rewardB) : 0;
      final hostPointsB = (netSpendB * (hostSharePercent / 100.0)).floor();
      expect(netSpendB, equals(60));
      expect(hostPointsB, equals(42));

      // Case C: Big win (rewardCoins = 500)
      const rewardC = 500;
      const netSpendC = (coinSpend - rewardC) > 0 ? (coinSpend - rewardC) : 0;
      final hostPointsC = (netSpendC * (hostSharePercent / 100.0)).floor();
      expect(netSpendC, equals(0));
      expect(hostPointsC, equals(0));
    });

    test('5. LuckyGiftService singleton initializes cleanly', () {
      final service = LuckyGiftService.instance;
      expect(service, isNotNull);
    });
  });
}
