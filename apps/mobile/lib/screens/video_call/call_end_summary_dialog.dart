import 'package:flutter/material.dart';
import '../../theme/popo_theme.dart';

/// POPO LIVE — SERVER-CONFIRMED CALL END SUMMARY DIALOG
class CallEndSummaryDialog extends StatelessWidget {
  final String peerNickname;
  final String peerAvatarUrl;
  final int durationSeconds;
  final int billedMinutes;
  final int coinsCharged;
  final int hostPointsEarned;
  final String endReason;
  final bool isCaller;

  const CallEndSummaryDialog({
    super.key,
    required this.peerNickname,
    required this.peerAvatarUrl,
    required this.durationSeconds,
    required this.billedMinutes,
    required this.coinsCharged,
    required this.hostPointsEarned,
    required this.endReason,
    required this.isCaller,
  });

  static void show(
    BuildContext context, {
    required String peerNickname,
    required String peerAvatarUrl,
    required int durationSeconds,
    required int billedMinutes,
    required int coinsCharged,
    required int hostPointsEarned,
    required String endReason,
    required bool isCaller,
  }) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (_) => CallEndSummaryDialog(
        peerNickname: peerNickname,
        peerAvatarUrl: peerAvatarUrl,
        durationSeconds: durationSeconds,
        billedMinutes: billedMinutes,
        coinsCharged: coinsCharged,
        hostPointsEarned: hostPointsEarned,
        endReason: endReason,
        isCaller: isCaller,
      ),
    );
  }

  String _formatDuration(int totalSeconds) {
    final m = (totalSeconds ~/ 60).toString().padLeft(2, '0');
    final s = (totalSeconds % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      backgroundColor: const Color(0xFF16092D),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Avatar
            CircleAvatar(
              radius: 36,
              backgroundImage: peerAvatarUrl.startsWith('http')
                  ? NetworkImage(peerAvatarUrl)
                  : const AssetImage('assets/images/default_avatar.png') as ImageProvider,
            ),
            const SizedBox(height: 12),
            Text(
              peerNickname,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              'Call Ended (${endReason.replaceAll('_', ' ')})',
              style: const TextStyle(color: Color(0xFFD8B4FE), fontSize: 13),
            ),
            const SizedBox(height: 20),

            // Metrics Container
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF1E0C3E),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.white12),
              ),
              child: Column(
                children: [
                  _buildMetricRow('Duration', _formatDuration(durationSeconds)),
                  const Divider(color: Colors.white10, height: 20),
                  _buildMetricRow('Billed Time', '$billedMinutes min'),
                  const Divider(color: Colors.white10, height: 20),
                  if (isCaller)
                    _buildMetricRow(
                      'Coins Deducted',
                      '$coinsCharged coins',
                      highlightColor: const Color(0xFF9B4DFF),
                    )
                  else
                    _buildMetricRow(
                      'Points Earned',
                      '+$hostPointsEarned pts',
                      highlightColor: const Color(0xFF00E676),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Done Button
            SizedBox(
              width: double.infinity,
              height: 48,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(context),
                style: ElevatedButton.styleFrom(
                  backgroundColor: PopoTheme.primary,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
                ),
                child: const Text(
                  'Done',
                  style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 16),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMetricRow(String label, String value, {Color? highlightColor}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(color: Colors.white70, fontSize: 14)),
        Text(
          value,
          style: TextStyle(
            color: highlightColor ?? Colors.white,
            fontWeight: FontWeight.bold,
            fontSize: 15,
          ),
        ),
      ],
    );
  }
}
