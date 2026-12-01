import 'dart:async';
import 'package:flutter/material.dart';
import 'package:agora_rtc_engine/agora_rtc_engine.dart';
import '../../models/video_call/video_call_models.dart';
import '../../services/video_call/agora_video_call_service.dart';
import '../../services/video_call/video_call_api_service.dart';
import 'call_end_summary_dialog.dart';
import '../../theme/popo_theme.dart';

/// POPO LIVE — ACTIVE 1-TO-1 AGORA VIDEO CALL SCREEN
class ActiveVideoCallScreen extends StatefulWidget {
  final VideoCallSessionModel session;
  final String callerToken;
  final String channelName;
  final int localUid;
  final String peerNickname;
  final String peerAvatarUrl;
  final bool isCaller;

  const ActiveVideoCallScreen({
    super.key,
    required this.session,
    required this.callerToken,
    required this.channelName,
    required this.localUid,
    required this.peerNickname,
    required this.peerAvatarUrl,
    required this.isCaller,
  });

  @override
  State<ActiveVideoCallScreen> createState() => _ActiveVideoCallScreenState();
}

class _ActiveVideoCallScreenState extends State<ActiveVideoCallScreen> {
  final AgoraVideoCallService _mediaService = AgoraVideoCallService();
  bool _isEngineReady = false;
  int? _remoteUid;
  CallMediaConnectionState _connState = CallMediaConnectionState.connecting;
  String? _mediaError;

  // In-call duration & billing state
  int _durationSeconds = 0;
  int _billedMinutes = 1;
  int _totalCoinsSpent = 60;
  Timer? _tickerTimer;
  Timer? _heartbeatTimer;
  bool _isCallEnded = false;

  @override
  void initState() {
    super.initState();
    _totalCoinsSpent = widget.session.coinsPerMinute;
    _setupMedia();
  }

  @override
  void dispose() {
    _tickerTimer?.cancel();
    _heartbeatTimer?.cancel();
    _mediaService.dispose();
    super.dispose();
  }

  Future<void> _setupMedia() async {
    // 1. Request hardware permissions
    final hasPerms = await _mediaService.requestMediaPermissions();
    if (!hasPerms) {
      if (mounted) {
        setState(() {
          _mediaError = 'Camera & Microphone permissions denied.';
          _connState = CallMediaConnectionState.failed;
        });
      }
      return;
    }

    // 2. Setup listeners
    _mediaService.onConnectionStateChanged = (state) {
      if (!mounted) return;
      setState(() => _connState = state);

      if (state == CallMediaConnectionState.connected) {
        _onMediaConnected();
      } else if (state == CallMediaConnectionState.reconnecting) {
        VideoCallApiService.instance.reconnect(widget.session.sessionId);
      } else if (state == CallMediaConnectionState.disconnected) {
        VideoCallApiService.instance.mediaDisconnected(widget.session.sessionId);
      }
    };

    _mediaService.onRemoteUserJoined = (uid) {
      if (!mounted) return;
      setState(() => _remoteUid = uid);
    };

    _mediaService.onRemoteUserLeft = (uid, reason) {
      if (!mounted) return;
      setState(() => _remoteUid = null);
    };

    _mediaService.onError = (err) {
      if (!mounted) return;
      setState(() => _mediaError = err);
    };

    // 3. Initialize Agora Engine & Join Channel
    final initialized = await _mediaService.initialize(
      appId: const String.fromEnvironment('AGORA_APP_ID', defaultValue: 'agora_dev_appid_1v1_pending'),
    );

    if (initialized) {
      setState(() => _isEngineReady = true);

      await _mediaService.joinChannel(
        channelId: widget.channelName,
        token: widget.callerToken,
        uid: widget.localUid,
      );
    }
  }

  void _onMediaConnected() {
    // Notify server to begin server-authoritative timer & bill minute 1
    VideoCallApiService.instance.mediaConnected(widget.session.sessionId);

    // Start local timer ticker
    _tickerTimer?.cancel();
    _tickerTimer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted || _isCallEnded) return;
      setState(() => _durationSeconds++);
    });

    // Start 10-second heartbeat billing timer
    _heartbeatTimer?.cancel();
    _heartbeatTimer = Timer.periodic(const Duration(seconds: 10), (_) => _sendHeartbeat());
  }

  Future<void> _sendHeartbeat() async {
    if (_isCallEnded) return;

    final hbRes = await VideoCallApiService.instance.sendHeartbeat(
      widget.session.sessionId,
      clientDurationSeconds: _durationSeconds,
    );

    if (!mounted) return;

    if (hbRes['success'] == true) {
      setState(() {
        _billedMinutes = (hbRes['billedMinutes'] as num?)?.toInt() ?? _billedMinutes;
        _totalCoinsSpent = (hbRes['totalCoinsCharged'] as num?)?.toInt() ?? _totalCoinsSpent;
      });

      // If server terminated call (e.g. caller ran out of coins)
      if (hbRes['callEnded'] == true) {
        _hangup(reason: hbRes['reason']?.toString() ?? 'insufficient_coins');
      }
    }
  }

  Future<void> _hangup({String reason = 'user_hangup'}) async {
    if (_isCallEnded) return;
    _isCallEnded = true;

    _tickerTimer?.cancel();
    _heartbeatTimer?.cancel();
    await _mediaService.leaveChannel();

    final endRes = await VideoCallApiService.instance.endCall(
      widget.session.sessionId,
      reason: reason,
      clientDurationSeconds: _durationSeconds,
    );

    if (!mounted) return;

    final summary = endRes['summary'] as Map<String, dynamic>? ?? {};
    final finalDur = (summary['durationSeconds'] as num?)?.toInt() ?? _durationSeconds;
    final finalBilled = (summary['billedMinutes'] as num?)?.toInt() ?? _billedMinutes;
    final finalCharged = (summary['totalCoinsCharged'] as num?)?.toInt() ?? _totalCoinsSpent;
    final finalPts = (summary['totalHostPointsEarned'] as num?)?.toInt() ?? (finalCharged * 0.7).round();

    Navigator.pop(context); // Close active call screen

    // Show summary modal
    CallEndSummaryDialog.show(
      context,
      peerNickname: widget.peerNickname,
      peerAvatarUrl: widget.peerAvatarUrl,
      durationSeconds: finalDur,
      billedMinutes: finalBilled,
      coinsCharged: finalCharged,
      hostPointsEarned: finalPts,
      endReason: reason,
      isCaller: widget.isCaller,
    );
  }

  String _formatTimer(int totalSec) {
    final m = (totalSec ~/ 60).toString().padLeft(2, '0');
    final s = (totalSec % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      body: Stack(
        children: [
          // 1. Remote Fullscreen Video Canvas
          if (_isEngineReady && _remoteUid != null && _mediaService.engine != null)
            AgoraVideoView(
              controller: VideoViewController.remote(
                rtcEngine: _mediaService.engine!,
                canvas: VideoCanvas(uid: _remoteUid!),
                connection: RtcConnection(channelId: widget.channelName),
              ),
            )
          else
            // Remote video placeholder / connecting state
            Container(
              color: const Color(0xFF0D031B),
              child: Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    CircleAvatar(
                      radius: 54,
                      backgroundImage: widget.peerAvatarUrl.startsWith('http')
                          ? NetworkImage(widget.peerAvatarUrl)
                          : const AssetImage('assets/images/default_avatar.png') as ImageProvider,
                    ),
                    const SizedBox(height: 16),
                    Text(
                      widget.peerNickname,
                      style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      _connState == CallMediaConnectionState.connected
                          ? 'Waiting for camera feed...'
                          : 'Connecting media streams...',
                      style: const TextStyle(color: Color(0xFFD8B4FE), fontSize: 13),
                    ),
                  ],
                ),
              ),
            ),

          // 2. Local Video Canvas (Draggable / Floating Preview)
          if (_isEngineReady && _mediaService.engine != null && !_mediaService.isVideoMuted)
            Positioned(
              right: 16,
              top: 50,
              width: 110,
              height: 160,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(16),
                child: Container(
                  decoration: BoxDecoration(
                    color: Colors.black54,
                    border: Border.all(color: Colors.white24, width: 1.5),
                  ),
                  child: AgoraVideoView(
                    controller: VideoViewController(
                      rtcEngine: _mediaService.engine!,
                      canvas: const VideoCanvas(uid: 0),
                    ),
                  ),
                ),
              ),
            ),

          // 3. Top Header: Duration & Billing Spend Indicator
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 12.0),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  // Peer Info & Live Timer
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(
                      color: Colors.black45,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: Colors.white12),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          width: 8,
                          height: 8,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: _connState == CallMediaConnectionState.connected
                                ? const Color(0xFF00E676)
                                : (_connState == CallMediaConnectionState.reconnecting
                                    ? Colors.amber
                                    : PopoTheme.primary),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          _formatTimer(_durationSeconds),
                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13),
                        ),
                      ],
                    ),
                  ),

                  // Billing spend ticker (for caller)
                  if (widget.isCaller)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: Colors.black45,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: Colors.amber.withOpacity(0.3)),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.monetization_on, color: Colors.amber, size: 14),
                          const SizedBox(width: 4),
                          Text(
                            '$_totalCoinsSpent coins',
                            style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 12),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
          ),

          // 4. Media Error Banner (if error occurred)
          if (_mediaError != null)
            Positioned(
              top: 100,
              left: 20,
              right: 20,
              child: Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: PopoTheme.primary.withOpacity(0.9),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  _mediaError!,
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold),
                ),
              ),
            ),

          // 5. Bottom Call Controls Overlay
          Positioned(
            left: 0,
            right: 0,
            bottom: 36,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                // Mic Mute Toggle
                _buildCircleButton(
                  icon: _mediaService.isAudioMuted ? Icons.mic_off_rounded : Icons.mic_rounded,
                  isActive: !_mediaService.isAudioMuted,
                  onTap: () async {
                    await _mediaService.toggleMuteAudio();
                    setState(() {});
                  },
                ),

                // Camera Toggle
                _buildCircleButton(
                  icon: _mediaService.isVideoMuted ? Icons.videocam_off_rounded : Icons.videocam_rounded,
                  isActive: !_mediaService.isVideoMuted,
                  onTap: () async {
                    await _mediaService.toggleCamera();
                    setState(() {});
                  },
                ),

                // Camera Flip / Switch
                _buildCircleButton(
                  icon: Icons.flip_camera_ios_rounded,
                  isActive: true,
                  onTap: () async {
                    await _mediaService.switchCamera();
                    setState(() {});
                  },
                ),

                // Hang Up (End Call) Button
                FloatingActionButton(
                  heroTag: 'hangup_active_call_fab',
                  onPressed: () => _hangup(reason: 'user_hangup'),
                  backgroundColor: PopoTheme.primary,
                  child: const Icon(Icons.call_end_rounded, color: Colors.white, size: 28),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCircleButton({
    required IconData icon,
    required bool isActive,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 50,
        height: 50,
        decoration: BoxDecoration(
          color: isActive ? Colors.black54 : PopoTheme.primary.withOpacity(0.8),
          shape: BoxShape.circle,
          border: Border.all(color: Colors.white24, width: 1.5),
        ),
        child: Icon(icon, color: Colors.white, size: 24),
      ),
    );
  }
}
