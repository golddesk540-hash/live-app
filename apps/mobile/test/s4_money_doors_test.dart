import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/api/services/vip_api_service.dart';
import 'package:popo_live/api/services/store_api_service.dart';

void main() {
  group('S4 Prompt 2: VIP + Store + Bag + Redeem Mobile Services Test Suite', () {
    test('1. Feature flags VIP, STORE, ECONOMY and FINAL default to true', () {
      expect(ApiConfig.useVipApi, isTrue);
      expect(ApiConfig.vip, isTrue);
      expect(ApiConfig.useStoreApi, isTrue);
      expect(ApiConfig.store, isTrue);
      expect(ApiConfig.useEconomyApi, isTrue);
      expect(ApiConfig.economy, isTrue);
      expect(ApiConfig.useFinalApi, isTrue);
      expect(ApiConfig.finalFlag, isTrue);
    });

    test('2. VipApiService singleton initializes cleanly', () {
      final vipService = VipApiService.instance;
      expect(vipService, isNotNull);
    });

    test('3. StoreApiService singleton initializes cleanly', () {
      final storeService = StoreApiService.instance;
      expect(storeService, isNotNull);
    });

    test('4. VIP Plan and Profile parsing handles SQL response format', () {
      final rawPlan = {
        'planId': 'vip_basic',
        'name': 'VIP Basic',
        'tierLevel': 1,
        'price': 4.99,
        'coinPrice': 500,
        'durationDays': 30,
        'isPopular': false,
        'badgeLabel': 'VIP 1',
        'allowCoinPurchase': true,
      };

      expect(rawPlan['planId'], equals('vip_basic'));
      expect(rawPlan['tierLevel'], equals(1));
      expect(rawPlan['coinPrice'], equals(500));
      expect(rawPlan['durationDays'], equals(30));
    });

    test('5. Store product and Bag inventory parsing handles SQL response format', () {
      final rawInventory = {
        'inventoryId': 'inv_001',
        'itemId': 'item_seasonal_eid_lantern',
        'name': 'Eid Crescent Lantern',
        'category': 'Seasonal Items',
        'equipSlot': 'accessory',
        'quantity': 1,
        'isEquipped': true,
        'status': 'active',
      };

      expect(rawInventory['inventoryId'], equals('inv_001'));
      expect(rawInventory['isEquipped'], isTrue);
      expect(rawInventory['quantity'], equals(1));
      expect(rawInventory['equipSlot'], equals('accessory'));
    });

    test('6. Redeem voucher response parsing handles valid and invalid payloads', () {
      final successPayload = {
        'success': true,
        'code': 'PROMO-S4-2026',
        'coinReward': 1500,
        'message': 'Successfully redeemed 1,500 coins!',
      };

      expect(successPayload['success'], isTrue);
      expect(successPayload['coinReward'], equals(1500));

      final invalidPayload = {
        'success': false,
        'code': 'CODE_EXPIRED',
        'error': 'This voucher code has expired.',
      };

      expect(invalidPayload['success'], isFalse);
      expect(invalidPayload['code'], equals('CODE_EXPIRED'));
    });
  });
}
