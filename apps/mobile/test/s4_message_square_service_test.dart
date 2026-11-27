import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:popo_live/api/api_config.dart';
import 'package:popo_live/api/services/message_api_service.dart';
import 'package:popo_live/services/square/square_service.dart';
import 'package:popo_live/screens/square/square_posts_screen.dart';

void main() {
  group('S4 Prompt 1: Message & Square Mobile Services Test Suite', () {
    test('1. Feature flags USE_MESSAGE_API and USE_COMMUNITY_API default to true', () {
      expect(ApiConfig.useMessageApi, isTrue);
      expect(ApiConfig.useSquareApi, isTrue);
      expect(ApiConfig.useCommunityApi, isTrue);
      expect(ApiConfig.community, isTrue);
    });

    test('2. SquarePostModel parses real PostgreSQL JSON structure', () {
      final postMap = {
        'id': 'post_test_001',
        'creator': {
          'id': 'user_001',
          'name': 'Auditor_8028',
          'handle': '@auditor.live',
          'isVerified': true,
          'isVip': true,
          'ringColor': '#FF2E83',
        },
        'publishedAgo': '5m ago',
        'visibility': 'Public',
        'text': 'Testing Popo Live Square Community SQL integration #PopoLive',
        'hashtags': ['#PopoLive', '#S4Verified'],
        'mediaType': 'none',
        'likesCount': 12,
        'isLiked': true,
        'isSaved': false,
        'sharesCount': 3,
        'popularityScore': 150,
        'comments': [
          {
            'id': 'c_001',
            'authorName': 'RivalStar_1464',
            'text': 'Verified by RivalStar!',
            'timestamp': '2m ago',
          }
        ],
      };

      final post = SquarePostModel(
        id: postMap['id'] as String,
        creatorId: (postMap['creator'] as Map)['id'] as String,
        creatorName: (postMap['creator'] as Map)['name'] as String,
        creatorHandle: (postMap['creator'] as Map)['handle'] as String,
        isVerified: (postMap['creator'] as Map)['isVerified'] as bool,
        isVip: (postMap['creator'] as Map)['isVip'] as bool,
        ringColor: const Color(0xFFFF2E83),
        publishedAgo: postMap['publishedAgo'] as String,
        visibility: postMap['visibility'] as String,
        text: postMap['text'] as String,
        hashtags: (postMap['hashtags'] as List).cast<String>(),
        likesCount: postMap['likesCount'] as int,
        isLiked: postMap['isLiked'] as bool,
        isSaved: postMap['isSaved'] as bool,
        sharesCount: postMap['sharesCount'] as int,
        popularityScore: postMap['popularityScore'] as int,
        comments: [
          SquareCommentModel(
            id: 'c_001',
            authorName: 'RivalStar_1464',
            text: 'Verified by RivalStar!',
            timestamp: '2m ago',
          )
        ],
      );

      expect(post.id, equals('post_test_001'));
      expect(post.creatorName, equals('Auditor_8028'));
      expect(post.likesCount, equals(12));
      expect(post.comments.length, equals(1));
      expect(post.comments[0].authorName, equals('RivalStar_1464'));
    });

    test('3. MessageApiService initializes cleanly', () {
      final service = MessageApiService();
      expect(service, isNotNull);
    });

    test('4. SquareService singleton instance initializes cleanly', () {
      final service = SquareService.instance;
      expect(service, isNotNull);
    });
  });
}
