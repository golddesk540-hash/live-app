import 'package:flutter/material.dart';
import '../../api/api_config.dart';
import 'video_call_history_screen.dart';
import '../../theme/popo_theme.dart';

/// Popo Live — Module 8.9 / Full Parity F2 1-to-1 Video Call
/// When enabled, renders active VideoCallHistoryScreen.
/// When disabled, preserves approval-required placeholder.
class VideoCallDisabledScreen extends StatelessWidget {
  const VideoCallDisabledScreen({super.key});

  @override
  Widget build(BuildContext context) {
    if (ApiConfig.useVideoCall) {
      return const VideoCallHistoryScreen();
    }

    return Scaffold(
      backgroundColor: const Color(0xFF0D031B),
      appBar: AppBar(
        backgroundColor: const Color(0xFF120624),
        title: const Text(
          '1-to-1 Video Calls',
          style: TextStyle(fontWeight: FontWeight.w800, color: Colors.white),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: const Color(0xFF180A33),
              borderRadius: BorderRadius.circular(24),
              border: Border.all(color: PopoTheme.primary.withOpacity(0.35)),
            ),
            child: const Column(
              children: [
                Icon(Icons.videocam_off_rounded, color: const Color(0xFF9B4DFF), size: 48),
                SizedBox(height: 12),
                Text(
                  'Video calls are turned off',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 18,
                    fontWeight: FontWeight.w900,
                  ),
                ),
                SizedBox(height: 6),
                Text(
                  'This feature is unavailable by default until client approval.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Color(0xFFD8B4FE), fontSize: 13),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF16092D),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: Colors.white12),
            ),
            child: const Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '1-to-1 video calls (OFF)',
                        style: TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      SizedBox(height: 4),
                      Text(
                        'Enable only after client approval.',
                        style: TextStyle(color: Color(0xFFD8B4FE), fontSize: 12),
                      ),
                    ],
                  ),
                ),
                Switch(value: false, onChanged: null),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF16092D),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: Colors.amber.withOpacity(0.4)),
            ),
            child: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Client approval required',
                  style: TextStyle(
                    color: Colors.amberAccent,
                    fontWeight: FontWeight.w800,
                    fontSize: 14,
                  ),
                ),
                SizedBox(height: 6),
                Text(
                  'Keep this feature disabled for the first release unless the client signs off.',
                  style: TextStyle(color: Colors.white70, fontSize: 12),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
