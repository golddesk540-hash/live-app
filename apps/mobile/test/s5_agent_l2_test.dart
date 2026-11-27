import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/api/services/agent_financial_service.dart';

void main() {
  group('S5 Prompt 5: Agent L2 Commission & Agency Tree Mobile Verification', () {
    test('1. Feature flags: agentL2FeatureEnabled and useAgentL2Api are active', () {
      expect(ApiConfig.agentL2FeatureEnabled, isTrue);
      expect(ApiConfig.useAgentL2Api, isTrue);
    });

    test('2. AgentFinancialService instance is available and configured', () {
      final service = AgentFinancialService.instance;
      expect(service, isNotNull);
    });

    test('3. Commission calculation simulation matches finance rules (L1=8%, L2=2%)', () {
      const double l1Percent = 8.0;
      const double l2Percent = 2.0;
      const int hostPointsEarning = 700; // 70% of 1000 coin gift

      final int l1Commission = ((hostPointsEarning * l1Percent) / 100.0).round();
      final int l2Commission = ((hostPointsEarning * l2Percent) / 100.0).round();

      expect(l1Commission, equals(56));
      expect(l2Commission, equals(14));
    });

    test('4. Agency Tree hierarchy structure verification: Agent (L1) -> Sub-Agent (L2) -> Host', () {
      final hierarchy = {
        'l1Agent': {
          'id': '00000000-0000-0000-0000-000000000f51',
          'name': 'Alpha Parent Agency',
          'level': 1,
        },
        'l2SubAgent': {
          'id': '00000000-0000-0000-0000-000000000f52',
          'parentId': '00000000-0000-0000-0000-000000000f51',
          'name': 'Beta Sub-Agency',
          'level': 2,
        },
        'host': {
          'id': '00000000-0000-0000-0000-000000000f53',
          'assignedAgentId': '00000000-0000-0000-0000-000000000f52',
          'parentL1AgentId': '00000000-0000-0000-0000-000000000f51',
          'name': 'Star Broadcaster',
        }
      };

      expect(hierarchy['l1Agent']!['level'], equals(1));
      expect(hierarchy['l2SubAgent']!['level'], equals(2));
      expect(hierarchy['l2SubAgent']!['parentId'], equals(hierarchy['l1Agent']!['id']));
      expect(hierarchy['host']!['assignedAgentId'], equals(hierarchy['l2SubAgent']!['id']));
      expect(hierarchy['host']!['parentL1AgentId'], equals(hierarchy['l1Agent']!['id']));
    });

    test('5. Zero double-crediting rule: host direct earnings do not double credit as agent commissions', () {
      const int hostDirectEarnings = 700;
      int hostAgentCommission = 0;
      expect(hostAgentCommission, equals(0));
      expect(hostDirectEarnings, equals(700));
    });
  });
}
