import 'package:flutter/material.dart';
import '../../api/api_config.dart';
import '../../api/services/ws_service.dart';
import '../../theme/popo_theme.dart';
import '../../widgets/popo_error_state.dart';
import '../../widgets/popo_loading_indicator.dart';
import '../video_call/video_call_rate_card_sheet.dart';
import 'message_state.dart';

/// 1:1 Direct Chat Thread Screen
class ChatThreadScreen extends StatefulWidget {
  final String threadId;

  const ChatThreadScreen({
    super.key,
    required this.threadId,
  });

  @override
  State<ChatThreadScreen> createState() => _ChatThreadScreenState();
}

class _ChatThreadScreenState extends State<ChatThreadScreen> {
  final TextEditingController _inputController = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  bool _peerIsTyping = false;

  @override
  void initState() {
    super.initState();
    MessageStateManager.instance.addListener(_onStateChange);
    if (ApiConfig.useMessageApi) {
      MessageStateManager.instance.fetchLiveMessages(widget.threadId);
    }

    // Subscribe to real-time DM events
    WsService.instance.joinDmConversation(widget.threadId);
    WsService.instance.on(WsService.eventDmMessage, _onDmMessageReceived);
    WsService.instance.on(WsService.eventChatMessage, _onDmMessageReceived);
    WsService.instance.on(WsService.eventTypingStart, _onTypingStart);
    WsService.instance.on(WsService.eventTypingStop, _onTypingStop);

    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        MessageStateManager.instance.markThreadAsRead(widget.threadId);
      }
    });
  }

  @override
  void dispose() {
    MessageStateManager.instance.removeListener(_onStateChange);
    WsService.instance.off(WsService.eventDmMessage, _onDmMessageReceived);
    WsService.instance.off(WsService.eventChatMessage, _onDmMessageReceived);
    WsService.instance.off(WsService.eventTypingStart, _onTypingStart);
    WsService.instance.off(WsService.eventTypingStop, _onTypingStop);
    _inputController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _onDmMessageReceived(dynamic data) {
    if (data is Map<String, dynamic>) {
      final convId =
          data['conversationId']?.toString() ?? data['convId']?.toString();
      if (convId == widget.threadId) {
        MessageStateManager.instance.fetchLiveMessages(widget.threadId);
        if (mounted) {
          setState(() {
            _peerIsTyping = false;
          });
        }
      }
    }
  }

  void _onTypingStart(dynamic data) {
    if (data is Map<String, dynamic>) {
      final convId =
          data['convId']?.toString() ?? data['conversationId']?.toString();
      if (convId == widget.threadId && mounted) {
        setState(() {
          _peerIsTyping = true;
        });
      }
    }
  }

  void _onTypingStop(dynamic data) {
    if (data is Map<String, dynamic>) {
      final convId =
          data['convId']?.toString() ?? data['conversationId']?.toString();
      if (convId == widget.threadId && mounted) {
        setState(() {
          _peerIsTyping = false;
        });
      }
    }
  }

  void _onStateChange() {
    if (mounted) {
      setState(() {});
      _scrollToBottom();
    }
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.jumpTo(_scrollController.position.maxScrollExtent);
      }
    });
  }

  void _sendMessage() async {
    final text = _inputController.text.trim();
    if (text.isEmpty) return;

    _inputController.clear();
    WsService.instance.sendTyping(widget.threadId, isTyping: false);
    try {
      if (ApiConfig.useMessageApi) {
        await MessageStateManager.instance
            .sendLiveMessage(widget.threadId, text);
      } else {
        MessageStateManager.instance.sendMessage(widget.threadId, text);
      }
      _scrollToBottom();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to send message: $e'),
            backgroundColor: Colors.redAccent,
          ),
        );
      }
    }
  }

  void _showProfileSheet(LocalChatThread thread) {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (ctx) {
        return Container(
          padding: const EdgeInsets.all(20),
          decoration: const BoxDecoration(
            color: PopoTheme.surface,
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 36,
                height: 4,
                decoration: BoxDecoration(
                  color: PopoTheme.borderSubtle,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(height: 16),
              CircleAvatar(
                radius: 36,
                backgroundImage: NetworkImage(thread.peerAvatar),
              ),
              const SizedBox(height: 12),
              Text(
                thread.peerNickname,
                style: const TextStyle(
                  color: PopoTheme.textPrimary,
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                'User ID: ${thread.peerUserId} · ${thread.isOnline ? "Online" : "Offline"}',
                style: const TextStyle(
                  color: PopoTheme.textSecondary,
                  fontSize: 13,
                ),
              ),
              const SizedBox(height: 18),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: PopoTheme.primary,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                  onPressed: () => Navigator.of(ctx).pop(),
                  child: const Text('Close Profile'),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final state = MessageStateManager.instance;
    final thread = state.threads.firstWhere(
      (t) => t.threadId == widget.threadId,
      orElse: () => LocalChatThread(
        threadId: widget.threadId,
        peerUserId: 'unknown',
        peerNickname: 'User',
        peerAvatar:
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        lastMessage: '',
        lastMessageTime: '',
        isOnline: false,
        messages: [],
      ),
    );

    return Scaffold(
      backgroundColor: PopoTheme.background,
      appBar: AppBar(
        backgroundColor: PopoTheme.surface,
        elevation: 0.5,
        leading: IconButton(
          key: const Key('chat_thread_back_button'),
          icon: const Icon(Icons.arrow_back_ios_new_rounded,
              color: PopoTheme.textPrimary),
          onPressed: () => Navigator.of(context).pop(),
        ),
        titleSpacing: 0,
        title: Row(
          children: [
            Stack(
              children: [
                CircleAvatar(
                  radius: 19,
                  backgroundColor: PopoTheme.searchFill,
                  backgroundImage: NetworkImage(thread.peerAvatar),
                ),
                if (thread.isOnline)
                  Positioned(
                    right: 0,
                    bottom: 0,
                    child: Container(
                      width: 10,
                      height: 10,
                      decoration: BoxDecoration(
                        color: const Color(0xFF00E676),
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: PopoTheme.surface,
                          width: 1.5,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    thread.peerNickname,
                    key: const Key('chat_thread_peer_name'),
                    style: const TextStyle(
                      color: PopoTheme.textPrimary,
                      fontSize: 15,
                      fontWeight: FontWeight.bold,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 2),
                  Row(
                    children: [
                      Container(
                        width: 6,
                        height: 6,
                        decoration: BoxDecoration(
                          color: thread.isOnline
                              ? const Color(0xFF00E676)
                              : PopoTheme.borderSubtle,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        thread.isOnline ? 'Online' : 'Offline',
                        style: TextStyle(
                          color: thread.isOnline
                              ? const Color(0xFF00E676)
                              : PopoTheme.textSecondary,
                          fontSize: 11,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          if (ApiConfig.useVideoCall)
            IconButton(
              key: const Key('chat_thread_video_call_button'),
              icon:
                  const Icon(Icons.videocam_rounded, color: PopoTheme.primary),
              tooltip: 'Start Video Call',
              onPressed: () {
                VideoCallRateCardSheet.show(
                  context,
                  hostUserId: thread.peerUserId,
                  hostNickname: thread.peerNickname,
                  hostAvatarUrl: thread.peerAvatar,
                );
              },
            ),
          IconButton(
            key: const Key('chat_thread_profile_button'),
            icon: const Icon(Icons.info_outline_rounded,
                color: PopoTheme.textSecondary),
            onPressed: () => _showProfileSheet(thread),
          ),
          const SizedBox(width: 4),
        ],
      ),
      body: SafeArea(
        child: Column(
          children: [
            // Safe messaging banner
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              color: PopoTheme.searchFill,
              child: const Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.security_rounded,
                    color: PopoTheme.gold,
                    size: 13,
                  ),
                  SizedBox(width: 6),
                  Text(
                    'Kigio Live Shield: End-to-end moderated chat environment',
                    style: TextStyle(
                      color: PopoTheme.textSecondary,
                      fontSize: 11,
                    ),
                  ),
                ],
              ),
            ),

            // Message List
            Expanded(
              child: Builder(
                builder: (context) {
                  final isLoadingMessages = MessageStateManager.instance
                      .isLoadingMessagesFor(widget.threadId);
                  final messagesError = MessageStateManager.instance
                      .messagesErrorFor(widget.threadId);

                  if (isLoadingMessages && thread.messages.isEmpty) {
                    return const Center(
                      child: PopoLoadingIndicator(
                        key: Key('chat_thread_loading_state'),
                        color: PopoTheme.primary,
                      ),
                    );
                  }

                  if (messagesError != null && thread.messages.isEmpty) {
                    return PopoErrorState(
                      key: const Key('chat_thread_error_state'),
                      title: 'Failed to load chat',
                      message: messagesError,
                      onRetry: () => MessageStateManager.instance
                          .fetchLiveMessages(widget.threadId),
                    );
                  }

                  if (thread.messages.isEmpty) {
                    return Center(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            Icons.chat_bubble_outline_rounded,
                            color: PopoTheme.textSecondary.withOpacity(0.6),
                            size: 40,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            'Say hi to ${thread.peerNickname}! 👋',
                            style: const TextStyle(
                              color: PopoTheme.textSecondary,
                              fontSize: 13,
                            ),
                          ),
                        ],
                      ),
                    );
                  }

                  return ListView.builder(
                    key: const Key('chat_thread_message_list'),
                    controller: _scrollController,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 12,
                    ),
                    itemCount: thread.messages.length,
                    itemBuilder: (context, index) {
                      final msg = thread.messages[index];
                      return _buildMessageItem(msg);
                    },
                  );
                },
              ),
            ),

            // Peer Typing Indicator
            if (_peerIsTyping)
              Container(
                width: double.infinity,
                padding:
                    const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                color: PopoTheme.surface,
                child: Row(
                  children: [
                    Container(
                      width: 6,
                      height: 6,
                      decoration: const BoxDecoration(
                        color: PopoTheme.primary,
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 6),
                    Text(
                      '${thread.peerNickname} is typing...',
                      style: const TextStyle(
                        color: PopoTheme.primary,
                        fontSize: 11,
                        fontStyle: FontStyle.italic,
                      ),
                    ),
                  ],
                ),
              ),

            // Message Composer
            _buildComposer(),
          ],
        ),
      ),
    );
  }

  Widget _buildMessageItem(LocalChatMessage msg) {
    final isMine = msg.isMine;

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Column(
        crossAxisAlignment:
            isMine ? CrossAxisAlignment.end : CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment:
                isMine ? MainAxisAlignment.end : MainAxisAlignment.start,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Flexible(
                child: Container(
                  constraints: BoxConstraints(
                    maxWidth: MediaQuery.of(context).size.width * 0.75,
                  ),
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 10,
                  ),
                  decoration: BoxDecoration(
                    color: isMine ? null : PopoTheme.surface,
                    border: isMine
                        ? null
                        : Border.all(color: PopoTheme.borderSubtle, width: 0.8),
                    gradient: isMine ? PopoTheme.ctaGradient : null,
                    borderRadius: BorderRadius.only(
                      topLeft: const Radius.circular(16),
                      topRight: const Radius.circular(16),
                      bottomLeft: isMine
                          ? const Radius.circular(16)
                          : const Radius.circular(4),
                      bottomRight: isMine
                          ? const Radius.circular(4)
                          : const Radius.circular(16),
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: isMine
                            ? PopoTheme.primary.withOpacity(0.2)
                            : PopoTheme.primary.withOpacity(0.04),
                        blurRadius: 4,
                        offset: const Offset(0, 2),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: isMine
                        ? CrossAxisAlignment.end
                        : CrossAxisAlignment.start,
                    children: [
                      Text(
                        msg.text,
                        style: TextStyle(
                          color: isMine ? Colors.white : PopoTheme.textPrimary,
                          fontSize: 14,
                          height: 1.3,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            msg.timestamp,
                            style: TextStyle(
                              color: isMine
                                  ? Colors.white70
                                  : PopoTheme.textSecondary,
                              fontSize: 10,
                            ),
                          ),
                          if (isMine) ...[
                            const SizedBox(width: 4),
                            const Icon(
                              Icons.done_all_rounded,
                              color: Colors.white70,
                              size: 12,
                            ),
                          ],
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildComposer() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: const BoxDecoration(
        color: PopoTheme.surface,
        border: Border(
          top: BorderSide(color: PopoTheme.borderSubtle, width: 0.8),
        ),
      ),
      child: Row(
        children: [
          // Text Input Field
          Expanded(
            child: Container(
              height: 42,
              padding: const EdgeInsets.symmetric(horizontal: 14),
              decoration: BoxDecoration(
                color: PopoTheme.searchFill,
                borderRadius: BorderRadius.circular(22),
                border: Border.all(color: PopoTheme.borderSubtle, width: 0.8),
              ),
              child: TextField(
                key: const Key('chat_thread_input'),
                controller: _inputController,
                style:
                    const TextStyle(color: PopoTheme.textPrimary, fontSize: 14),
                onChanged: (val) {
                  WsService.instance.sendTyping(widget.threadId,
                      isTyping: val.trim().isNotEmpty);
                },
                decoration: const InputDecoration(
                  hintText: 'Type a message...',
                  hintStyle: TextStyle(
                    color: PopoTheme.textSecondary,
                    fontSize: 13,
                  ),
                  border: InputBorder.none,
                  contentPadding: EdgeInsets.symmetric(vertical: 10),
                ),
                textInputAction: TextInputAction.send,
                onSubmitted: (_) => _sendMessage(),
              ),
            ),
          ),
          const SizedBox(width: 8),

          // Send Button
          InkWell(
            key: const Key('chat_thread_send_button'),
            onTap: _sendMessage,
            borderRadius: BorderRadius.circular(22),
            child: Container(
              width: 42,
              height: 42,
              decoration: const BoxDecoration(
                shape: BoxShape.circle,
                gradient: PopoTheme.ctaGradient,
              ),
              child: const Icon(
                Icons.send_rounded,
                color: Colors.white,
                size: 19,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
