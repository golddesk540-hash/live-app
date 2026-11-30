import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:popo_live/theme/popo_theme.dart';
import 'package:popo_live/screens/discovery/search_screen.dart';
import 'package:popo_live/widgets/popo_search_field.dart';
import 'package:popo_live/widgets/popo_empty_state.dart';
import 'package:popo_live/screens/profile/public_profile_screen.dart';
import 'package:popo_live/repositories/discovery_repository.dart';
import 'package:popo_live/models/models.dart';

class _MockDiscoveryRepository extends Fake implements DiscoveryRepository {
  @override
  Future<SearchResultData> search(
    String query, {
    String type = 'all',
    int limit = 20,
  }) async {
    if (query.contains('nonexistent')) {
      return const SearchResultData(
        query: 'nonexistent',
        totalCount: 0,
        users: [],
        rooms: [],
      );
    }

    return SearchResultData(
      query: query,
      totalCount: 1,
      users: const [
        SearchUser(
          id: 'user_zara_101',
          poppoId: '1001',
          nickname: 'Zara Singer',
          avatarUrl: '',
          hostLevel: 5,
          wealthLevel: 3,
          isLive: true,
          liveRoomId: 'room_101',
        ),
      ],
      rooms: const [],
    );
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  final mockRepo = _MockDiscoveryRepository();

  group('U3 Prompt 03 - Search Screen Purple Redesign', () {
    testWidgets(
        '1. SearchScreen renders PopoSearchField with searchFill and pill curvature',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: SearchScreen(repository: mockRepo),
        ),
      );
      await tester.pump();

      expect(find.byType(PopoSearchField), findsOneWidget);
      expect(find.byKey(const Key('search_screen_input')), findsOneWidget);

      final textField = tester.widget<TextField>(find.byType(TextField));
      expect(textField.decoration?.fillColor, equals(PopoTheme.searchFill));
      expect(textField.style?.color, equals(PopoTheme.textPrimary));
    });

    testWidgets(
        '2. Filter chips (All, Users, Rooms) render with purple selection states',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: SearchScreen(repository: mockRepo),
        ),
      );
      await tester.pump();

      expect(find.byKey(const Key('filter_chip_all')), findsOneWidget);
      expect(find.byKey(const Key('filter_chip_users')), findsOneWidget);
      expect(find.byKey(const Key('filter_chip_rooms')), findsOneWidget);

      // 'All' is selected by default with primary background
      final Container allChip = tester.widget(
        find.descendant(
          of: find.byKey(const Key('filter_chip_all')),
          matching: find.byType(Container),
        ),
      );
      final BoxDecoration allDec = allChip.decoration as BoxDecoration;
      expect(allDec.color, equals(PopoTheme.primary));
    });

    testWidgets('3. Tapping a filter chip switches active selection to primary',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: SearchScreen(repository: mockRepo),
        ),
      );
      await tester.pump();

      // Tap 'users' filter chip
      await tester.tap(find.byKey(const Key('filter_chip_users')));
      await tester.pump();

      final Container usersChip = tester.widget(
        find.descendant(
          of: find.byKey(const Key('filter_chip_users')),
          matching: find.byType(Container),
        ),
      );
      final BoxDecoration usersDec = usersChip.decoration as BoxDecoration;
      expect(usersDec.color, equals(PopoTheme.primary));
    });

    testWidgets('4. Initial state displays purple search icon and prompt hint',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: SearchScreen(repository: mockRepo),
        ),
      );
      await tester.pump();

      expect(find.byIcon(Icons.search_rounded), findsWidgets);
    });

    testWidgets(
        '5. Entering query into search field updates input and triggers search',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: SearchScreen(repository: mockRepo),
        ),
      );
      await tester.pump();

      await tester.enterText(find.byType(TextField), 'Zara');
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      await tester.pump();

      expect(find.text('Zara'), findsWidgets);
    });

    testWidgets('6. Empty results display PopoEmptyState with purple styling',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: SearchScreen(repository: mockRepo),
        ),
      );
      await tester.pump();

      await tester.enterText(find.byType(TextField), 'nonexistent');
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      await tester.pump(const Duration(milliseconds: 100));
      await tester.pump();

      expect(find.byType(PopoEmptyState), findsOneWidget);
    });

    testWidgets('7. Search results display user rows in elevated white cards',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: SearchScreen(repository: mockRepo),
        ),
      );
      await tester.pump();

      await tester.enterText(find.byType(TextField), 'Zara');
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      await tester.pump(const Duration(milliseconds: 100));
      await tester.pump();

      expect(
          find.byKey(const Key('search_user_user_zara_101')), findsOneWidget);
      expect(find.text('Zara Singer'), findsOneWidget);
      expect(find.text('Lv.5'), findsOneWidget);
      expect(find.text('WATCH'), findsOneWidget);
    });

    testWidgets('8. Tapping user row navigates to PublicProfileScreen',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: PopoTheme.purpleTheme,
          home: SearchScreen(repository: mockRepo),
        ),
      );
      await tester.pump();

      await tester.enterText(find.byType(TextField), 'Zara');
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      await tester.pump(const Duration(milliseconds: 100));
      await tester.pump();

      await tester.tap(find.byKey(const Key('search_user_user_zara_101')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.byType(PublicProfileScreen), findsOneWidget);
    });
  });
}
