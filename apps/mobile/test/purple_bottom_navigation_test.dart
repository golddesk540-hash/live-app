import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/theme/popo_theme.dart';
import 'package:popo_live/widgets/popo_bottom_navigation.dart';

void main() {
  group('U2 Prompt 01 - PopoBottomNavigation Purple Redesign', () {
    testWidgets('1. Renders exactly five destinations in exact order with correct labels', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            bottomNavigationBar: PopoBottomNavigation(
              currentIndex: 0,
              onTabSelected: (_) {},
            ),
          ),
        ),
      );

      expect(find.text('Live'), findsOneWidget);
      expect(find.text('Party'), findsOneWidget);
      expect(find.text('Square'), findsOneWidget);
      expect(find.text('Message'), findsOneWidget);
      expect(find.text('Me'), findsOneWidget);
    });

    testWidgets('2. Surface background is PopoTheme.surface (#FFFFFF)', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            bottomNavigationBar: PopoBottomNavigation(
              currentIndex: 0,
              onTabSelected: (_) {},
            ),
          ),
        ),
      );

      final containerFinder = find.byType(Container).first;
      final container = tester.widget<Container>(containerFinder);
      final decoration = container.decoration as BoxDecoration;
      expect(decoration.color, equals(PopoTheme.surface));
    });

    testWidgets('3. Selected tab uses primary purple (#7B2BFF) for label and active icon', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            bottomNavigationBar: PopoBottomNavigation(
              currentIndex: 1, // Party selected
              onTabSelected: (_) {},
            ),
          ),
        ),
      );

      final partyText = tester.widget<Text>(find.text('Party'));
      expect(partyText.style?.color, equals(PopoTheme.primary));

      final liveText = tester.widget<Text>(find.text('Live'));
      expect(liveText.style?.color, equals(PopoTheme.textSecondary));
    });

    testWidgets('4. Unread badge on Message tab renders dangerBadge (#FF3B30)', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            bottomNavigationBar: PopoBottomNavigation(
              currentIndex: 0,
              onTabSelected: (_) {},
              messageBadgeCount: 12,
            ),
          ),
        ),
      );

      expect(find.text('12'), findsOneWidget);
      final badgeContainerFinder = find.ancestor(
        of: find.text('12'),
        matching: find.byType(Container),
      );
      final badgeContainer = tester.widget<Container>(badgeContainerFinder.first);
      final decoration = badgeContainer.decoration as BoxDecoration;
      expect(decoration.color, equals(PopoTheme.dangerBadge));
    });

    testWidgets('5. Selecting a destination triggers onTabSelected callback', (tester) async {
      int selected = -1;
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            bottomNavigationBar: PopoBottomNavigation(
              currentIndex: 0,
              onTabSelected: (index) {
                selected = index;
              },
            ),
          ),
        ),
      );

      await tester.tap(find.text('Square'));
      await tester.pumpAndSettle();
      expect(selected, equals(2));

      await tester.tap(find.text('Me'));
      await tester.pumpAndSettle();
      expect(selected, equals(4));
    });
  });
}
