import 'dart:async';
import 'package:flutter/material.dart';
import '../../services/video_call/video_call_api_service.dart';
import 'active_video_call_screen.dart';
import '../../theme/popo_theme.dart';

/// POPO LIVE — INCOMING 1-TO-1 VIDEO CALL SCREEN
class IncomingCallScreen extends StatefulWidget {
  final String sessionId;
  final String callerId;
  final String callerNickname;
  final String callerAvatarUrl;
  final String? callerPoppoId;
  final int coinsPerMinute;
  final String channelName;
  final int receiverUid;

  const IncomingCallScreen({
    super.key,
    required this.sessionId,
    required this.callerId,
    required this.callerNickname,
    required this.callerAvatarUrl,
    this.callerPoppoId,
    required this.coinsPerMinute,
    required this.channelName,
    required this.receiverUid,
  });

  @override
  State<IncomingCallScreen> createState() => _IncomingCallScreenState();
}

class _IncomingCallScreenState extends State<IncomingCallScreen> with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;
  Timer? _timeoutTimer;
  bool _isActionTaken = false;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1200),
    )..repeat(reverse: true);

    // Auto timeout after 30 seconds
    _timeoutTimer = Timer(const Duration(seconds: 30), _onTimeout);
  }

  @override
  void dispose() {
    _pulseController.dispose();
    _timeoutTimer?.cancel();
    super.dispose();
  }

  void _onTimeout() {
    if (_isActionTaken || !mounted) return;
    _isActionTaken = true;
    VideoCallApiService.instance.rejectCall(widget.sessionId, reason: 'unanswered_timeout');
    Navigator.pop(context);
  }

  Future<void> _onAccept() async {
    if (_isActionTaken) return;
    _isActionTaken = true;
    _timeoutTimer?.cancel();

    final session = await VideoCallApiService.instance.acceptCall(widget.sessionId);
    if (!mounted) return;

    if (session != null) {
      final tokenRes = await VideoCallApiService.instance.fetchAgoraToken(widget.sessionId);
      final token = tokenRes?['token']?.toString() ?? session.receiverToken ?? '';
      if (!mounted) return;

      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => ActiveVideoCallScreen(
            session: session,
            callerToken: token,
            channelName: widget.channelName,
            localUid: widget.receiverUid,
            peerNickname: widget.callerNickname,
            peerAvatarUrl: widget.callerAvatarUrl,
            isCaller: false,
          ),
        ),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Failed to accept call.'),
          backgroundColor: PopoTheme.primary,
        ),
      );
      Navigator.pop(context);
    }
  }

  Future<void> _onDecline() async {
    if (_isActionTaken) return;
    _isActionTaken = true;
    _timeoutTimer?.cancel();

    await VideoCallApiService.instance.rejectCall(widget.sessionId, reason: 'receiver_declined');
    if (mounted) {
      Navigator.pop(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0D031B),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 36.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              // Top Rate & Incoming indicator
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                decoration: BoxDecoration(
                  color: const Color(0xFF1E0C3E),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: Colors.greenAccent.withOpacity(0.4)),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.call_received_rounded, color: Colors.greenAccent, size: 16),
                    const SizedBox(width: 6),
                    Text(
                      'Incoming Video Call (+${(widget.coinsPerMinute * 0.7).round()} pts/min)',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),

              // Center Caller Avatar with pulsing green/pink aura
              Column(
                children: [
                  AnimatedBuilder(
                    animation: _pulseController,
                    builder: (context, child) {
                      final scale = 1.0 + (_pulseController.value * 0.15);
                      return Transform.scale(
                        scale: scale,
                        child: Container(
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            border: Border.all(
                              color: const Color(0xFF00E676).withOpacity(0.6 - (_pulseController.value * 0.3)),
                              width: 3.5,
                            ),
                          ),
                          child: CircleAvatar(
                            radius: 68,
                            backgroundImage: widget.callerAvatarUrl.startsWith('http')
                                ? NetworkImage(widget.callerAvatarUrl)
                                : const AssetImage('assets/images/default_avatar.png') as ImageProvider,
                          ),
                        ),
                      );
                    },
                  ),
                  const SizedBox(height: 24),
                  Text(
                    widget.callerNickname,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  if (widget.callerPoppoId != null) ...[
                    const SizedBox(height: 4),
                    Text(
                      'ID: ${widget.callerPoppoId}',
                      style: const TextStyle(color: Colors.white54, fontSize: 13),
                    ),
                  ],
                  const SizedBox(height: 10),
                  const Text(
                    'Incoming 1-to-1 Video Call...',
                    style: TextStyle(color: Color(0xFFD8B4FE), fontSize: 15),
                  ),
                ],
              ),

              // Bottom Action Buttons: Decline (Red) & Accept (Green)
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  // Decline Button
                  Column(
                    children: [
                      FloatingActionButton(
                        heroTag: 'decline_call_fab',
                        onPressed: _onDecline,
                        backgroundColor: PopoTheme.primary,
                        child: const Icon(Icons.call_end, color: Colors.white, size: 28),
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Decline',
                        style: TextStyle(color: Colors.white70, fontSize: 13),
                      ),
                    ],
                  ),

                  // Accept Button
                  Column(
                    children: [
                      FloatingActionButton(
                        heroTag: 'accept_call_fab',
                        onPressed: _onAccept,
                        backgroundColor: const Color(0xFF00E676),
                        child: const Icon(Icons.videocam_rounded, color: Colors.white, size: 32),
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Accept',
                        style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13),
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
