import 'dart:async';
import 'package:flutter/material.dart';
import '../../models/video_call/video_call_models.dart';
import '../../services/video_call/video_call_api_service.dart';
import 'active_video_call_screen.dart';
import '../../theme/popo_theme.dart';

/// POPO LIVE — CALL REQUEST & OUTGOING RINGING SCREEN
class CallRequestScreen extends StatefulWidget {
  final String receiverId;
  final String receiverNickname;
  final String receiverAvatarUrl;
  final VideoCallRateModel rate;

  const CallRequestScreen({
    super.key,
    required this.receiverId,
    required this.receiverNickname,
    required this.receiverAvatarUrl,
    required this.rate,
  });

  @override
  State<CallRequestScreen> createState() => _CallRequestScreenState();
}

class _CallRequestScreenState extends State<CallRequestScreen> with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;
  VideoCallSessionModel? _session;
  String? _callerToken;
  String _statusText = 'Requesting...';
  bool _isCancelled = false;
  Timer? _timeoutTimer;
  Timer? _pollTimer;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1500),
    )..repeat(reverse: true);

    _initiateCall();
  }

  @override
  void dispose() {
    _pulseController.dispose();
    _timeoutTimer?.cancel();
    _pollTimer?.cancel();
    super.dispose();
  }

  Future<void> _initiateCall() async {
    final result = await VideoCallApiService.instance.startCall(
      receiverId: widget.receiverId,
    );

    if (!mounted || _isCancelled) return;

    if (result['success'] == true) {
      final session = result['session'] as VideoCallSessionModel;
      setState(() {
        _session = session;
        _callerToken = result['callerToken'] as String?;
        _statusText = 'Ringing...';
      });

      // Report ringing state
      VideoCallApiService.instance.ringCall(session.sessionId);

      // Start 30-second timeout timer
      _timeoutTimer = Timer(const Duration(seconds: 30), _onTimeout);

      // Poll session status or listen for accept event
      _pollTimer = Timer.periodic(const Duration(seconds: 2), (_) => _checkCallStatus());
    } else {
      final code = result['code']?.toString() ?? 'ERROR';
      final error = result['error']?.toString() ?? 'Call failed.';

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('$code: $error'),
          backgroundColor: PopoTheme.primary,
        ),
      );
      Navigator.pop(context);
    }
  }

  Future<void> _checkCallStatus() async {
    if (_session == null || !mounted || _isCancelled) return;

    // Check if session status has transitioned to accepted or connected
    final tokenRes = await VideoCallApiService.instance.fetchAgoraToken(_session!.sessionId);
    if (tokenRes != null && mounted) {
      _pollTimer?.cancel();
      _timeoutTimer?.cancel();

      // Proceed to Active Call Screen
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => ActiveVideoCallScreen(
            session: _session!,
            callerToken: _callerToken ?? tokenRes['token']?.toString() ?? '',
            channelName: tokenRes['channelName']?.toString() ?? _session!.channelName,
            localUid: (tokenRes['uid'] as num?)?.toInt() ?? _session!.callerUid ?? 1,
            peerNickname: widget.receiverNickname,
            peerAvatarUrl: widget.receiverAvatarUrl,
            isCaller: true,
          ),
        ),
      );
    }
  }

  void _onTimeout() {
    if (_isCancelled || !mounted) return;
    _timeoutTimer?.cancel();
    _pollTimer?.cancel();

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Call unanswered (Timed out).'),
        backgroundColor: Colors.white24,
      ),
    );
    Navigator.pop(context);
  }

  Future<void> _onCancel() async {
    _isCancelled = true;
    _timeoutTimer?.cancel();
    _pollTimer?.cancel();

    if (_session != null) {
      await VideoCallApiService.instance.cancelCall(_session!.sessionId);
    }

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
          padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 32.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              // Top Rate Badge
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                decoration: BoxDecoration(
                  color: const Color(0xFF1E0C3E),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: PopoTheme.primary.withOpacity(0.4)),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.monetization_on, color: Colors.amber, size: 16),
                    const SizedBox(width: 6),
                    Text(
                      '${widget.rate.coinsPerMinute} coins / min',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 13,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),

              // Center Avatar with pulsing rings
              Column(
                children: [
                  AnimatedBuilder(
                    animation: _pulseController,
                    builder: (context, child) {
                      final scale = 1.0 + (_pulseController.value * 0.12);
                      return Transform.scale(
                        scale: scale,
                        child: Container(
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            border: Border.all(
                              color: PopoTheme.primary.withOpacity(0.5 - (_pulseController.value * 0.3)),
                              width: 3,
                            ),
                          ),
                          child: CircleAvatar(
                            radius: 64,
                            backgroundImage: widget.receiverAvatarUrl.startsWith('http')
                                ? NetworkImage(widget.receiverAvatarUrl)
                                : const AssetImage('assets/images/default_avatar.png') as ImageProvider,
                          ),
                        ),
                      );
                    },
                  ),
                  const SizedBox(height: 24),
                  Text(
                    widget.receiverNickname,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    _statusText,
                    style: const TextStyle(
                      color: Color(0xFFD8B4FE),
                      fontSize: 16,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),

              // Bottom Cancel Call Button
              Column(
                children: [
                  FloatingActionButton(
                    heroTag: 'cancel_call_fab',
                    onPressed: _onCancel,
                    backgroundColor: PopoTheme.primary,
                    child: const Icon(Icons.call_end, color: Colors.white, size: 28),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Cancel',
                    style: TextStyle(color: Colors.white70, fontSize: 13),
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
