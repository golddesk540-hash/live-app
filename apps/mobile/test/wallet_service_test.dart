import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/models/wallet/wallet_models.dart';
import 'package:popo_live/services/wallet/wallet_service.dart';
import 'package:popo_live/api/api_config.dart';

void main() {
  group('WalletService & Economy Models Tests (Phase S3 Prompt 1)', () {
    test('1. ECONOMY feature flag defaults to enabled in ApiConfig', () {
      expect(ApiConfig.useEconomyApi, isTrue);
    });

    test('2. WalletBalanceInfo parses real PostgreSQL JSON balance payload', () {
      final jsonPayload = {
        'success': true,
        'userId': 'f334ad5c-113c-44b6-8a56-77862743d864',
        'walletId': 'wal_staging_001',
        'coins': 5100,
        'points': 1200,
        'diamondPoints': 1200,
        'totalSpentCoins': 200,
        'totalReceivedPoints': 840,
        'isFrozen': false,
        'hostSharePercentage': 70.0,
        'updatedAt': '2026-11-26T09:30:00.000Z',
      };

      final info = WalletBalanceInfo.fromJson(jsonPayload);
      expect(info.userId, equals('f334ad5c-113c-44b6-8a56-77862743d864'));
      expect(info.coins, equals(5100));
      expect(info.points, equals(1200));
      expect(info.isFrozen, isFalse);
      expect(info.hostSharePercentage, equals(70.0));
    });

    test('3. CoinPackage parses real PostgreSQL package catalog item', () {
      final pkgJson = {
        'packageId': 'pkg_100',
        'packageName': 'Starter Pack',
        'baseCoins': 100,
        'bonusCoins': 0,
        'totalCoins': 100,
        'priceAmount': 0.99,
        'currency': 'USD',
        'iconUrl': '/assets/gifts/07_06_top_up.png',
        'isPopular': false,
        'isActive': true,
      };

      final pkg = CoinPackage.fromJson(pkgJson);
      expect(pkg.packageId, equals('pkg_100'));
      expect(pkg.packageName, equals('Starter Pack'));
      expect(pkg.totalCoins, equals(100));
      expect(pkg.priceAmount, equals(0.99));
    });

    test('4. WalletTransactionRecord parses credit top-up record correctly', () {
      final txJson = {
        'id': 'tx_001',
        'transactionId': 'TXN_COIN_100',
        'userId': 'f334ad5c-113c-44b6-8a56-77862743d864',
        'direction': 'credit',
        'coinAmount': 100,
        'previousBalance': 5000,
        'newBalance': 5100,
        'status': 'completed',
        'transactionType': 'topup',
        'createdAt': '2026-11-26T09:30:00.000Z',
      };

      final tx = WalletTransactionRecord.fromJson(txJson);
      expect(tx.id, equals('tx_001'));
      expect(tx.coinAmount, equals(100));
      expect(tx.direction, equals('credit'));
      expect(tx.status, equals('completed'));
    });

    test('5. WalletTransactionRecord parses debit gift send record correctly', () {
      final txJson = {
        'id': 'tx_gift_001',
        'transactionId': 'TXN_COIN_GIFT_001',
        'userId': 'f334ad5c-113c-44b6-8a56-77862743d864',
        'direction': 'debit',
        'coinAmount': 100,
        'previousBalance': 2000,
        'newBalance': 1900,
        'status': 'completed',
        'transactionType': 'gift_sent',
        'description': 'Sent Teddy (100 coins) to host',
        'createdAt': '2026-11-26T18:00:00.000Z',
      };

      final tx = WalletTransactionRecord.fromJson(txJson);
      expect(tx.id, equals('tx_gift_001'));
      expect(tx.coinAmount, equals(100));
      expect(tx.direction, equals('debit'));
      expect(tx.isDebit, isTrue);
      expect(tx.isCredit, isFalse);
      expect(tx.status, equals('completed'));
    });

    test('6. PointsTransactionRecord parses 70% host points earning record correctly', () {
      final ptsJson = {
        'id': 'pts_001',
        'transactionId': 'TXN_PTS_001',
        'transactionType': 'gift_earned',
        'direction': 'credit',
        'pointsAmount': 70,
        'sourceGiftCoins': 100,
        'sharePercentageApplied': 70.0,
        'giftSource': 'Teddy',
        'senderName': 'Auditor_8028',
        'previousBalance': 0,
        'newBalance': 70,
        'status': 'completed',
        'description': '70% host share earned from Teddy (100 coins)',
        'createdAt': '2026-11-26T18:00:00.000Z',
      };

      final pts = PointsTransactionRecord.fromJson(ptsJson);
      expect(pts.id, equals('pts_001'));
      expect(pts.pointsAmount, equals(70));
      expect(pts.sourceGiftCoins, equals(100));
      expect(pts.sharePercentageApplied, equals(70.0));
      expect(pts.isCredit, isTrue);
      expect(pts.giftSource, equals('Teddy'));
    });

    test('7. WalletService instance initializes with base URL', () {
      final service = WalletService(baseUrl: 'http://127.0.0.1:3000');
      expect(service.baseUrl, equals('http://127.0.0.1:3000'));
    });
  });
}
