import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/token_storage.dart';
import 'package:popo_live/screens/discovery/near_discovery_screen.dart';
import 'package:popo_live/services/location/location_consent_service.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    TokenStorage.useInMemoryOnly = true;
    LocationConsentService.instance.resetTesting();
  });

  group('Phase F1 Prompt 3 - Near Discovery Screen Tests', () {
    testWidgets('1. Shows consent/permission required state when consent is disabled', (tester) async {
      LocationConsentService.instance.configureForTesting(
        consentEnabled: false,
        status: NearLocationPermissionStatus.denied,
      );

      await tester.pumpWidget(
        const MaterialApp(
          home: NearDiscoveryScreen(),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('Near'), findsOneWidget);
      expect(find.text('Enable Near Discovery'), findsOneWidget);
      expect(find.text('Turn On Near Discovery'), findsOneWidget);
    });

    testWidgets('2. Shows permission denied state with Allow Location Access button', (tester) async {
      LocationConsentService.instance.configureForTesting(
        consentEnabled: true,
        status: NearLocationPermissionStatus.denied,
      );

      await tester.pumpWidget(
        const MaterialApp(
          home: NearDiscoveryScreen(),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('Location Access Required'), findsOneWidget);
      expect(find.text('Allow Location Access'), findsOneWidget);
    });

    testWidgets('3. Permanently denied permission displays Open Device Settings', (tester) async {
      LocationConsentService.instance.configureForTesting(
        consentEnabled: true,
        status: NearLocationPermissionStatus.permanentlyDenied,
      );

      await tester.pumpWidget(
        const MaterialApp(
          home: NearDiscoveryScreen(),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('Location Access Required'), findsOneWidget);
      expect(find.text('Open Device Settings'), findsOneWidget);
    });

    testWidgets('4. View mode toggle switches between List and Radar View', (tester) async {
      LocationConsentService.instance.configureForTesting(
        consentEnabled: true,
        status: NearLocationPermissionStatus.granted,
      );

      await tester.pumpWidget(
        const MaterialApp(
          home: NearDiscoveryScreen(),
        ),
      );
      await tester.pumpAndSettle();

      // Look for radar mode toggle button in AppBar
      final radarToggle = find.byTooltip('Radar Map View');
      expect(radarToggle, findsOneWidget);

      await tester.tap(radarToggle);
      await tester.pumpAndSettle();

      // Now tooltip should change to 'List View'
      expect(find.byTooltip('List View'), findsOneWidget);
    });
  });
}
