import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/token_storage.dart';
import 'package:popo_live/services/location/location_consent_service.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    TokenStorage.useInMemoryOnly = true;
    LocationConsentService.instance.resetTesting();
  });

  group('Phase F1 LocationConsentService Tests', () {
    test('1. Initial state has consent false and not determined permission', () async {
      final service = LocationConsentService.instance;
      expect(service.isConsentEnabled, isFalse);
      expect(service.currentCoarseGeohash, isNull);
    });

    testWidgets('2. First-time permission request shows rationale dialog', (tester) async {
      final service = LocationConsentService.instance;
      service.configureForTesting(
        status: NearLocationPermissionStatus.granted,
        gpsEnabled: true,
      );

      bool? granted;
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Builder(
              builder: (context) => ElevatedButton(
                onPressed: () async {
                  granted = await service.requestLocationPermission(context);
                },
                child: const Text('Open Near'),
              ),
            ),
          ),
        ),
      );

      // Tap to trigger permission request
      await tester.tap(find.text('Open Near'));
      await tester.pumpAndSettle();

      // Verify Popo Live Pre-Prompt Rationale Dialog is visible
      expect(find.text('Near Streamers'), findsOneWidget);
      expect(find.textContaining('Kigio Live uses your approximate location'), findsOneWidget);
      expect(find.text('Continue'), findsOneWidget);
      expect(find.text('Not Now'), findsOneWidget);

      // Tap Continue
      await tester.tap(find.text('Continue'));
      await tester.pumpAndSettle();

      expect(granted, isTrue);
      expect(service.permissionStatus, NearLocationPermissionStatus.granted);
    });

    testWidgets('3. User cancels pre-prompt rationale dialog (denied)', (tester) async {
      final service = LocationConsentService.instance;
      service.configureForTesting(
        status: NearLocationPermissionStatus.granted,
        gpsEnabled: true,
      );

      bool? granted;
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Builder(
              builder: (context) => ElevatedButton(
                onPressed: () async {
                  granted = await service.requestLocationPermission(context);
                },
                child: const Text('Open Near'),
              ),
            ),
          ),
        ),
      );

      await tester.tap(find.text('Open Near'));
      await tester.pumpAndSettle();

      // Tap Not Now
      await tester.tap(find.text('Not Now'));
      await tester.pumpAndSettle();

      expect(granted, isFalse);
      expect(service.permissionStatus, NearLocationPermissionStatus.denied);
    });

    testWidgets('4. Permanently denied permission prompts for app settings redirect', (tester) async {
      final service = LocationConsentService.instance;
      service.configureForTesting(
        status: NearLocationPermissionStatus.permanentlyDenied,
        gpsEnabled: true,
      );

      bool? granted;
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Builder(
              builder: (context) => ElevatedButton(
                onPressed: () async {
                  granted = await service.requestLocationPermission(context);
                },
                child: const Text('Open Near'),
              ),
            ),
          ),
        ),
      );

      await tester.tap(find.text('Open Near'));
      await tester.pumpAndSettle();

      // Tap Continue on rationale
      await tester.tap(find.text('Continue'));
      await tester.pumpAndSettle();

      // Check that Permanently Denied dialog with "Open Settings" appears
      expect(find.text('Location Permission Needed'), findsOneWidget);
      expect(find.text('Open Settings'), findsOneWidget);

      // Dismiss dialog
      await tester.tap(find.text('Cancel'));
      await tester.pumpAndSettle();

      expect(granted, isFalse);
    });

    testWidgets('5. GPS service disabled shows informative alert', (tester) async {
      final service = LocationConsentService.instance;
      service.configureForTesting(
        status: NearLocationPermissionStatus.granted,
        gpsEnabled: false, // GPS turned off
      );

      bool? granted;
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Builder(
              builder: (context) => ElevatedButton(
                onPressed: () async {
                  granted = await service.requestLocationPermission(context);
                },
                child: const Text('Open Near'),
              ),
            ),
          ),
        ),
      );

      await tester.tap(find.text('Open Near'));
      await tester.pumpAndSettle();

      // Tap Continue on rationale
      await tester.tap(find.text('Continue'));
      await tester.pumpAndSettle();

      // Verify GPS disabled dialog
      expect(find.text('Location Services Disabled'), findsOneWidget);

      // Dismiss dialog
      await tester.tap(find.text('OK'));
      await tester.pumpAndSettle();

      expect(granted, isFalse);
      expect(service.permissionStatus, NearLocationPermissionStatus.serviceDisabled);
    });

    test('6. Consent state persistence and revocation logic', () async {
      final service = LocationConsentService.instance;
      
      // Store consent = true
      await TokenStorage.saveLocationConsent(true);
      expect(await TokenStorage.getLocationConsent(), isTrue);

      // Re-initialize from storage
      await service.initialize();
      expect(service.isConsentEnabled, isTrue);

      // Revoke consent
      await TokenStorage.saveLocationConsent(false);
      expect(await TokenStorage.getLocationConsent(), isFalse);
    });

    test('7. Foreground presence update fails if consent is not granted', () async {
      final service = LocationConsentService.instance;
      service.configureForTesting(consentEnabled: false);

      final result = await service.updateForegroundPresence(
        latitude: 31.5204,
        longitude: 74.3587,
        city: 'Lahore',
      );

      expect(result.success, isFalse);
      expect(result.errorMessage, contains('consent'));
    });
  });
}
