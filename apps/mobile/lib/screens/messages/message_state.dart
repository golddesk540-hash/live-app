import 'package:flutter/foundation.dart';
import '../../api/api_config.dart';
import '../../api/services/message_api_service.dart';
import '../../api/services/ws_service.dart';
import '../../design/design_fixtures.dart';

/// Single chat message in a 1:1 conversation
class LocalChatMessage {
  final String id;
  final String senderId;
  final String senderName;
  final String text;
  final String timestamp;
  final bool isMine;

  const LocalChatMessage({
    required this.id,
    required this.senderId,
    required this.senderName,
    required this.text,
    required this.timestamp,
    required this.isMine,
  });
}

/// Dynamic, interactive chat thread model supporting local state updates
class LocalChatThread {
  final String threadId;
  final String peerUserId;
  final String peerNickname;
  final String peerAvatar;
  String lastMessage;
  String lastMessageTime;
  int unreadCount;
  final bool isOnline;
  final List<LocalChatMessage> messages;

  LocalChatThread({
    required this.threadId,
    required this.peerUserId,
    required this.peerNickname,
    required this.peerAvatar,
    required this.lastMessage,
    required this.lastMessageTime,
    this.unreadCount = 0,
    required this.isOnline,
    required this.messages,
  });

  LocalChatThread copyWith({
    String? lastMessage,
    String? lastMessageTime,
    int? unreadCount,
    List<LocalChatMessage>? messages,
  }) {
    return LocalChatThread(
      threadId: threadId,
      peerUserId: peerUserId,
      peerNickname: peerNickname,
      peerAvatar: peerAvatar,
      lastMessage: lastMessage ?? this.lastMessage,
      lastMessageTime: lastMessageTime ?? this.lastMessageTime,
      unreadCount: unreadCount ?? this.unreadCount,
      isOnline: isOnline,
      messages: messages ?? List.from(this.messages),
    );
  }
}

/// Official notification item for category notice screens
class LocalOfficialNoticeItem {
  final String id;
  final String category;
  final String title;
  final String preview;
  final String timestamp;
  bool isRead;
  final bool isUrgent;
  final String? detailText;
  final String? iconEmoji;

  LocalOfficialNoticeItem({
    required this.id,
    required this.category,
    required this.title,
    required this.preview,
    required this.timestamp,
    this.isRead = false,
    this.isUrgent = false,
    this.detailText,
    this.iconEmoji,
  });
}

/// In-memory session state manager for Kigio Live Messages & Chats
class MessageStateManager extends ChangeNotifier {
  static final MessageStateManager instance = MessageStateManager._internal();

  MessageStateManager._internal() {
    resetToFixtures();
    _setupWsListeners();
  }

  void _setupWsListeners() {
    WsService.instance.on(WsService.eventNoticePush, (data) {
      if (ApiConfig.useMessageApi) {
        fetchLiveOfficialNotices();
      }
    });
  }

  final List<LocalChatThread> _threads = [];
  final Map<String, List<LocalOfficialNoticeItem>> _categoryNotices = {};
  final Map<String, int> _categoryUnreadCounts = {};
  final Map<String, String> _categoryLatestNotice = {};
  final Map<String, String> _categoryLatestTime = {};
  bool _isLoadingInbox = false;
  String? _inboxError;
  final Set<String> _loadingMessagesThreads = {};
  final Map<String, String> _messagesErrors = {};

  List<LocalChatThread> get threads => List.unmodifiable(_threads);

  Map<String, List<LocalOfficialNoticeItem>> get categoryNotices =>
      Map.unmodifiable(_categoryNotices);

  bool get isLoadingInbox => _isLoadingInbox;
  String? get inboxError => _inboxError;
  bool isLoadingMessagesFor(String threadId) =>
      _loadingMessagesThreads.contains(threadId);
  String? messagesErrorFor(String threadId) => _messagesErrors[threadId];

  /// Resets state from current design fixture data
  void resetToFixtures() {
    _threads.clear();
    _categoryNotices.clear();
    _categoryUnreadCounts.clear();
    _categoryLatestNotice.clear();
    _categoryLatestTime.clear();
    _inboxError = null;
    _isLoadingInbox = false;
    _loadingMessagesThreads.clear();
    _messagesErrors.clear();

    // Check design state
    if (DesignFixtures.isError || DesignFixtures.isEmpty) {
      notifyListeners();
      return;
    }

    // In Live API mode, conversations and official notices must strictly come from PostgreSQL.
    // Never fall back to fixtures when USE_MESSAGE_API is enabled.
    if (!ApiConfig.useMessageApi) {
      // Populate from D0 Fixtures
      final fixtureChats = DesignFixtures.inboxChats;
      for (final fc in fixtureChats) {
        final initialMessages = _createStarterMessages(fc);
        _threads.add(
          LocalChatThread(
            threadId: fc.threadId,
            peerUserId: fc.peerUserId,
            peerNickname: fc.peerNickname,
            peerAvatar: fc.peerAvatar,
            lastMessage: fc.lastMessage,
            lastMessageTime: fc.lastMessageTime,
            unreadCount: fc.unreadCount,
            isOnline: fc.isOnline,
            messages: initialMessages,
          ),
        );
      }

      // Populate official notice records (fixtures only when API is disabled)
      final fixtureNotices = DesignFixtures.officialNotices;

      // 1. Achievements
      final fnAchieve = fixtureNotices.firstWhere(
        (n) => n.category == 'Achievements',
        orElse: () => fixtureNotices[0],
      );
      _categoryNotices['Achievements'] = [
        LocalOfficialNoticeItem(
          id: fnAchieve.id,
          category: 'Achievements',
          title: fnAchieve.title,
          preview: fnAchieve.preview,
          timestamp: fnAchieve.timestamp,
          isRead: fnAchieve.isRead,
          isUrgent: fnAchieve.isUrgent,
          iconEmoji: '🏆',
          detailText:
              'You reached the 1,000,000 diamonds milestone this calendar month! The Top Broadcaster sparkling badge and 5,000 bonus host points have been credited to your wallet.',
        ),
        LocalOfficialNoticeItem(
          id: 'achieve_02',
          category: 'Achievements',
          title: 'Level 10 Wealth Master Badge 🌟',
          preview:
              'You unlocked the Level 10 Wealth Master badge for your broadcast profile.',
          timestamp: 'Nov 14, 04:20 PM',
          isRead: true,
          iconEmoji: '🌟',
          detailText:
              'Your generous support across live rooms has unlocked exclusive entrance carriage effects and the Level 10 Golden Avatar Frame.',
        ),
        LocalOfficialNoticeItem(
          id: 'achieve_03',
          category: 'Achievements',
          title: '1v1 PK Battle Champion ⚔️',
          preview:
              'Won 5 consecutive 1v1 PK battles. 5,000 bonus points credited.',
          timestamp: 'Nov 12, 08:15 PM',
          isRead: true,
          iconEmoji: '⚔️',
          detailText:
              'Your performance during the Karachi Live PK Tournament set a new record with over 89,000 cheering reactions!',
        ),
      ];

      // 2. System
      final fnSystem = fixtureNotices.firstWhere(
        (n) => n.category == 'System',
        orElse: () => fixtureNotices[1],
      );
      _categoryNotices['System'] = [
        LocalOfficialNoticeItem(
          id: fnSystem.id,
          category: 'System',
          title: fnSystem.title,
          preview: fnSystem.preview,
          timestamp: fnSystem.timestamp,
          isRead: fnSystem.isRead,
          isUrgent: fnSystem.isUrgent,
          iconEmoji: '⚡',
          detailText:
              'Scheduled infrastructure maintenance completed successfully. Enjoy reduced latency on Agora audio/video channels and enhanced gift animation rendering.',
        ),
        LocalOfficialNoticeItem(
          id: 'sys_02',
          category: 'System',
          title: 'Audio Lounge 9-Seat Update 🎙️',
          preview:
              'Improved low-latency audio engine for 9-seat party rooms with real-time mic controls.',
          timestamp: 'Nov 13, 02:00 PM',
          isRead: true,
          iconEmoji: '🎙️',
          detailText:
              'Hosts can now mute/unmute co-hosts smoothly and manage audience seat requests with instantaneous tactile feedback.',
        ),
        LocalOfficialNoticeItem(
          id: 'sys_03',
          category: 'System',
          title: 'Terms of Service & Creator Guidelines Updated 📜',
          preview:
              'Review the updated broadcaster community safety regulations effective December 2026.',
          timestamp: 'Nov 08, 11:30 AM',
          isRead: true,
          iconEmoji: '📜',
          detailText:
              'All broadcasters are reminded to maintain respectful communication and comply with the Kigio Live 18+ community guidelines.',
        ),
      ];

      // 3. Account Security
      final fnSecurity = fixtureNotices.firstWhere(
        (n) => n.category == 'Account Security',
        orElse: () => fixtureNotices[2],
      );
      _categoryNotices['Account Security'] = [
        LocalOfficialNoticeItem(
          id: fnSecurity.id,
          category: 'Account Security',
          title: fnSecurity.title,
          preview: fnSecurity.preview,
          timestamp: fnSecurity.timestamp,
          isRead: fnSecurity.isRead,
          isUrgent: fnSecurity.isUrgent,
          iconEmoji: '🛡️',
          detailText:
              'A new sign-in was confirmed on your account from Android Pixel device (Karachi, Pakistan). IP 169.58.50.184. If this was not you, lock your account immediately in Settings.',
        ),
        LocalOfficialNoticeItem(
          id: 'sec_02',
          category: 'Account Security',
          title: 'Two-Factor Authentication (2FA) Active 🔐',
          preview:
              'SMS OTP verification is enabled for all coin redemptions and profile security changes.',
          timestamp: 'Nov 10, 01:25 PM',
          isRead: true,
          iconEmoji: '🔐',
          detailText:
              'Your mobile number +92 300 1234567 is protected with 6-digit one-time password security.',
        ),
        LocalOfficialNoticeItem(
          id: 'sec_03',
          category: 'Account Security',
          title: 'Password Changed Successfully 🔑',
          preview:
              'Your account password was updated from the mobile application.',
          timestamp: 'Nov 01, 10:00 AM',
          isRead: true,
          iconEmoji: '🔑',
          detailText:
              'All other active sessions were refreshed with the new cryptographic credentials.',
        ),
      ];

      // 4. New Followers
      final fnFollowers = fixtureNotices.firstWhere(
        (n) => n.category == 'New Followers',
        orElse: () => fixtureNotices[3],
      );
      _categoryNotices['New Followers'] = [
        LocalOfficialNoticeItem(
          id: fnFollowers.id,
          category: 'New Followers',
          title: fnFollowers.title,
          preview: fnFollowers.preview,
          timestamp: fnFollowers.timestamp,
          isRead: fnFollowers.isRead,
          isUrgent: fnFollowers.isUrgent,
          iconEmoji: '💖',
          detailText:
              'Ayesha Siddiqui, Tariq Jamil, and 22 other users started following your live studio channel. Greet them in your next live session!',
        ),
        LocalOfficialNoticeItem(
          id: 'fol_02',
          category: 'New Followers',
          title: 'Bilawal Khan Followed You 👤',
          preview: 'Bilawal Khan started following your broadcasting updates.',
          timestamp: 'Nov 14, 07:10 PM',
          isRead: true,
          iconEmoji: '👤',
          detailText:
              'Bilawal Khan is a VIP Level 3 supporter from Lahore with over 5,000 diamonds contributed.',
        ),
        LocalOfficialNoticeItem(
          id: 'fol_03',
          category: 'New Followers',
          title: 'New VIP Added You to Favorites ⭐',
          preview:
              'A follower added you to priority live stream notifications.',
          timestamp: 'Nov 12, 09:30 AM',
          isRead: true,
          iconEmoji: '⭐',
          detailText:
              'Priority followers will be notified instantaneously whenever your live room opens.',
        ),
      ];
    }

    notifyListeners();
  }

  /// Finds or creates a chat thread with a fixture user (only used when USE_MESSAGE_API is false)
  LocalChatThread getOrCreateThread(FixtureUserProfile user) {
    final existingIdx = _threads.indexWhere((t) => t.peerUserId == user.userId);
    if (existingIdx != -1) {
      return _threads[existingIdx];
    }

    final newThread = LocalChatThread(
      threadId: 'th_${user.userId}',
      peerUserId: user.userId,
      peerNickname: user.nickname,
      peerAvatar: user.avatarUrl,
      lastMessage: 'Started a new conversation',
      lastMessageTime: 'Just now',
      unreadCount: 0,
      isOnline: true,
      messages: [
        LocalChatMessage(
          id: 'welcome_${DateTime.now().millisecondsSinceEpoch}',
          senderId: user.userId,
          senderName: user.nickname,
          text: 'Hello! Thanks for connecting on Kigio Live 👋',
          timestamp: 'Just now',
          isMine: false,
        ),
      ],
    );

    _threads.insert(0, newThread);
    notifyListeners();
    return newThread;
  }

  /// Opens or retrieves a chat thread for a user.
  /// When USE_MESSAGE_API is enabled, creates/fetches from PostgreSQL backend.
  Future<LocalChatThread?> openLiveThread(
    String recipientUserId, {
    String? nickname,
    String? avatar,
  }) async {
    if (!ApiConfig.useMessageApi) {
      final fixtureUser = DesignFixtures.userProfiles.firstWhere(
        (p) => p.userId == recipientUserId,
        orElse: () => FixtureUserProfile(
          userId: recipientUserId,
          poppoId: 'pop_$recipientUserId',
          nickname: nickname ?? 'User',
          username: nickname ?? 'User',
          gender: 'female',
          country: 'Pakistan',
          countryCode: 'PK',
          flagEmoji: '🇵🇰',
          bio: '',
          avatarUrl: avatar ?? '/avatars/default.png',
          wealthLevel: 1,
          hostLevel: 1,
          vipLevel: 0,
          vipStatus: 'none',
          coinBalance: 0,
          pointsBalance: 0,
          followersCount: 0,
          followingCount: 0,
          friendsCount: 0,
          visitorCount: 0,
          isHostEligible: false,
        ),
      );
      return getOrCreateThread(fixtureUser);
    }

    // Live API mode: create or fetch conversation from database
    final res =
        await MessageApiService().createOrGetConversation(recipientUserId);
    if (res.isSuccess && res.data != null) {
      final conv = (res.data['conversation'] as Map<String, dynamic>?) ??
          (res.data as Map<String, dynamic>);
      final threadId =
          conv['id']?.toString() ?? conv['threadId']?.toString() ?? '';
      final peerUser = conv['peerUser'] as Map<String, dynamic>?;
      final peerNick = peerUser?['nickname']?.toString() ??
          conv['peerNickname']?.toString() ??
          nickname ??
          'User';
      final peerAv = peerUser?['avatar']?.toString() ??
          conv['peerAvatar']?.toString() ??
          avatar ??
          '';

      final existingIdx = _threads.indexWhere((t) => t.threadId == threadId);
      if (existingIdx != -1) {
        return _threads[existingIdx];
      }

      final newThread = LocalChatThread(
        threadId: threadId,
        peerUserId: recipientUserId,
        peerNickname: peerNick,
        peerAvatar: peerAv,
        lastMessage:
            conv['lastMessage']?.toString() ?? 'Started a new conversation',
        lastMessageTime: conv['lastMessageTime']?.toString() ?? 'Just now',
        unreadCount: (conv['unreadCount'] as num?)?.toInt() ?? 0,
        isOnline: true,
        messages: [],
      );

      _threads.insert(0, newThread);
      notifyListeners();
      return newThread;
    } else {
      throw Exception(res.error ?? 'Failed to open conversation');
    }
  }

  /// Sends a new message in a thread (local/fixture only)
  void sendMessage(String threadId, String text) {
    if (text.trim().isEmpty) return;

    final idx = _threads.indexWhere((t) => t.threadId == threadId);
    if (idx == -1) return;

    final thread = _threads[idx];
    final newMsg = LocalChatMessage(
      id: 'msg_${DateTime.now().millisecondsSinceEpoch}',
      senderId: 'u_current_user',
      senderName: DesignFixtures.currentUserProfile.nickname,
      text: text.trim(),
      timestamp: 'Just now',
      isMine: true,
    );

    thread.messages.add(newMsg);
    thread.lastMessage = text.trim();
    thread.lastMessageTime = 'Just now';
    thread.unreadCount = 0;

    // Move active thread to top of list
    if (idx > 0) {
      _threads.removeAt(idx);
      _threads.insert(0, thread);
    }

    notifyListeners();
  }

  /// Fetches live conversations from database backend when USE_MESSAGE_API is enabled
  Future<void> fetchLiveInbox() async {
    if (!ApiConfig.useMessageApi) return;
    _isLoadingInbox = true;
    _inboxError = null;
    notifyListeners();

    try {
      final res = await MessageApiService().getConversations();
      _isLoadingInbox = false;
      if (res.isSuccess && res.data != null) {
        final list = (res.data['conversations'] as List?) ?? [];
        _threads.clear();
        for (final c in list) {
          final peerUser = c['peerUser'] as Map<String, dynamic>?;
          final peerNick = peerUser?['nickname']?.toString() ??
              c['peerNickname']?.toString() ??
              'User';
          final peerAv = peerUser?['avatar']?.toString() ??
              c['peerAvatar']?.toString() ??
              '';
          final peerId = peerUser?['id']?.toString() ??
              c['peerUserId']?.toString() ??
              c['peerId']?.toString() ??
              '';

          _threads.add(
            LocalChatThread(
              threadId: c['threadId']?.toString() ?? c['id']?.toString() ?? '',
              peerUserId: peerId,
              peerNickname: peerNick,
              peerAvatar: peerAv,
              lastMessage: c['lastMessage']?.toString() ?? '',
              lastMessageTime: c['lastMessageTime']?.toString() ?? '',
              unreadCount: (c['unreadCount'] as num?)?.toInt() ?? 0,
              isOnline: true,
              messages: [],
            ),
          );
        }
      } else {
        _inboxError = res.error ?? 'Failed to load conversations';
      }
    } catch (e) {
      _isLoadingInbox = false;
      _inboxError = e.toString();
    }
    notifyListeners();
  }

  /// Fetches live messages for a thread from database backend
  Future<void> fetchLiveMessages(String threadId) async {
    if (!ApiConfig.useMessageApi) return;
    _loadingMessagesThreads.add(threadId);
    _messagesErrors.remove(threadId);
    notifyListeners();
    try {
      final res = await MessageApiService().getMessages(threadId);
      if (res.isSuccess && res.data != null) {
        final list = (res.data['messages'] as List?) ?? [];
        int idx = _threads.indexWhere((t) => t.threadId == threadId);
        if (idx == -1) {
          // Add stub thread if opened directly
          _threads.insert(
            0,
            LocalChatThread(
              threadId: threadId,
              peerUserId: '',
              peerNickname: 'User',
              peerAvatar: '',
              lastMessage: '',
              lastMessageTime: '',
              isOnline: true,
              messages: [],
            ),
          );
          idx = 0;
        }

        _threads[idx].messages.clear();
        for (final m in list) {
          _threads[idx].messages.add(
                LocalChatMessage(
                  id: m['id']?.toString() ?? '',
                  senderId: m['senderId']?.toString() ?? '',
                  senderName: m['senderNickname']?.toString() ?? '',
                  text: m['text']?.toString() ?? m['content']?.toString() ?? '',
                  timestamp: m['timestamp']?.toString() ?? '',
                  isMine: m['isMe'] == true,
                ),
              );
        }
      } else {
        _messagesErrors[threadId] =
            res.error ?? res.message ?? 'Failed to load messages';
      }
    } catch (e) {
      _messagesErrors[threadId] = e.toString();
    } finally {
      _loadingMessagesThreads.remove(threadId);
      notifyListeners();
    }
  }

  /// Sends a message via API.
  /// Zero tolerance: In Live API mode, throws on failure — never falls back to local fake state.
  Future<void> sendLiveMessage(String threadId, String text) async {
    if (text.trim().isEmpty) return;
    if (ApiConfig.useMessageApi) {
      final res = await MessageApiService().sendMessage(threadId, text.trim());
      if (res.isSuccess && res.data != null && res.data['message'] != null) {
        final m = res.data['message'];
        final idx = _threads.indexWhere((t) => t.threadId == threadId);
        if (idx != -1) {
          final thread = _threads[idx];
          thread.messages.add(
            LocalChatMessage(
              id: m['id']?.toString() ?? '',
              senderId: m['senderId']?.toString() ?? '',
              senderName: m['senderNickname']?.toString() ?? '',
              text: m['text']?.toString() ?? text.trim(),
              timestamp: m['timestamp']?.toString() ?? 'Just now',
              isMine: true,
            ),
          );
          thread.lastMessage = text.trim();
          thread.lastMessageTime = 'Just now';
          if (idx > 0) {
            _threads.removeAt(idx);
            _threads.insert(0, thread);
          }
          notifyListeners();
          return;
        }
      }
      throw Exception(res.error ?? 'Failed to send message');
    }

    // Local fixture mode only
    sendMessage(threadId, text);
  }

  /// Fetches live official notice categories and unread counts from PostgreSQL
  Future<void> fetchLiveOfficialNotices() async {
    if (!ApiConfig.useMessageApi) return;
    try {
      final res = await MessageApiService().getOfficialNotices();
      if (res.isSuccess && res.data != null) {
        final list = (res.data['officialRows'] as List?) ??
            (res.data['notices'] as List?) ??
            [];
        for (final row in list) {
          final catTitle = row['title']?.toString() ?? '';
          final unread = (row['unreadCount'] as num?)?.toInt() ?? 0;
          _categoryUnreadCounts[catTitle] = unread;
          if (row['lastNoticeTitle'] != null) {
            _categoryLatestNotice[catTitle] = row['lastNoticeTitle'].toString();
          }
          if (row['lastNoticeTime'] != null) {
            _categoryLatestTime[catTitle] = row['lastNoticeTime'].toString();
          }
        }
        notifyListeners();
      }
    } catch (_) {}
  }

  /// Fetches live notices for a specific category from PostgreSQL
  Future<void> fetchLiveCategoryNotices(String category) async {
    if (!ApiConfig.useMessageApi) return;
    try {
      String slug = category.toLowerCase().trim();
      if (slug == 'account security') slug = 'security';
      if (slug == 'new followers') slug = 'followers';

      final res = await MessageApiService().getOfficialCategoryNotices(slug);
      if (res.isSuccess && res.data != null) {
        final list = (res.data['notices'] as List?) ?? [];
        final items = <LocalOfficialNoticeItem>[];
        for (final n in list) {
          items.add(
            LocalOfficialNoticeItem(
              id: n['id']?.toString() ?? '',
              category: category,
              title: n['title']?.toString() ?? '',
              preview: n['shortDesc']?.toString() ??
                  n['fullMessage']?.toString() ??
                  '',
              timestamp: n['timestamp']?.toString() ?? '',
              isRead: n['isRead'] == true,
              isUrgent: n['isImportant'] == true,
              detailText: n['fullMessage']?.toString(),
              iconEmoji: _emojiForCategory(category),
            ),
          );
        }
        _categoryNotices[category] = items;
        _categoryUnreadCounts[category] = items.where((i) => !i.isRead).length;
        notifyListeners();
      }
    } catch (_) {}
  }

  /// Category icon emoji mapping
  static String _emojiForCategory(String category) {
    final cat = category.toLowerCase();
    if (cat.contains('achieve')) return '🏆';
    if (cat.contains('system') || cat.contains('platform')) return '⚡';
    if (cat.contains('secur') || cat.contains('account')) return '🛡️';
    if (cat.contains('follow')) return '💖';
    return '📢';
  }

  /// Marks a thread as read and persists in PostgreSQL
  void markThreadAsRead(String threadId) {
    final idx = _threads.indexWhere((t) => t.threadId == threadId);
    if (idx != -1 && _threads[idx].unreadCount > 0) {
      _threads[idx].unreadCount = 0;
      notifyListeners();
    }
    if (ApiConfig.useMessageApi) {
      MessageApiService()
          .markConversationRead(threadId)
          .then((_) {}, onError: (_) {});
    }
  }

  /// Marks a specific official notice as read and persists in PostgreSQL
  Future<void> markNoticeAsRead(String noticeId, String category) async {
    final list = _categoryNotices[category];
    if (list != null) {
      final idx = list.indexWhere((n) => n.id == noticeId);
      if (idx != -1 && !list[idx].isRead) {
        list[idx].isRead = true;
        _categoryUnreadCounts[category] = list.where((i) => !i.isRead).length;
        notifyListeners();
      }
    }
    if (ApiConfig.useMessageApi) {
      MessageApiService()
          .markNoticeRead(noticeId)
          .then((_) {}, onError: (_) {});
    }
  }

  /// Marks all notices in a category as read and persists in PostgreSQL
  void markCategoryNoticesRead(String category) {
    final list = _categoryNotices[category];
    if (list != null) {
      bool changed = false;
      for (final n in list) {
        if (!n.isRead) {
          n.isRead = true;
          changed = true;
        }
      }
      if (changed) {
        notifyListeners();
      }
    }
    _categoryUnreadCounts[category] = 0;
    notifyListeners();

    if (ApiConfig.useMessageApi) {
      String slug = category.toLowerCase().trim();
      if (slug == 'account security') slug = 'security';
      if (slug == 'new followers') slug = 'followers';
      MessageApiService()
          .markCategoryNoticesRead(slug)
          .then((_) {}, onError: (_) {});
    }
  }

  /// Unread count for an official notice category
  int getCategoryUnreadCount(String category) {
    if (ApiConfig.useMessageApi &&
        _categoryUnreadCounts.containsKey(category)) {
      return _categoryUnreadCounts[category] ?? 0;
    }
    final list = _categoryNotices[category];
    if (list == null) return 0;
    return list.where((n) => !n.isRead).length;
  }

  /// Returns latest notice preview for an official category
  String? getCategoryLatestNotice(String category) {
    return _categoryLatestNotice[category];
  }

  /// Returns latest notice timestamp for an official category
  String? getCategoryLatestTime(String category) {
    return _categoryLatestTime[category];
  }

  /// Generates starter dialogue for fixture threads
  List<LocalChatMessage> _createStarterMessages(FixtureChatThread fc) {
    final msgs = <LocalChatMessage>[];

    // Pre-populate realistic conversation history ending with lastMessage
    if (fc.threadId == 'th_01') {
      msgs.add(
        LocalChatMessage(
          id: 'm_01_1',
          senderId: fc.peerUserId,
          senderName: fc.peerNickname,
          text:
              'Hey Amina! Are you getting ready for the PK battle tonight? 🎤',
          timestamp: '10:30 AM',
          isMine: false,
        ),
      );
      msgs.add(
        const LocalChatMessage(
          id: 'm_01_2',
          senderId: 'u_current_user',
          senderName: 'You',
          text:
              'Yes! Tuning my guitar right now 🎸 Let’s bring our best energy!',
          timestamp: '10:38 AM',
          isMine: true,
        ),
      );
      msgs.add(
        LocalChatMessage(
          id: 'm_01_3',
          senderId: fc.peerUserId,
          senderName: fc.peerNickname,
          text: fc.lastMessage,
          timestamp: fc.lastMessageTime,
          isMine: false,
        ),
      );
    } else if (fc.threadId == 'th_03') {
      msgs.add(
        LocalChatMessage(
          id: 'm_03_1',
          senderId: fc.peerUserId,
          senderName: fc.peerNickname,
          text: 'Assalam o Alaikum! Hope your stream went wonderfully.',
          timestamp: 'Yesterday, 06:15 PM',
          isMine: false,
        ),
      );
      msgs.add(
        const LocalChatMessage(
          id: 'm_03_2',
          senderId: 'u_current_user',
          senderName: 'You',
          text: 'Walaikum Assalam! Yes, the audience loved the music set.',
          timestamp: 'Yesterday, 07:00 PM',
          isMine: true,
        ),
      );
      msgs.add(
        LocalChatMessage(
          id: 'm_03_3',
          senderId: fc.peerUserId,
          senderName: fc.peerNickname,
          text: fc.lastMessage,
          timestamp: fc.lastMessageTime,
          isMine: false,
        ),
      );
    } else {
      // Default initial message
      msgs.add(
        LocalChatMessage(
          id: 'm_${fc.threadId}_last',
          senderId: fc.peerUserId,
          senderName: fc.peerNickname,
          text: fc.lastMessage,
          timestamp: fc.lastMessageTime,
          isMine: false,
        ),
      );
    }

    return msgs;
  }
}
