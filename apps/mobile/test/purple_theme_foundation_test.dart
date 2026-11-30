import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/theme/popo_theme.dart';

void main() {
  group('Popo Live — Purple Theme Foundation Verification', () {
    test('1. Verify all 12 locked purple tokens have exact hex values', () {
      expect(PopoTheme.bgPage.value, equals(0xFFF4F0FA));
      expect(PopoTheme.bgSurface.value, equals(0xFFFFFFFF));
      expect(PopoTheme.primary.value, equals(0xFF7B2BFF));
      expect(PopoTheme.primaryDeep.value, equals(0xFF5B1FD6));
      expect(PopoTheme.textPrimary.value, equals(0xFF1A1228));
      expect(PopoTheme.textSecondary.value, equals(0xFF6B6280));
      expect(PopoTheme.liveBadge.value, equals(0xFFFF2D55));
      expect(PopoTheme.dangerBadge.value, equals(0xFFFF3B30));
      expect(PopoTheme.searchFill.value, equals(0xFFEEEDF5));
      expect(PopoTheme.divider.value, equals(0xFFE6E0F0));
    });

    test('2. Verify gradient definitions', () {
      // CTA Gradient
      expect(PopoTheme.ctaGradient.colors[0].value, equals(0xFF9B4DFF));
      expect(PopoTheme.ctaGradient.colors[1].value, equals(0xFF6A1BFF));
      expect(PopoTheme.primaryGradient.colors[0].value, equals(0xFF9B4DFF));
      expect(PopoTheme.primaryGradient.colors[1].value, equals(0xFF6A1BFF));

      // Banner Gradient
      expect(PopoTheme.bannerGradient.colors[0].value, equals(0xFFB56CFF));
      expect(PopoTheme.bannerGradient.colors[1].value, equals(0xFF7B2BFF));
      expect(PopoTheme.bannerGradient.colors[2].value, equals(0xFFFF5CA8));
    });

    test('3. Verify ThemeData configuration', () {
      final theme = PopoTheme.purpleTheme;

      expect(theme.scaffoldBackgroundColor.value, equals(0xFFF4F0FA));
      expect(theme.primaryColor.value, equals(0xFF7B2BFF));
      expect(theme.colorScheme.primary.value, equals(0xFF7B2BFF));
      expect(theme.colorScheme.surface.value, equals(0xFFFFFFFF));
      expect(theme.colorScheme.error.value, equals(0xFFFF3B30));
      expect(theme.colorScheme.onSurface.value, equals(0xFF1A1228));

      // Bottom Navigation Theme
      expect(theme.bottomNavigationBarTheme.backgroundColor?.value, equals(0xFFFFFFFF));
      expect(theme.bottomNavigationBarTheme.selectedItemColor?.value, equals(0xFF7B2BFF));
      expect(theme.bottomNavigationBarTheme.unselectedItemColor?.value, equals(0xFF6B6280));

      // Card & Divider Theme
      expect(theme.cardTheme.color?.value, equals(0xFFFFFFFF));
      expect(theme.dividerTheme.color?.value, equals(0xFFE6E0F0));

      // Aliases
      expect(PopoTheme.theme, equals(theme));
      expect(PopoTheme.lightTheme, equals(theme));
      expect(PopoTheme.darkTheme, equals(theme));
    });

    testWidgets('4. Render blank scaffold and verify lavender background and violet primary',
        (WidgetTester tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            appBar: AppBar(
              title: const Text('Popo Live Purple Blank Scaffold'),
              actions: [
                IconButton(
                  icon: const Icon(Icons.notifications),
                  onPressed: () {},
                ),
              ],
            ),
            body: Center(
              child: ElevatedButton(
                onPressed: () {},
                child: const Text('Explore'),
              ),
            ),
          ),
        ),
      );

      // Verify widget tree rendered
      expect(find.text('Popo Live Purple Blank Scaffold'), findsOneWidget);
      expect(find.text('Explore'), findsOneWidget);

      // Verify Scaffold background is bgPage
      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      final context = tester.element(find.byType(Scaffold));
      final theme = Theme.of(context);

      expect(theme.scaffoldBackgroundColor, equals(const Color(0xFFF4F0FA)));
      expect(theme.primaryColor, equals(const Color(0xFF7B2BFF)));

      // Verify AppBar background
      final appBar = tester.widget<AppBar>(find.byType(AppBar));
      expect(appBar.backgroundColor ?? theme.appBarTheme.backgroundColor,
          equals(const Color(0xFFFFFFFF)));
    });
  });
}
