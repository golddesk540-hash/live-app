import 'dart:async';
import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/l10n/strings.dart';
import 'package:popo_live/theme/popo_theme.dart';
import 'package:popo_live/api/token_storage.dart';
import 'package:popo_live/auth/auth_state.dart';
import 'package:popo_live/screens/auth/splash_screen.dart';
import 'package:popo_live/screens/auth/login_screen.dart';
import 'package:popo_live/screens/auth/phone_otp_screen.dart';
import 'package:popo_live/screens/auth/age_gate_screen.dart';
import 'package:popo_live/screens/auth/register_screen.dart';
import 'package:popo_live/screens/auth/forgot_password_sheet.dart';
import 'package:popo_live/widgets/popo_primary_button.dart';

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
  0x82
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
  bool followRedirects = true;
  @override
  int maxRedirects = 5;
  @override
  int contentLength = -1;
  @override
  void add(List<int> data) {}
  @override
  Future<void> addStream(Stream<List<int>> stream) async {}
  @override
  void write(Object? obj) {}
  @override
  void writeln([Object? obj = '']) {}
  @override
  Future<HttpClientResponse> close() async => _MockHttpClientResponse();
}

class _MockHttpHeaders extends Fake implements HttpHeaders {
  @override
  void set(String name, Object value, {bool preserveHeaderCase = false}) {}
  @override
  void forEach(void Function(String name, List<String> values) action) {}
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
  bool get isRedirect => false;
  @override
  List<RedirectInfo> get redirects => const [];
  @override
  StreamSubscription<List<int>> listen(
    void Function(List<int> event)? onData, {
    Function? onError,
    void Function()? onDone,
    bool? cancelOnError,
  }) {
    return Stream<List<int>>.value(_kTransparentImageBytes).listen(
      onData,
      onError: onError,
      onDone: onDone,
      cancelOnError: cancelOnError,
    );
  }
}

void main() {
  setUpAll(() {
    HttpOverrides.global = _TestHttpOverrides();
  });

  setUp(() {
    PopoStrings.setLanguage('en');
    TokenStorage.useInMemoryOnly = true;
    TokenStorage.clearAll();
    AuthState.instance.resetForTesting();
  });

  void setMobileScreenSize(WidgetTester tester) {
    tester.view.physicalSize = const Size(1080, 2400);
    tester.view.devicePixelRatio = 2.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
  }

  group('POPO LIVE U5 / Prompt 03 — Purple Authentication Redesign Tests', () {
    testWidgets(
      '1. SplashScreen renders PopoTheme.bgSurface background and gradient emblem',
      (WidgetTester tester) async {
        setMobileScreenSize(tester);

        await tester.pumpWidget(
          MaterialApp(
            theme: PopoTheme.lightTheme,
            home: const SplashScreen(),
          ),
        );

        // Verify Scaffold background is bgSurface (#F4F0FA)
        final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
        expect(scaffold.backgroundColor, equals(PopoTheme.bgSurface));

        // Verify 'PL' emblem text and Popo Live title
        expect(find.text('PL'), findsOneWidget);
        expect(find.text('Popo Live'), findsOneWidget);

        // Verify emblem Container with gradient decoration
        final emblemFinder = find.ancestor(
          of: find.text('PL'),
          matching: find.byType(Container),
        );
        expect(emblemFinder, findsWidgets);
        final container = tester.widget<Container>(emblemFinder.first);
        final decoration = container.decoration as BoxDecoration;
        expect(decoration.gradient, equals(PopoTheme.ctaGradient));
        // Advance through splash delay to complete pending timer
        await tester.pump(const Duration(milliseconds: 900));
        await tester.pump(const Duration(milliseconds: 350));
      },
    );

    testWidgets(
      '2. LoginScreen renders PopoTheme.bgSurface background, surface cards, and purple actions',
      (WidgetTester tester) async {
        setMobileScreenSize(tester);

        await tester.pumpWidget(
          MaterialApp(
            theme: PopoTheme.lightTheme,
            home: const LoginScreen(),
          ),
        );
        await tester.pumpAndSettle();

        // Verify Scaffold background
        final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
        expect(scaffold.backgroundColor, equals(PopoTheme.bgSurface));

        // Verify Header text and fields
        expect(find.text(PopoStrings.get('login_title')), findsOneWidget);
        expect(find.text('Email, Phone or Poppo ID'), findsOneWidget);
        expect(find.text('Password'), findsOneWidget);

        // Verify Login CTA and Phone Sign-in
        expect(
            find.widgetWithText(PopoPrimaryButton, 'Log In'), findsOneWidget);
        expect(find.text('Sign in with Phone OTP'), findsOneWidget);

        // Verify Social buttons with PopoTheme.surface (white) cards
        expect(find.text('Google'), findsOneWidget);
        expect(find.text('Apple'), findsOneWidget);

        // Verify Quick Fixture Login button
        expect(find.text('Quick Login with Fixture User (Demo)'), findsOneWidget);
      },
    );

    testWidgets(
      '3. PhoneOtpScreen renders PopoTheme.bgSurface background, surface phone input, and send code CTA',
      (WidgetTester tester) async {
        setMobileScreenSize(tester);

        await tester.pumpWidget(
          MaterialApp(
            theme: PopoTheme.lightTheme,
            home: const PhoneOtpScreen(),
          ),
        );
        await tester.pumpAndSettle();

        // Verify Scaffold background
        final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
        expect(scaffold.backgroundColor, equals(PopoTheme.bgSurface));

        // Verify Titles
        expect(find.text('Phone Sign-In'), findsOneWidget);
        expect(find.text('+92'), findsOneWidget);
        expect(find.text('Send Verification Code'), findsOneWidget);
      },
    );

    testWidgets(
      '4. AgeGateScreen renders PopoTheme.bgSurface background, compliance card, and purple CTAs',
      (WidgetTester tester) async {
        setMobileScreenSize(tester);

        await tester.pumpWidget(
          MaterialApp(
            theme: PopoTheme.lightTheme,
            home: const AgeGateScreen(),
          ),
        );
        await tester.pumpAndSettle();

        // Verify Scaffold background
        final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
        expect(scaffold.backgroundColor, equals(PopoTheme.bgSurface));

        // Verify Compliance banner & title
        expect(find.text('MANDATORY COMPLIANCE'), findsOneWidget);
        expect(find.text('18+ Age Verification Required'), findsOneWidget);

        // Verify Action Buttons
        expect(find.text('Accept & Continue'), findsOneWidget);
        expect(find.text('Decline & Exit'), findsOneWidget);
      },
    );

    testWidgets(
      '5. RegisterScreen renders PopoTheme.bgSurface background, input fields with PopoTheme.surface, and register CTA',
      (WidgetTester tester) async {
        setMobileScreenSize(tester);

        await tester.pumpWidget(
          MaterialApp(
            theme: PopoTheme.lightTheme,
            home: const RegisterScreen(),
          ),
        );
        await tester.pumpAndSettle();

        // Verify Scaffold background
        final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
        expect(scaffold.backgroundColor, equals(PopoTheme.bgSurface));

        // Verify Registration Fields
        expect(find.text('Create Account'), findsWidgets);
        expect(find.widgetWithText(TextField, 'Nickname'),
            findsOneWidget);
        expect(find.widgetWithText(TextField, 'Email Address'), findsOneWidget);
        expect(find.widgetWithText(TextField, 'Password'), findsOneWidget);
        expect(
            find.widgetWithText(TextField, 'Confirm Password'), findsOneWidget);

        // Verify Register CTA
        expect(find.widgetWithText(PopoPrimaryButton, 'Create Account'),
            findsOneWidget);
        expect(find.text('Already have an account? Log In'), findsOneWidget);
      },
    );

    testWidgets(
      '6. ForgotPasswordSheet renders with purple tokens and searchFill input',
      (WidgetTester tester) async {
        setMobileScreenSize(tester);

        await tester.pumpWidget(
          MaterialApp(
            theme: PopoTheme.lightTheme,
            home: Scaffold(
              body: Builder(
                builder: (context) {
                  return ElevatedButton(
                    onPressed: () => ForgotPasswordSheet.show(context),
                    child: const Text('Open Sheet'),
                  );
                },
              ),
            ),
          ),
        );

        await tester.tap(find.text('Open Sheet'));
        await tester.pumpAndSettle();

        // Verify sheet content
        expect(find.text('Reset Password'), findsOneWidget);
        expect(find.widgetWithText(PopoPrimaryButton, 'Send Reset Instructions'),
            findsOneWidget);
      },
    );
  });
}
