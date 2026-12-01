import 'package:flutter/material.dart';
import '../../models/video_call/video_call_models.dart';
import '../../services/video_call/video_call_api_service.dart';
import '../../theme/popo_theme.dart';

/// POPO LIVE — 1-TO-1 VIDEO CALL HISTORY SCREEN
class VideoCallHistoryScreen extends StatefulWidget {
  const VideoCallHistoryScreen({super.key});

  @override
  State<VideoCallHistoryScreen> createState() => _VideoCallHistoryScreenState();
}

class _VideoCallHistoryScreenState extends State<VideoCallHistoryScreen> {
  bool _isLoading = true;
  List<VideoCallHistoryItemModel> _history = [];
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _loadHistory();
  }

  Future<void> _loadHistory() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final res = await VideoCallApiService.instance.fetchCallHistory();
      if (mounted) {
        setState(() {
          _history = (res['history'] as List<VideoCallHistoryItemModel>?) ?? [];
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _errorMessage = e.toString();
          _isLoading = false;
        });
      }
    }
  }

  String _formatDuration(int seconds) {
    if (seconds <= 0) return '0s';
    final m = seconds ~/ 60;
    final s = seconds % 60;
    if (m > 0) {
      return '${m}m ${s}s';
    }
    return '${s}s';
  }

  String _formatDateTime(DateTime dt) {
    final now = DateTime.now();
    final diff = now.difference(dt);

    if (diff.inMinutes < 60) {
      return '${diff.inMinutes}m ago';
    } else if (diff.inHours < 24) {
      return '${diff.inHours}h ago';
    } else {
      return '${dt.month}/${dt.day} ${dt.hour.toString().padLeft(2, '0')}:${dt.minute.toString().padLeft(2, '0')}';
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0D031B),
      appBar: AppBar(
        backgroundColor: const Color(0xFF120624),
        elevation: 0,
        title: const Text(
          'Video Call History',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 18),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded, color: Colors.white70),
            onPressed: _loadHistory,
          ),
        ],
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const Center(
        child: CircularProgressIndicator(color: PopoTheme.primary),
      );
    }

    if (_errorMessage != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.error_outline_rounded, color: const Color(0xFF9B4DFF), size: 48),
              const SizedBox(height: 12),
              Text(
                _errorMessage!,
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.white70),
              ),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: _loadHistory,
                style: ElevatedButton.styleFrom(backgroundColor: PopoTheme.primary),
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
      );
    }

    if (_history.isEmpty) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: const Color(0xFF1E0C3E),
                shape: BoxShape.circle,
                border: Border.all(color: Colors.white12),
              ),
              child: const Icon(Icons.videocam_off_rounded, color: Color(0xFFD8B4FE), size: 40),
            ),
            const SizedBox(height: 16),
            const Text(
              'No Video Calls Yet',
              style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 17),
            ),
            const SizedBox(height: 6),
            const Text(
              'Your incoming and outgoing video call records will appear here.',
              textAlign: TextAlign.center,
              style: TextStyle(color: Colors.white54, fontSize: 13),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _loadHistory,
      color: PopoTheme.primary,
      child: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: _history.length,
        separatorBuilder: (_, __) => const SizedBox(height: 10),
        itemBuilder: (context, index) {
          final item = _history[index];
          final isConnected = item.status == 'ended' || item.status == 'connected';
          final isMissedOrRejected = item.status == 'rejected' || item.status == 'timed_out' || item.status == 'cancelled';

          return Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: const Color(0xFF16092D),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: Colors.white10),
            ),
            child: Row(
              children: [
                // Direction icon / avatar
                Stack(
                  children: [
                    CircleAvatar(
                      radius: 24,
                      backgroundImage: item.peerAvatarUrl.startsWith('http')
                          ? NetworkImage(item.peerAvatarUrl)
                          : const AssetImage('assets/images/default_avatar.png') as ImageProvider,
                    ),
                    Positioned(
                      right: 0,
                      bottom: 0,
                      child: Container(
                        padding: const EdgeInsets.all(3),
                        decoration: BoxDecoration(
                          color: item.isCaller ? const Color(0xFF9333EA) : const Color(0xFF00E676),
                          shape: BoxShape.circle,
                        ),
                        child: Icon(
                          item.isCaller ? Icons.call_made_rounded : Icons.call_received_rounded,
                          color: Colors.white,
                          size: 10,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(width: 12),

                // Name, time & duration
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item.peerNickname,
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                          fontSize: 15,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Row(
                        children: [
                          Text(
                            _formatDateTime(item.startedAt),
                            style: const TextStyle(color: Colors.white38, fontSize: 12),
                          ),
                          if (isConnected && item.durationSeconds > 0) ...[
                            const SizedBox(width: 6),
                            const Text('·', style: TextStyle(color: Colors.white38)),
                            const SizedBox(width: 6),
                            Text(
                              _formatDuration(item.durationSeconds),
                              style: const TextStyle(color: Color(0xFFD8B4FE), fontSize: 12),
                            ),
                          ],
                        ],
                      ),
                    ],
                  ),
                ),

                // Status chip & financial badge
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    if (item.isCaller && item.coinsCharged > 0)
                      Text(
                        '-${item.coinsCharged} coins',
                        style: const TextStyle(
                          color: const Color(0xFF9B4DFF),
                          fontWeight: FontWeight.bold,
                          fontSize: 13,
                        ),
                      )
                    else if (!item.isCaller && item.hostPointsEarned > 0)
                      Text(
                        '+${item.hostPointsEarned} pts',
                        style: const TextStyle(
                          color: Color(0xFF00E676),
                          fontWeight: FontWeight.bold,
                          fontSize: 13,
                        ),
                      )
                    else
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: isMissedOrRejected ? Colors.white10 : const Color(0xFF00E676).withOpacity(0.15),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          item.status.replaceAll('_', ' ').toUpperCase(),
                          style: TextStyle(
                            color: isMissedOrRejected ? Colors.white54 : const Color(0xFF00E676),
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                  ],
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}
