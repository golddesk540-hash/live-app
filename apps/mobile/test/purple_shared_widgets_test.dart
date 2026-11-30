import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/theme/popo_theme.dart';
import 'package:popo_live/widgets/widgets.dart';

void main() {
  group('Popo Live — Shared Widgets Purple Theme Verification', () {
    testWidgets('1. PopoPrimaryButton renders with purple ctaGradient', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            body: PopoPrimaryButton(
              text: 'Go Live',
              onPressed: () {},
            ),
          ),
        ),
      );

      expect(find.text('Go Live'), findsOneWidget);
      final container = tester.widget<Container>(find.byType(Container).first);
      final decoration = container.decoration as BoxDecoration;
      expect(decoration.gradient, equals(PopoTheme.ctaGradient));
    });

    testWidgets('2. PopoSecondaryButton renders with bgSurface and textPrimary', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            body: PopoSecondaryButton(
              text: 'Cancel',
              onPressed: () {},
            ),
          ),
        ),
      );

      expect(find.text('Cancel'), findsOneWidget);
      final textWidget = tester.widget<Text>(find.text('Cancel'));
      expect(textWidget.style?.color, equals(PopoTheme.textPrimary));
    });

    testWidgets('3. PopoCard renders with bgSurface and divider border', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const Scaffold(
            body: PopoCard(
              child: Text('Card Content'),
            ),
          ),
        ),
      );

      expect(find.text('Card Content'), findsOneWidget);
      final container = tester.widget<Container>(find.byType(Container).first);
      final decoration = container.decoration as BoxDecoration;
      expect(decoration.color, equals(PopoTheme.bgSurface));
      expect(decoration.border?.top.color, equals(PopoTheme.divider));
    });

    testWidgets('4. PopoSearchField renders with searchFill and textSecondary hint', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const Scaffold(
            body: PopoSearchField(hintText: 'Search hosts...'),
          ),
        ),
      );

      expect(find.byType(TextField), findsOneWidget);
      final textField = tester.widget<TextField>(find.byType(TextField));
      expect(textField.decoration?.fillColor, equals(PopoTheme.searchFill));
      expect(textField.decoration?.hintText, equals('Search hosts...'));
      expect(textField.decoration?.hintStyle?.color, equals(PopoTheme.textSecondary));
    });

    testWidgets('5. PopoChip renders with searchFill (unselected) and primary (selected)', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            body: Row(
              children: [
                PopoChip(label: 'Unselected', isSelected: false, onTap: () {}),
                PopoChip(label: 'Selected', isSelected: true, onTap: () {}),
              ],
            ),
          ),
        ),
      );

      expect(find.text('Unselected'), findsOneWidget);
      expect(find.text('Selected'), findsOneWidget);

      final selectedText = tester.widget<Text>(find.text('Selected'));
      expect(selectedText.style?.color, equals(PopoTheme.primary));

      final unselectedText = tester.widget<Text>(find.text('Unselected'));
      expect(unselectedText.style?.color, equals(PopoTheme.textSecondary));
    });

    testWidgets('6. PopoEmptyState renders with surface icon circle and textPrimary title', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const Scaffold(
            body: PopoEmptyState(
              icon: Icons.inbox_rounded,
              title: 'No Messages',
              message: 'Your inbox is empty',
            ),
          ),
        ),
      );

      expect(find.text('No Messages'), findsOneWidget);
      expect(find.text('Your inbox is empty'), findsOneWidget);
      final titleText = tester.widget<Text>(find.text('No Messages'));
      expect(titleText.style?.color, equals(PopoTheme.textPrimary));
    });

    testWidgets('7. PopoBottomNavigation renders with 5 items and dangerBadge for unread count', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: Scaffold(
            bottomNavigationBar: PopoBottomNavigation(
              currentIndex: 0,
              onTabSelected: (_) {},
              messageBadgeCount: 5,
            ),
          ),
        ),
      );

      expect(find.text('Live'), findsOneWidget);
      expect(find.text('Party'), findsOneWidget);
      expect(find.text('Square'), findsOneWidget);
      expect(find.text('Message'), findsOneWidget);
      expect(find.text('Me'), findsOneWidget);

      // Verify unread message badge count renders '5'
      expect(find.text('5'), findsOneWidget);
    });

    testWidgets('8. PopoAppBar renders with bgSurface and textPrimary title', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: const Scaffold(
            appBar: PopoAppBar(
              title: 'Discover Rooms',
            ),
          ),
        ),
      );

      expect(find.text('Discover Rooms'), findsOneWidget);
      final titleWidget = tester.widget<Text>(find.text('Discover Rooms'));
      expect(titleWidget.style?.color, equals(PopoTheme.textPrimary));
    });
  });
}
